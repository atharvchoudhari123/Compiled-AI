/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Message, AIModelNode, AttachedFile } from "../types";
import { 
  Send, Sparkles, Brain, Code, CheckCircle, 
  HelpCircle, ChevronRight, FileText, Check, Copy, User, Info, AlertTriangle
} from "lucide-react";

interface SynthChatProps {
  messages: Message[];
  models: AIModelNode[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  files: AttachedFile[];
  setFiles: React.Dispatch<React.SetStateAction<AttachedFile[]>>;
}

// Custom simple regex markdown parser for beautiful rendering without extra packages
function renderMarkdown(content: string) {
  if (!content) return "";
  let html = content;

  // Escape HTML entities to prevent vector injections
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks: ```javascript [code] ```
  html = html.replace(/```([\w-]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<div class="bg-slate-950/80 font-mono text-xs rounded-xl border border-slate-800/60 p-4 my-3 overflow-x-auto relative group">
      <div class="flex items-center justify-between text-[10px] text-slate-500 border-b border-slate-800/40 pb-2 mb-2">
        <span>${lang ? lang.toUpperCase() : "CODE CODE"}</span>
        <span class="text-violet-400">Read-Only</span>
      </div>
      <pre class="text-slate-200 leading-relaxed whitespace-pre">${code.trim()}</pre>
    </div>`;
  });

  // Inline Code: `code`
  html = html.replace(/`([^`]+)`/g, "<code class='bg-[#18181B] text-violet-300 border border-slate-700/20 px-1.5 py-0.5 rounded font-mono text-xs'>$1</code>");

  // Headers: ###, ##, #
  html = html.replace(/^### (.*$)/gim, "<h4 class='text-sm font-semibold text-white tracking-tight mt-4 mb-2'>$1</h4>");
  html = html.replace(/^## (.*$)/gim, "<h3 class='text-base font-bold text-slate-100 tracking-tight mt-5 mb-2.5 border-b border-slate-800/60 pb-1'>$1</h3>");
  html = html.replace(/^# (.*$)/gim, "<h2 class='text-lg font-extrabold text-violet-300 tracking-tight mt-6 mb-3'>$1</h2>");

  // Bold: **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong class='font-bold text-slate-100'>$1</strong>");

  // Lists: * item or - item
  html = html.replace(/^\s*[*+-]\s+(.*$)/gim, "<li class='list-disc list-inside text-slate-300 ml-4 mb-1.5 leading-relaxed'>$1</li>");
  
  // Wrap list items in correct ul block
  // (Simple block parsing helper)
  const lines = html.split("\n");
  let inList = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("<li")) {
      if (!inList) {
        lines[i] = "<ul class='space-y-1 my-3'>" + lines[i];
        inList = true;
      }
    } else {
      if (inList) {
        lines[i - 1] = lines[i - 1] + "</ul>";
        inList = false;
      }
    }
  }
  if (inList) {
    lines[lines.length - 1] = lines[lines.length - 1] + "</ul>";
  }
  html = lines.join("\n");

  // Paragraph breaks
  html = html.replace(/\n\n/g, "<p class='mb-3 leading-relaxed text-slate-300 text-xs md:text-sm'></p>");
  html = html.replace(/\n/g, "<br />");

  return html;
}

export default function SynthChat({ 
  messages, 
  models, 
  onSendMessage, 
  isLoading, 
  files, 
  setFiles 
}: SynthChatProps) {
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState<Record<string, string>>({}); // msgId -> tabId
  const [activeOpinionModel, setActiveOpinionModel] = useState<Record<string, string>>({}); // msgId -> modelId
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const loadingSteps = [
    "Consulting emulators for the planet's primary AI brains...",
    "Retrieving unique parameters from multi-agent clusters...",
    "Debating consensus weights and resolving controversial conflicts...",
    "Writing collective synthesized response with consensus levels..."
  ];
  const [loaderIndex, setLoaderIndex] = useState(0);

  // Rotate loader explanations to make wait feel highly engaging
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoaderIndex(0);
      interval = setInterval(() => {
        setLoaderIndex((prev) => (prev + 1) % loadingSteps.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && files.length === 0) return;
    onSendMessage(inputText);
    setInputText("");
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="flex flex-col h-full bg-[#111113] border border-slate-850 rounded-xl overflow-hidden shadow-sm">
      {/* Target Status bar */}
      <div className="bg-slate-950/20 p-3 px-4 border-b border-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-violet-400 animate-pulse" id="brain-pulsing" />
          <span className="text-xs font-semibold text-slate-200">
            OmniSynth Aggregation Console
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
          <span className="text-[10px] font-mono text-violet-400 font-semibold uppercase tracking-wider">
            Aggregator Online
          </span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto">
            <div className="w-12 h-12 rounded-full bg-violet-600/10 flex items-center justify-center border border-violet-550/20 mb-4 animate-pulse">
              <Sparkles className="w-6 h-6 text-violet-400" />
            </div>
            <h4 className="text-sm font-semibold text-slate-100 tracking-tight">
              Universal Synthesis Hub
            </h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed font-light">
              Input any question or command. OmniSynth compiles and aggregates insights from every major stateful model on the planet (GPT-4o, Claude 3.5, Gemini, DeepSeek, and more) into a single optimized master response.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.role === "user";
            
            if (isUser) {
              return (
                <div key={msg.id} className="flex gap-3 justify-end max-w-xl ml-auto">
                  <div className="bg-[#18181B] rounded-2xl rounded-tr-none p-3 border border-slate-700/30 shadow-sm">
                    <p className="text-xs md:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-light">
                      {msg.text}
                    </p>
                    
                    {/* Render message level uploads */}
                    {msg.files && msg.files.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-slate-800/40">
                        {msg.files.map((f) => (
                          <div 
                            key={f.id} 
                            className="flex items-center gap-1 bg-[#111113] border border-slate-700/30 px-2 py-1 rounded text-[10px] text-slate-300 shadow-sm"
                          >
                            <FileText className="w-3 h-3 text-violet-400" />
                            <span className="truncate max-w-[120px]">{f.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 shrink-0">
                    <User className="w-4 h-4 text-slate-300" />
                  </div>
                </div>
              );
            }

            // ASSISTANT SYNTH MESSAGE
            const currentTab = activeTab[msg.id] || "synth";
            const opinions = msg.opinions || [];
            const schema = msg.synthesis;
            const currentOpinionModelId = activeOpinionModel[msg.id] || (opinions[0]?.modelId || "");
            const currentOpinion = opinions.find(o => o.modelId === currentOpinionModelId);

            return (
              <div key={msg.id} className="space-y-3">
                <div className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-700 flex items-center justify-center border border-violet-500/30 shrink-0 shadow-lg shadow-violet-950/10">
                    <Brain className="w-4 h-4 text-violet-100" />
                  </div>

                  <div className="flex-1 bg-[#141417] border border-slate-850 rounded-2xl p-5 shadow-2xl max-w-4xl">
                    
                    {/* Header bar indicating scores */}
                    {schema && (
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/50">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold tracking-wider font-mono">CONSENSUS LEVEL:</span>
                            <div className="flex items-center gap-1">
                              <div className="w-16 h-2 bg-slate-900 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-blue-400 to-violet-500 rounded-full" 
                                  style={{ width: `${schema.consensusScore}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-mono font-bold text-violet-400">{schema.consensusScore}%</span>
                            </div>
                          </div>
                          
                          <div className="h-4 w-px bg-slate-800 hidden md:block" />

                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-500 font-bold tracking-wider font-mono">CONFIDENCE:</span>
                            <span className="text-[11px] font-mono font-bold text-blue-400">{schema.confidenceScore}%</span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(schema.masterAnswer, msg.id)}
                          className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white bg-[#111113] px-2.5 py-1 rounded-lg border border-slate-800 hover:border-violet-500/30 hover:bg-violet-600/10 transition"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Synth</span>
                            </>
                          )}
                        </button>
                        </div>
                      </div>
                    )}

                    {/* Navigation tabs */}
                    <div className="flex border-b border-slate-800/50 mb-4">
                      <button
                        onClick={() => setActiveTab(prev => ({ ...prev, [msg.id]: "synth" }))}
                        className={`px-3 py-1.5 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition ${
                          currentTab === "synth"
                            ? "border-violet-500 text-violet-400"
                            : "border-transparent text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        Synthesized Master Answer
                      </button>
                      {opinions.length > 0 && (
                        <button
                          onClick={() => setActiveTab(prev => ({ ...prev, [msg.id]: "opinions" }))}
                          className={`px-3 py-1.5 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition ${
                            currentTab === "opinions"
                              ? "border-violet-500 text-violet-400"
                              : "border-transparent text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          Compare Parallel Engines ({opinions.length})
                        </button>
                      )}
                      {schema && (schema.modelAgreements.length > 0 || schema.modelDisagreements.length > 0) && (
                        <button
                          onClick={() => setActiveTab(prev => ({ ...prev, [msg.id]: "divergences" }))}
                          className={`px-3 py-1.5 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition ${
                            currentTab === "divergences"
                              ? "border-violet-500 text-violet-400"
                              : "border-transparent text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          Divergences Tracked
                        </button>
                      )}
                    </div>

                    {/* Tab contents */}
                    {currentTab === "synth" && (
                      <div className="prose prose-invert max-w-none text-xs md:text-sm text-slate-300 leading-relaxed">
                        {schema ? (
                          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(schema.masterAnswer) }} />
                        ) : (
                          // Quick rendering for raw text responses
                          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }} />
                        )}
                      </div>
                    )}

                    {currentTab === "opinions" && (
                      <div className="space-y-4">
                        {/* Selected model chip lists */}
                        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-800/30">
                          {opinions.map((op) => {
                            const isNodeSelected = currentOpinionModelId === op.modelId;
                            return (
                              <button
                                key={op.modelId}
                                onClick={() => setActiveOpinionModel(prev => ({ ...prev, [msg.id]: op.modelId }))}
                                className={`px-2 py-1 rounded-lg text-[11px] font-mono transition cursor-pointer ${
                                  isNodeSelected
                                    ? "bg-violet-600/20 text-violet-300 border border-violet-500/40 font-semibold shadow-sm"
                                    : "bg-slate-900/50 text-slate-500 border border-slate-800/60 hover:border-slate-700"
                                }`}
                              >
                                {op.modelName}
                              </button>
                            );
                          })}
                        </div>

                        {/* Shown opinion display */}
                        {currentOpinion ? (
                          <div className="bg-slate-900/40 p-4 border border-slate-800/50 rounded-xl">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md bg-[#111113] flex items-center justify-center font-mono text-[10px] border border-slate-800">
                                  {currentOpinion.modelName.slice(0, 2)}
                                </div>
                                <div>
                                  <span className="font-semibold text-xs text-slate-200 block leading-none">
                                    {currentOpinion.modelName}
                                  </span>
                                  <span className="text-[10px] text-slate-500 uppercase font-mono">
                                    by {currentOpinion.developer}
                                  </span>
                                </div>
                              </div>

                              <span className="text-[10px] font-mono text-slate-400 bg-[#111113] px-2 py-0.5 rounded border border-slate-800">
                                Confidence: {currentOpinion.confidence}%
                              </span>
                            </div>

                            <div className="prose prose-invert max-w-none text-xs leading-relaxed text-slate-300">
                              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(currentOpinion.response) }} />
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 italic pb-2">No Opinion record compiled.</p>
                        )}
                      </div>
                    )}

                    {currentTab === "divergences" && schema && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Agreements */}
                        <div className="bg-emerald-950/10 border border-emerald-900/20 p-4 rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs border-b border-emerald-900/10 pb-1.5">
                            <CheckCircle className="w-4 h-4 shrink-0" />
                            <span>Unanimous Agreements ({schema.modelAgreements.length})</span>
                          </div>
                          <ul className="space-y-2">
                            {schema.modelAgreements.map((agreement, aIdx) => (
                              <li key={aIdx} className="text-slate-300 text-xs flex items-start gap-2 leading-relaxed font-light">
                                <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{agreement}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Divergences */}
                        <div className="bg-amber-950/10 border border-amber-900/20 p-4 rounded-xl space-y-2">
                          <div className="flex items-center gap-1.5 text-amber-550 font-semibold text-xs border-b border-amber-950/10 pb-1.5">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>Lineage Divergences ({schema.modelDisagreements.length})</span>
                          </div>
                          <ul className="space-y-2">
                            {schema.modelDisagreements.map((dis, dIdx) => (
                              <li key={dIdx} className="text-slate-300 text-xs flex items-start gap-2 leading-relaxed font-light">
                                <ChevronRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                <span>{dis}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* LOADING ANIMATED SPELL */}
        {isLoading && (
          <div className="flex gap-3 items-start animate-pulse">
            <div className="w-8 h-8 rounded-full bg-violet-600/10 flex items-center justify-center border border-violet-500/20 shrink-0">
              <Brain className="w-4 h-4 text-violet-400 animate-spin" />
            </div>
            
            <div className="flex-1 bg-[#141417]/60 border border-slate-800/50 rounded-2xl p-4 max-w-xl font-sans">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-violet-400">
                  Omniscience Solver Pipeline active
                </span>
                <span className="text-[10px] text-slate-500 animate-pulse font-mono">
                  &bull; compiling matrix
                </span>
              </div>
              <p className="text-xs text-slate-300 italic font-mono flex items-center gap-2 font-light">
                <ChevronRight className="w-3.5 h-3.5 text-violet-400 shrink-0 animate-ping" />
                {loadingSteps[loaderIndex]}
              </p>
              
              <div className="mt-3 flex gap-1.5">
                <span className="w-2 h-2 rounded-full bg-violet-600 animate-bounce duration-100" />
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce duration-300" />
                <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce duration-500" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* FOOTER INPUT AREA */}
      <div className="bg-[#0D0D0F] p-4 border-t border-slate-800/50">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            id="synth-query-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Clean my local downloads... or ask anything..."
            disabled={isLoading}
            className="flex-1 bg-[#18181B] border border-slate-700 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 rounded-xl px-4 py-3.5 text-xs md:text-sm text-slate-200 placeholder:text-slate-600 outline-none transition-all shadow-xl"
          />
          <button
            type="submit"
            id="synth-submit-button"
            disabled={isLoading || (!inputText.trim() && files.length === 0)}
            className="bg-violet-600 hover:bg-violet-500 text-white p-3.5 rounded-xl transition-all flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-violet-950/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-slate-600 text-center mt-2 font-mono">
          Synth V2.4 // All Engines Engaged
        </p>
      </div>
    </div>
  );
}
