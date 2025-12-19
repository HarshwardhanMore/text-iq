import { NextResponse } from 'next/server';
import config from '@/lib/config';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { text, operation, subOption, model } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    let prompt = '';
    switch (operation) {
      case 'paraphrase':
        prompt = `Paraphrase the following text in a ${subOption || 'standard'} tone. Ensure the meaning is preserved but the wording is distinct. Do not include any introductory text, just the result. Return ONLY the result.\n\nText: ${text}`;
        break;
      case 'prompt':
        prompt = `Generate a high-quality, detailed prompt based on the following input. The output should be ready to be used as a prompt for an AI image generator or text model. Return ONLY the prompt.\n\nInput: ${text}`;
        break;
      case 'grammar':
        prompt = `Fix the grammar, spelling, and punctuation of the following text. Improve clarity if necessary but keep the original meaning and tone. Return ONLY the corrected text.\n\nText: ${text}`;
        break;
      default:
        return NextResponse.json({ error: 'Invalid operation' }, { status: 400 });
    }

    const apiKey = config.openRouterApiKey;
    
    // Config now handles validation, so apiKey is guaranteed if config loads.
    
    let response;
    const MAX_RETRIES = 3;
    const BASE_DELAY = 1000; // 1 second

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        response = await fetch(`${config.openRouterBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': config.appUrl,
            'X-Title': 'TextIQ',
          },
          body: JSON.stringify({
            model: model || config.aiModelName || 'google/gemini-2.0-flash-exp:free',
            messages: [{ role: 'user', content: prompt }],
            stream: true,
          }),
        });

        if (response.status === 429 && attempt < MAX_RETRIES - 1) {
          // Calculate delay with exponential backoff: 1s, 2s, 4s...
          const delay = BASE_DELAY * Math.pow(2, attempt);
          console.warn(`Hit 429, retrying in ${delay}ms... (Attempt ${attempt + 1}/${MAX_RETRIES})`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        break;
      } catch (error) {
        // Only retry on network errors if needed, but 429 is our main concern here.
        // For now, if fetch throws (e.g. network down), we let it bubble up or retry?
        // Let's assume fetch doesn't throw for 429, it just returns response with status 429.
        // If it throws, it's a network error.
        if (attempt < MAX_RETRIES - 1) {
           await new Promise((resolve) => setTimeout(resolve, BASE_DELAY));
           continue;
        }
        throw error;
      }
    }

    if (!response || !response.ok) {
       const errText = response ? await response.text() : 'Network error';
       const status = response ? response.status : 500;
       return NextResponse.json({ error: `OpenRouter Error: ${errText}` }, { status });
    }

    // Stream transformation: SSE -> Raw Text
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }
        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed.startsWith('data: ')) {
                const data = trimmed.slice(6);
                if (data === '[DONE]') continue;
                try {
                  const json = JSON.parse(data);
                  const content = json.choices[0]?.delta?.content || '';
                  if (content) {
                    controller.enqueue(new TextEncoder().encode(content));
                  }
                } catch (e) {
                  // Ignore parse errors (ping lines etc)
                }
              }
            }
          }
        } catch (e) {
          console.error("Stream error", e);
          controller.error(e);
        } finally {
          controller.close();
        }
      }
    });

    return new NextResponse(stream);

  } catch (error: any) {
    console.error('API Handler Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
