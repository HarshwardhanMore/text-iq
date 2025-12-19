'use client';

import { useState } from 'react';
import Editor from './Editor';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Pause, Wand2, RefreshCw, PenTool, Type, ChevronDown } from 'lucide-react';
import clsx from 'clsx';

export type Model = {
  id: string;
  name: string;
};

export type Operation = 'paraphrase' | 'prompt' | 'grammar';
export type Tone = 'formal' | 'casual' | 'professional' | 'friendly';

interface InputSectionProps {
  input: string;
  setInput: (value: string) => void;
  operation: Operation;
  setOperation: (op: Operation) => void;
  tone: Tone;
  setTone: (t: Tone) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  onStop: () => void;
  models: Model[];
  selectedModel: string;
  onModelChange: (id: string) => void;
}

export default function InputSection({
  input,
  setInput,
  operation,
  setOperation,
  tone,
  setTone,
  isGenerating,
  onGenerate,
  onStop,
  models,
  selectedModel,
  onModelChange
}: InputSectionProps) {

  const handleGenerate = () => {
    if (isGenerating) {
      onStop();
    } else {
      onGenerate();
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 p-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-zinc-800/50">
            <PenTool size={20} className="text-purple-400" />
          </div>
          <h2 className="text-xl font-semibold text-zinc-100">Input</h2>
        </div>

        {/* Model Selector */}
        <div className="relative group">
          <select
            value={selectedModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="appearance-none bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-lg pl-3 pr-8 py-1.5 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none cursor-pointer transition-colors hover:border-zinc-700 max-w-[200px] truncate"
            disabled={isGenerating}
          >
            {models.length > 0 ? (
              models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))
            ) : (
              <option value="" disabled>Loading models...</option>
            )}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none group-hover:text-zinc-400" />
        </div>
      </div>

      <div className="flex-1 min-h-[300px]">
        <Editor
          value={input}
          onChange={setInput}
          placeholder="Enter text to transform..."
        />
      </div>

      <div className="flex flex-col gap-6 mt-auto">
        {/* Operation Selection */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400 uppercase tracking-wider text-xs">Operation</label>
          <div className="grid grid-cols-3 bg-zinc-900/50 p-1.5 rounded-xl border border-zinc-800/50 backdrop-blur-sm relative">
            {/* Background Slider - optional, but simple CSS active state is easier for now */}
            <OperationButton
              active={operation === 'paraphrase'}
              onClick={() => setOperation('paraphrase')}
              icon={<RefreshCw size={16} />}
              label="Paraphrase"
            />
            <OperationButton
              active={operation === 'prompt'}
              onClick={() => setOperation('prompt')}
              icon={<Wand2 size={16} />}
              label="Prompt"
            />
            <OperationButton
              active={operation === 'grammar'}
              onClick={() => setOperation('grammar')}
              icon={<Type size={16} />}
              label="Fix Grammar"
            />
          </div>
        </div>

        {/* Sub-options for Paraphrase */}
        <AnimatePresence mode="popLayout">
          {operation === 'paraphrase' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col gap-3 overflow-hidden"
            >
              <label className="text-sm font-medium text-zinc-400 uppercase tracking-wider text-xs">Tone</label>
              <div className="flex flex-wrap gap-2">
                {(['formal', 'casual', 'professional', 'friendly'] as Tone[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={clsx(
                      "px-4 py-2 rounded-full text-sm font-medium transition-all",
                      tone === t
                        ? "bg-zinc-800 text-purple-400 border border-purple-500/30"
                        : "bg-zinc-900/50 text-zinc-500 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-300"
                    )}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!input.trim()}
          className="relative w-full h-14 rounded-xl flex items-center justify-center gap-3 font-semibold text-lg overflow-hidden group transition-all duration-200 active:scale-[0.99]"
        >
          {/* Default Dark Background */}
          <div className="absolute inset-0 bg-zinc-950 border border-zinc-800 transition-colors duration-500" />

          {/* Gradient Background (Fade in) */}
          <div
            className={clsx(
              "absolute inset-0 gradient-text-bg transition-opacity duration-700 ease-in-out",
              input.trim() && !isGenerating ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Content Layer */}
          <div className="relative z-10 flex items-center gap-3">
            {isGenerating ? (
              <>
                <Pause size={20} className="text-red-400 animate-pulse" />
                <span className="text-red-400">Stop Generating</span>
              </>
            ) : (
              <>
                <Sparkles
                  size={20}
                  className={clsx("transition-colors duration-500", input.trim() ? "text-white animate-pulse" : "text-zinc-700")}
                />
                <span className={clsx("transition-colors duration-500", input.trim() ? "text-white" : "text-zinc-600")}>
                  Generate
                </span>
              </>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}

function OperationButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all relative z-10",
        active ? "text-foreground shadow-sm" : "text-text-muted hover:text-foreground"
      )}
    >
      {active && (
        <motion.div
          layoutId="active-pill"
          className="absolute inset-0 bg-card-hover rounded-lg -z-10"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      {icon}
      <span>{label}</span>
    </button>
  );
}
