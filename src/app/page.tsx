'use client';

import { useState, useRef, useEffect } from 'react';
import InputSection, { Operation, Tone, Model } from '@/components/InputSection';
import OutputSection from '@/components/OutputSection';

export default function Home() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [operation, setOperation] = useState<Operation>('paraphrase');
  const [tone, setTone] = useState<Tone>('formal');
  const [isGenerating, setIsGenerating] = useState(false);

  // Model & Timing State
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [generationTime, setGenerationTime] = useState<number | null>(null);

  // Resizable layout state
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch models on mount
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch('/api/models');
        if (res.ok) {
          const data = await res.json();
          if (data.models && Array.isArray(data.models)) {
            setModels(data.models);
            // Default to first model if none selected
            if (data.models.length > 0) {
              // Try to find google/gemini-2.0-flash-exp:free or default to first
              const defaultModel = data.models.find((m: Model) => m.id === 'google/gemini-2.0-flash-exp:free') || data.models[0];
              setSelectedModel(defaultModel.id);
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch models', error);
      }
    };
    fetchModels();
  }, []);

  const handleGenerate = async () => {
    setOutput('');
    setGenerationTime(null);
    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    const startTime = Date.now();

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: input,
          operation,
          subOption: operation === 'paraphrase' ? tone : undefined,
          model: selectedModel,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let errorMessage = 'Failed to generate';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = response.statusText;
        }
        throw new Error(errorMessage);
      }
      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value, { stream: true });
        setOutput((prev) => prev + text);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Generation paused');
      } else {
        console.error(error);
        setOutput(`Error: ${error.message || 'Could not generate text. Please check your connection or API key.'}`);
      }
    } finally {
      setIsGenerating(false);
      const endTime = Date.now();
      setGenerationTime((endTime - startTime) / 1000);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <main
      className="flex h-screen w-full bg-background overflow-hidden relative"
      onMouseMove={(e) => {
        if (isDragging) {
          const newPercent = (e.clientX / window.innerWidth) * 100;
          if (newPercent > 20 && newPercent < 80) {
            setSplitPercent(newPercent);
          }
        }
      }}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
    >
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-900/10 blur-[100px] rounded-full" />
      </div>



      <div style={{ width: `${splitPercent}%` }} className="h-full flex flex-col min-w-[300px]">
        <InputSection
          input={input}
          setInput={setInput}
          operation={operation}
          setOperation={setOperation}
          tone={tone}
          setTone={setTone}
          isGenerating={isGenerating}
          onGenerate={handleGenerate}
          onStop={handleStop}
          models={models}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
        />
      </div>

      {/* Resizable Divider */}
      <div
        className="w-1 bg-border hover:bg-primary cursor-col-resize transition-colors z-20 flex items-center justify-center group"
        onMouseDown={() => setIsDragging(true)}
      >
        <div className="w-4 h-8 rounded-full bg-card-hover opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-0.5 h-4 bg-text-muted rounded-full" />
        </div>
      </div>

      <div style={{ width: `${100 - splitPercent}%` }} className="h-full flex flex-col min-w-[300px]">
        <OutputSection output={output} isGenerating={isGenerating} generationTime={generationTime} />
      </div>
    </main>
  );
}
