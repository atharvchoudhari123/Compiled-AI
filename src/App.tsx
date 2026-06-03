/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Message, AIModelNode, AttachedFile } from "./types";
import ModelSelector, { AVAILABLE_MODELS } from "./components/ModelSelector";
import AttachmentList from "./components/AttachmentList";
import SynthChat from "./components/SynthChat";
import DownloadsCleaner from "./components/DownloadsCleaner";
import VSCodeConnector from "./components/VSCodeConnector";
import AICodeWorkbench from "./components/AICodeWorkbench";
import FileManagementSystem from "./components/FileManagementSystem";
import FreeTierStrategy from "./components/FreeTierStrategy";

import { 
  Sparkles, Brain, FolderSync, Terminal, HelpCircle, Laptop,
  Activity, Shield, MessageCircle, Link, Settings2, Code, BadgeAlert,
  FolderOpen, DollarSign, ShieldCheck
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "cleaner" | "vscode" | "code" | "files" | "strategy">("chat");
  const [models, setModels] = useState<AIModelNode[]>(AVAILABLE_MODELS);
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [effortLevel, setEffortLevel] = useState<"low" | "medium" | "hard" | "max">("medium");

  // Toggle emulated model cores
  const handleModelToggle = (id: string) => {
    setModels(prev => prev.map(m => m.id === id ? { ...m, defaultEnabled: !m.defaultEnabled } : m));
  };

  // Manage attachments
  const handleAddFiles = (newFiles: AttachedFile[]) => {
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  // Submit active queries/prompt to the synthesizer
  const handleSendMessage = async (text: string) => {
    setIsLoading(true);

    // Filter enabled model lineages
    const selectedModelNames = models
      .filter((m) => m.defaultEnabled)
      .map((m) => m.id);

    // Save user's text and files in active message history
    const userMsgId = `user-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      role: "user",
      text: text,
      timestamp: new Date().toLocaleTimeString(),
      files: [...files],
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    
    // Clear the uploaded files container ready for the next command
    const filesToTransmit = [...files];
    setFiles([]);

    try {
      // Direct post request to Express Full-Stack server API
      const response = await fetch("/api/synth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          selectedModels: selectedModelNames,
          files: filesToTransmit,
          chatHistory: updatedHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })), // Limit context tokens
          effortLevel: effortLevel,
        }),
      });

      if (!response.ok) {
        throw new Error("Aggregation model failed on backend.");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `synth-${Date.now()}`,
          role: "assistant",
          text: data.synthesis?.masterAnswer || "Compiled synthesizer failed to write output.",
          timestamp: new Date().toLocaleTimeString(),
          isSynthesized: true,
          opinions: data.opinions,
          synthesis: data.synthesis,
        },
      ]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text: `**Erroneous pipeline execution**: ${error.message || "Synthesizer lost server context."} Check server settings or try again.`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0f] text-[#f4f4f5] flex flex-col antialiased">
      
      {/* ENTERPRISE TITLE APP BAR */}
      <header className="border-b border-slate-800/40 bg-[#09090b]/90 backdrop-blur justify-between flex items-center p-4 px-6 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-650 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.35)] animate-pulse">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <h1 className="font-bold text-sm tracking-tight text-white uppercase font-sans">
                OmniSynth AI
              </h1>
              <span className="text-[9px] bg-violet-950/40 text-violet-350 font-mono font-bold px-1.5 py-0.5 rounded border border-violet-850/30">
                PRO v2.4
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-light">Enterprise AI Synthesis & Desktop Automation Workspace</span>
          </div>
        </div>

        {/* Global status tags */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="hidden md:flex items-center gap-2 text-[#94a3b8] border border-slate-800/30 px-2.5 py-1 rounded bg-[#070708]">
            <span className="text-slate-600 font-bold">UTC CLOCK:</span>
            <span className="text-slate-400 font-light">2026-06-03 16:42:48</span>
          </div>
          <div className="flex items-center gap-1.5 text-violet-405 font-bold">
            <Activity className="w-3.5 h-3.5 animate-pulse text-violet-400" />
            <span className="font-semibold uppercase tracking-wider text-[10px] text-violet-400">Cerebellum Nodes: Live</span>
          </div>
        </div>
      </header>

      {/* CORE CONTENT LAYOUT */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT COLUMN: FIXED INTEGRATION UTILITIES & TARGET RULES */}
        <aside className="md:w-80 border-r border-[#18181b]/50 bg-[#141417] p-4 flex flex-col gap-4 overflow-y-auto shrink-0">
          
          {/* Active Brain Core Widget Selector */}
          <ModelSelector 
            models={models} 
            onToggle={handleModelToggle} 
            effortLevel={effortLevel}
            onChangeEffortLevel={setEffortLevel}
          />

          {/* Files Attachment Workspace */}
          <div className="bg-[#141417] rounded-xl border border-slate-850 p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 border-b border-slate-800/50 pb-2">
              <Link className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-semibold text-slate-200">File Ingestion Dock</span>
            </div>
            
            <p className="text-[11px] text-slate-400 leading-normal font-light">
              Inject unlimited contextual files. Codebases, datasheets, or images will be read and transmitted securely for deep synthesis lookup.
            </p>

            <AttachmentList 
              files={files} 
              onAddFiles={handleAddFiles} 
              onRemoveFile={handleRemoveFile} 
            />
          </div>

        </aside>

        {/* MAIN WORKSPACE WRAPPER */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#09090b]">
          
          {/* CONTROL TAB MENU */}
          <div className="bg-[#09090b]/90 px-6 border-b border-slate-800/40 p-2 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shrink-0">
            <div className="flex gap-1.5 bg-[#141417] p-1 rounded-lg border border-slate-800/60 shadow-inner">
              <button
                id="tab-btn-chat"
                onClick={() => setActiveTab("chat")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5 text-violet-400" />
                <span>AI Aggregator Chat</span>
              </button>
              
              <button
                id="tab-btn-files"
                onClick={() => setActiveTab("files")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "files"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5 text-violet-400" />
                <span>File Space & Vault</span>
                {files.length > 0 && (
                  <span className="bg-violet-650 text-white font-bold text-[9px] px-1 border border-violet-500 rounded-md font-mono shrink-0 scale-90">
                    +{files.length}
                  </span>
                )}
              </button>

              <button
                id="tab-btn-code"
                onClick={() => setActiveTab("code")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "code"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <Code className="w-3.5 h-3.5 text-violet-400" />
                <span>AI Code Playground</span>
              </button>

              <button
                id="tab-btn-cleaner"
                onClick={() => setActiveTab("cleaner")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "cleaner"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <FolderSync className="w-3.5 h-3.5 text-violet-400" />
                <span>Downloads Cleaner</span>
              </button>

              <button
                id="tab-btn-vscode"
                onClick={() => setActiveTab("vscode")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "vscode"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-violet-400" />
                <span>VS Code & webhooks</span>
              </button>

              <button
                id="tab-btn-strategy"
                onClick={() => setActiveTab("strategy")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                  activeTab === "strategy"
                    ? "bg-[#18181B] border border-slate-700/40 text-violet-350 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
                <span>Free-tier Strategy</span>
              </button>
            </div>

            {/* Visual badge depending on active scope */}
            <div className="text-[10px] font-mono text-slate-600 uppercase tracking-widest leading-none hidden sm:block font-bold">
              {activeTab === "chat" && "Active Session & Analysis Module"}
              {activeTab === "files" && "Comprehensive Document Vault Repository"}
              {activeTab === "code" && "Bespoke Generative Programming Interface"}
              {activeTab === "cleaner" && "Local Storage Organizing Matrix"}
              {activeTab === "vscode" && "Bespoke Port Bridges & Remote Hooks"}
              {activeTab === "strategy" && "Sustainable Valuation Blueprint Simulator"}
            </div>
          </div>

          {/* TAB ROUTED CONTENTS WINDOW */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === "chat" && (
              <div className="h-full p-4">
                <SynthChat 
                  messages={messages} 
                  models={models} 
                  onSendMessage={handleSendMessage} 
                  isLoading={isLoading} 
                  files={files} 
                  setFiles={setFiles} 
                />
              </div>
            )}

            {activeTab === "files" && (
              <div className="h-full p-2">
                <FileManagementSystem 
                  attachedFiles={files}
                  onToggleAttachment={(file) => {
                    const isAttached = files.some(f => f.id === file.id);
                    if (isAttached) {
                      setFiles(prev => prev.filter(f => f.id !== file.id));
                    } else {
                      setFiles(prev => [...prev, file]);
                    }
                  }}
                  onAddFiles={handleAddFiles}
                  onRemoveFile={handleRemoveFile}
                />
              </div>
            )}

            {activeTab === "code" && (
              <div className="h-full p-4">
                <AICodeWorkbench />
              </div>
            )}

            {activeTab === "cleaner" && (
              <div className="h-full p-2">
                <DownloadsCleaner />
              </div>
            )}

            {activeTab === "vscode" && (
              <div className="h-full p-2">
                <VSCodeConnector />
              </div>
            )}

            {activeTab === "strategy" && (
              <div className="h-full p-2">
                <FreeTierStrategy />
              </div>
            )}
          </div>

        </main>

      </div>
    </div>
  );
}
