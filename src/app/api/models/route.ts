import { NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET() {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    const json = await response.json();
    
    // Filter for free models (prompt and completion pricing is "0")
    const freeModels = json.data.filter((model: any) => {
      return (
        model.pricing &&
        model.pricing.prompt === "0" &&
        model.pricing.completion === "0"
      );
    }).map((model: any) => ({
      id: model.id,
      name: model.name,
    }));

    return NextResponse.json({ models: freeModels });

  } catch (error: any) {
    console.error('API Models Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
