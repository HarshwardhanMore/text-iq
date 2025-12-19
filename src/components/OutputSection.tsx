'use client';

import { useState } from 'react';
import { Copy, Check, Terminal, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface OutputSectionProps {
  output: string;
  isGenerating: boolean;
  generationTime: number | null;
}

export default function OutputSection({ output, isGenerating, generationTime }: OutputSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-card/40 backdrop-blur-md border-l border-border p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-card/50 border border-border">
            <Terminal size={20} className="text-amber-400" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Output</h2>
        </div>

        <button
          onClick={handleCopy}
          disabled={!output}
          className={clsx(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
            !output
              ? "text-text-muted cursor-not-allowed opacity-50"
              : "text-text-muted hover:text-foreground hover:bg-card-hover border border-transparent hover:border-border"
          )}
        >
          {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl bg-background/50 border border-border p-6 shadow-inner relative">
        {!output && !isGenerating ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-text-muted gap-4 opacity-50 pointer-events-none">
            <div className="relative">
              <Sparkles size={48} className="text-primary/20" />
              <Terminal size={48} className="absolute inset-0 text-text-muted/20" />
            </div>
            <p className="font-light">Ready to generate...</p>
          </div>
        ) : (
          <div className="prose prose-p:leading-relaxed max-w-none">
            <ReactMarkdown>{output}</ReactMarkdown>
            {isGenerating && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="inline-block w-2 h-5 ml-1 bg-purple-500 rounded-sm align-bottom"
              />
            )}
          </div>
        )}
      </div>

      {/* Response Timer Label */}
      {generationTime !== null && !isGenerating && output && (
        <div className="absolute bottom-1.5 left-6 text-[10px] text-text-muted/40 font-mono tracking-widest uppercase">
          Generated in {generationTime.toFixed(1)}s
        </div>
      )}
    </div>
  );
}
