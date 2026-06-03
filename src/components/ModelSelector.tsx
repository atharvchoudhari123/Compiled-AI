/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { AIModelNode } from "../types";
import { Check, Shield, Cpu, Zap, Braces, Sparkles, AlertCircle } from "lucide-react";

interface ModelSelectorProps {
  models: AIModelNode[];
  onToggle: (id: string) => void;
  effortLevel: "low" | "medium" | "hard" | "max";
  onChangeEffortLevel: (level: "low" | "medium" | "hard" | "max") => void;
}

export const AVAILABLE_MODELS: AIModelNode[] = [
  {
    id: "claude",
    name: "Claude 3.5 Sonnet",
    developer: "Anthropic",
    description: "Elegant, self-reflective reasoning, beautiful structured code generation.",
    avatarColor: "#D97706", // Amber
    defaultEnabled: true,
  },
  {
    id: "gpt4o",
    name: "GPT-4o",
    developer: "OpenAI",
    description: "Highly structural logical breakdowns, extensive lists, actionable briefs.",
    avatarColor: "#0D9488", // Teal
    defaultEnabled: true,
  },
  {
    id: "gemini",
    name: "Gemini 3.5 Flash",
    developer: "Google",
    description: "Rapid reasoning speed, multi-modal ingestion, high energy & creativity.",
    avatarColor: "#2563EB", // Blue
    defaultEnabled: true,
  },
  {
    id: "deepseek",
    name: "DeepSeek-V3",
    developer: "DeepSeek AI",
    description: "Deep technical reasoning, exhaustive step-by-step thinking layouts.",
    avatarColor: "#4F46E5", // Indigo
    defaultEnabled: true,
  },
  {
    id: "llama",
    name: "Llama 3.3 Meta",
    developer: "Meta AI",
    description: "Direct, balanced, pragmatic logic, excellent for general scripts.",
    avatarColor: "#7C3AED", // Violet
    defaultEnabled: false,
  },
  {
    id: "mistral",
    name: "Mistral Large",
    developer: "Mistral AI",
    description: "European linguistic precision, highly efficient, extremely accurate summaries.",
    avatarColor: "#EA580C", // Orange
    defaultEnabled: false,
  },
];

export default function ModelSelector({ models, onToggle, effortLevel, onChangeEffortLevel }: ModelSelectorProps) {
  const enabledCount = models.filter((m) => m.defaultEnabled).length; // Map state in parent container

  return (
    <div className="bg-[#141417] backdrop-blur-sm rounded-xl border border-slate-800/50 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
          <Cpu className="text-violet-400 w-5 h-5" id="cpu-icon" />
          <h3 className="font-semibold text-sm tracking-tight text-slate-100">
            Active Brain Cores 
          </h3>
        </div>
        <span className="text-[11px] font-mono bg-violet-950/20 text-violet-400 border border-violet-800/30 px-2 py-0.5 rounded-full">
          {enabledCount} Consulted
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-3 leading-relaxed">
        Select which AI engines on the planet to coordinate. Our synthesizer fuses their parallel perspectives synchronously.
      </p>

      {/* Dynamic Workload Effort Bar Choices */}
      <div className="mb-4 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
            AI WORKLOAD EFFORT
          </span>
          <span className="text-[10px] font-mono font-bold text-violet-400 capitalize">
            {effortLevel === "low" && "Low Workload ⚡"}
            {effortLevel === "medium" && "Medium Workload 🧠"}
            {effortLevel === "hard" && "Hard Workload 🔥"}
            {effortLevel === "max" && "Max Workload 🔮"}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-950 rounded-lg border border-slate-850">
          {(["low", "medium", "hard", "max"] as const).map((lvl) => {
            const isActive = effortLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                id={`effort-${lvl}`}
                onClick={() => onChangeEffortLevel(lvl)}
                className={`py-1 rounded text-[10px] font-mono font-bold uppercase transition cursor-pointer text-center ${
                  isActive
                    ? "bg-violet-600 text-white shadow-md shadow-violet-950/30"
                    : "text-slate-500 hover:text-slate-350"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <p className="text-[10px] text-slate-450 leading-normal font-light">
          {effortLevel === "low" && "⚡ Flash-Lite response. Speeds up simple commands like simple math or basic text lookups."}
          {effortLevel === "medium" && "🧠 Balanced synthesis. Combines Gemini 3.5 speed-reasoning and comprehensive model evaluation."}
          {effortLevel === "hard" && "🔥 Intensive reasoning. Enables high thinking limits to eliminate minor hallucinations."}
          {effortLevel === "max" && "🔮 Cosmic Deep Think. Queries advanced model lines to audit and align extreme deep answers."}
        </p>
      </div>

      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {models.map((model) => {
          const isEnabled = model.defaultEnabled;
          return (
            <button
              key={model.id}
              id={`toggle-${model.id}`}
              onClick={() => onToggle(model.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                isEnabled
                  ? "bg-violet-600/10 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.05)] text-slate-200"
                  : "bg-[#111113]/40 border-slate-800/50 hover:bg-[#111113]/80 hover:border-slate-700 text-slate-400"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: model.avatarColor }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-medium text-xs text-slate-200 block truncate">
                      {model.name}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 shrink-0 font-mono">
                      {model.developer}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-normal">
                    {model.description}
                  </p>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    isEnabled
                      ? "bg-violet-600 border-violet-500 text-white"
                      : "border-slate-800"
                  }`}
                >
                  {isEnabled && <Check className="w-2.5 h-2.5" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-2.5 bg-[#111113] border border-slate-800/50 rounded-lg flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
        <span className="text-[10px] text-slate-400 leading-normal font-light">
          <strong className="text-slate-300 font-semibold">No tokens/subscriptions needed!</strong> All outputs generated server-side. File contexts are injected dynamically.
        </span>
      </div>
    </div>
  );
}
