/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { CleanerRule, MockFile } from "../types";
import { 
  FolderSync, Terminal, Eye, Play, Plus, Trash2, Check, Copy, 
  RefreshCw, Settings, Info, Apple, Monitor, ChevronRight, File, 
  HelpCircle, Upload, AlertTriangle, ShieldCheck, Sparkles, BrainCircuit, X
} from "lucide-react";

function renderInstructionsMarkdown(content: string) {
  if (!content) return "";
  let html = content;
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  
  html = html.replace(/`([^`]+)`/g, "<code class='bg-[#18181B] text-violet-300 border border-slate-700/20 px-1.5 py-0.5 rounded font-mono text-xs'>$1</code>");
  html = html.replace(/^### (.*$)/gim, "<h4 class='text-sm font-semibold text-white tracking-tight mt-3 mb-1.5'>$1</h4>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong class='font-bold text-slate-100'>$1</strong>");
  html = html.replace(/^\s*[-*+]\s+(.*$)/gim, "<li class='list-disc list-inside text-slate-300 ml-4 mb-1 leading-relaxed'>$1</li>");
  html = html.replace(/\n/g, "<br />");
  return html;
}

const INITIAL_RULES: CleanerRule[] = [
  { id: "1", extension: ".pdf", folderName: "Documents", enabled: true },
  { id: "2", extension: ".docx", folderName: "Documents", enabled: true },
  { id: "3", extension: ".png", folderName: "Images", enabled: true },
  { id: "4", extension: ".jpg", folderName: "Images", enabled: true },
  { id: "5", extension: ".zip", folderName: "Archives", enabled: true },
  { id: "6", extension: ".dmg", folderName: "Installers", enabled: true },
  { id: "7", extension: ".exe", folderName: "Installers", enabled: true },
  { id: "8", extension: ".xlsx", folderName: "Spreadsheets", enabled: true },
];

export default function DownloadsCleaner() {
  const [os, setOs] = useState<"mac" | "windows">("mac");
  const [daysOld, setDaysOld] = useState<number>(30);
  const [rules, setRules] = useState<CleanerRule[]>(INITIAL_RULES);
  
  // Real-world dynamic File Vault and learned preferences states
  const [vaultFiles, setVaultFiles] = useState<any[]>([]);
  const [learnedPrefs, setLearnedPrefs] = useState<string[]>([]);
  const [newPreferenceText, setNewPreferenceText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAiScanning, setIsAiScanning] = useState<boolean>(false);
  const [scanSummary, setScanSummary] = useState<string>("");

  // System preset simulation templates for rich UX exploration
  const PRESET_MOCKS = [
    { name: "outdated_react_dependency_temp.pkg", size: 45800000, type: "application/octet-stream" },
    { name: "quarterly_budget_draft_2026.docx", size: 2360000, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    { name: "backup_site_code_dev.zip", size: 120586240, type: "application/zip" },
    { name: "screenshot_landing_draft.png", size: 4800000, type: "image/png" },
    { name: "invoice_stub_stale_12 (3).pdf", size: 327680, type: "application/pdf" },
    { name: "uncompressed_crash_dump.log", size: 124000, type: "text/plain" }
  ];

  // Generated script state
  const [generatedScript, setGeneratedScript] = useState<string>("");
  const [generatedInstructions, setGeneratedInstructions] = useState<string>("");
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Simulation execution state
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simulationFinished, setSimulationFinished] = useState<boolean>(false);

  // Initial load
  useEffect(() => {
    fetchVaultDetails();
  }, []);

  const fetchVaultDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/files");
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
        setLearnedPrefs(data.preferences || []);
      }
    } catch (err) {
      console.error("Failed to load file vault details", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Add custom layout preferences
  const handleAddPreference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPreferenceText.trim()) return;

    try {
      const response = await fetch("/api/files/save-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preference: newPreferenceText })
      });
      if (response.ok) {
        const data = await response.json();
        setLearnedPrefs(data.preferences || []);
        setNewPreferenceText("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete custom layout preference
  const handleDeletePreference = async (idx: number) => {
    try {
      const response = await fetch("/api/files/delete-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index: idx })
      });
      if (response.ok) {
        const data = await response.json();
        setLearnedPrefs(data.preferences || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Scan files with intelligent Gemini categorization
  const triggerAiScanAndOrganize = async () => {
    setIsAiScanning(true);
    setSimLogs(["[AI EXECUTING] Fusing multi-AI consensus paradigms...", "[AI EXECUTING] Locating directories and checking duplicate byte sizes..."]);
    try {
      const response = await fetch("/api/files/ai-organize", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
        setScanSummary(data.summary || "");
        setSimLogs(prev => [
          ...prev,
          `[SCAN COMPLETE] Duplicate scan detected ${data.files?.filter((f: any) => f.isDuplicate).length} replicas.`,
          `[SCAN COMPLETE] Learned user references actively integrated across files table.`
        ]);
        setSimulationFinished(true);
      }
    } catch (err: any) {
      console.error(err);
      setSimLogs(prev => [...prev, `[ERROR] AI scanning lost server connection: ${err.message}`]);
    } finally {
      setIsAiScanning(false);
    }
  };

  // Trigger manual simulation uploads
  const triggerPresetUpload = async () => {
    // Pick a random template mockup file
    const randomTemplate = PRESET_MOCKS[Math.floor(Math.random() * PRESET_MOCKS.length)];
    const uniqueTemplate = {
      ...randomTemplate,
      id: `${randomTemplate.name.split(".")[0]}-${Date.now()}`
    };

    try {
      const response = await fetch("/api/files/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: [uniqueTemplate] })
      });
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
        setSimulationFinished(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle actual browser file ingestion drag & drop / input selection
  const handleRealFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    const filesArray = [];
    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      // Capture simple metadata context
      filesArray.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: file.type,
        size: file.size,
        content: "" // Avoid bloating client packets with high binary contents
      });
    }

    try {
      const response = await fetch("/api/files/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: filesArray })
      });
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
        setSimulationFinished(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear file
  const handlePurgeFile = async (id: string) => {
    try {
      const response = await fetch("/api/files/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all files
  const handleClearAllFiles = async () => {
    try {
      const response = await fetch("/api/files/clear", {
        method: "POST"
      });
      if (response.ok) {
        const data = await response.json();
        setVaultFiles(data.files || []);
        setScanSummary("");
        setSimulationFinished(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper bytes formatter
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Compile automation script configurations
  const handleCompileScript = async () => {
    setIsCompiling(true);
    try {
      const response = await fetch("/api/cleaner/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ os, rules, daysOld }),
      });
      const data = await response.json();
      setGeneratedScript(data.script);
      setGeneratedInstructions(data.instructions);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCompiling(false);
    }
  };

  // Rule management
  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const handleFolderNameChange = (id: string, name: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, folderName: name } : r));
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(generatedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 max-w-7xl mx-auto" id="downloads-cleaner-root">
      
      {/* LEFT COLUMN: PREFERENCES LEARN & CRITERIA */}
      <div className="lg:col-span-5 bg-[#141417] rounded-xl border border-slate-850 p-4 space-y-4">
        
        {/* Memory Engine header */}
        <div className="flex items-center gap-2 border-b border-slate-800/50 pb-3">
          <BrainCircuit className="w-5 h-5 text-violet-400" id="brain-icon" />
          <div>
            <h3 className="font-semibold text-sm text-slate-150">Learned User Preferences Memory</h3>
            <span className="text-[10px] text-slate-400">Add constraints the AI learns dynamically over time</span>
          </div>
        </div>

        {/* Dynamic Learned preferences list */}
        <div className="space-y-2">
          {learnedPrefs.map((pref, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-850/60 text-xs text-slate-350"
            >
              <div className="flex items-start gap-2 min-w-0">
                <span className="text-violet-400 font-bold shrink-0">•</span>
                <span className="truncate leading-tight">{pref}</span>
              </div>
              <button 
                type="button"
                onClick={() => handleDeletePreference(idx)}
                className="text-slate-500 hover:text-red-400 transition cursor-pointer"
                title="Forget preference"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {/* Form to append preference */}
          <form onSubmit={handleAddPreference} className="flex gap-1.5 pt-1">
            <input 
              type="text"
              value={newPreferenceText}
              onChange={(e) => setNewPreferenceText(e.target.value)}
              placeholder="e.g. Purge duplicate PDFs with (1) instantly"
              className="flex-1 bg-slate-950/80 border border-slate-850 rounded-lg py-1.5 px-2.5 text-xs text-slate-205 focus:outline-none focus:border-violet-500"
            />
            <button 
              type="submit"
              className="bg-violet-600 hover:bg-violet-500 rounded-lg p-1.5 px-3 text-white text-xs font-bold font-mono tracking-wide transition cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Learn</span>
            </button>
          </form>
        </div>

        {/* Operating Systems Selection */}
        <div className="space-y-2 pt-2 border-t border-slate-800/40">
          <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">TARGET DEPLOYMENT SYSTEM</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setOs("mac")}
              className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition ${
                os === "mac"
                  ? "bg-violet-600/10 border-violet-500/30 text-violet-400"
                  : "bg-[#111113]/30 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <Apple className="w-4 h-4" />
              <span>macOS (Python)</span>
            </button>
            <button
              onClick={() => setOs("windows")}
              className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition ${
                os === "windows"
                  ? "bg-violet-600/10 border-violet-500/30 text-violet-400"
                  : "bg-[#111113]/30 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Windows (PowerShell)</span>
            </button>
          </div>
        </div>

        {/* STALE DELETION ACCORD */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">PURGE CRITERIA LIMIT</span>
            <span className="text-xs font-bold text-violet-400">{daysOld} Days Stale</span>
          </div>
          <input
            type="range"
            id="days-range-bar"
            min="5"
            max="120"
            step="5"
            value={daysOld}
            onChange={(e) => setDaysOld(Number(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
          />
          <p className="text-[10px] text-slate-400 leading-normal font-light">
            Idle files exceeding <strong>{daysOld} days</strong> will be flagged as stale and archived dynamically.
          </p>
        </div>

        {/* RULE DICTIONARY GROUP */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold tracking-wider">MAPPED SCRIPT CHANNELS</span>
          <div className="border border-slate-800/80 rounded-xl max-h-[160px] overflow-y-auto divide-y divide-slate-800/40">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between p-2 px-3 bg-[#0d0d0f]/40">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className={`w-3.5 h-3.5 rounded border mr-1 cursor-pointer flex items-center justify-center shrink-0 ${
                      rule.enabled ? "bg-violet-600 border-violet-500 text-white" : "border-slate-700"
                    }`}
                  >
                    {rule.enabled && <span className="text-[9px] font-bold">✔</span>}
                  </button>
                  <span className="text-xs font-mono font-semibold text-slate-300 w-11 shrink-0">
                    {rule.extension}
                  </span>
                  <span className="text-xs text-slate-500">&rarr;</span>
                  <input
                    type="text"
                    value={rule.folderName}
                    onChange={(e) => handleFolderNameChange(rule.id, e.target.value)}
                    disabled={!rule.enabled}
                    placeholder="Subfolder name"
                    className="bg-transparent hover:bg-slate-900 border-b border-transparent hover:border-slate-800 focus:border-violet-500/50 px-1 py-0.5 text-xs text-slate-300 rounded outline-none w-24 focus:bg-slate-900"
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-mono">Organize</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleCompileScript}
          disabled={isCompiling}
          id="compile-cleaner-script"
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white p-2.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer text-center shadow-md shadow-violet-950/20"
        >
          {isCompiling ? "Compiling configurations..." : "COMPILE SYSTEM AUTOMATION SCRIPT"}
        </button>
      </div>

      {/* RIGHT COLUMN: INTELLIGENT FILE VAULT AND SCAN REPORTS */}
      <div className="lg:col-span-7 flex flex-col gap-4">

        {/* VAULT CONTROL BLOCK */}
        <div className="bg-[#141417] rounded-xl border border-slate-850 p-4 space-y-3.5 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-800/65 pb-3">
            <div className="flex items-center gap-2">
              <FolderSync className="w-5 h-5 text-violet-400" />
              <div>
                <h3 className="font-semibold text-sm text-slate-100">Intelligent Ingestion Vault</h3>
                <span className="text-[10px] text-slate-400">Simulate and organize files with deep duplicate scanning</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerAiScanAndOrganize}
                disabled={isAiScanning || vaultFiles.length === 0}
                className="bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-[10px] font-mono uppercase tracking-wider font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 fill-violet-300 animate-spin-slow" />
                <span>{isAiScanning ? "AI scanning..." : "Run AI Scan"}</span>
              </button>
              
              <button
                type="button"
                onClick={triggerPresetUpload}
                disabled={isAiScanning}
                className="p-1.5 px-2 bg-slate-950/60 hover:bg-[#18181B] border border-slate-800 rounded-lg text-xs font-mono font-bold text-slate-300 hover:text-white transition cursor-pointer flex items-center gap-1"
                title="Inject randomized simulation file mockup into the database list"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Mock File</span>
              </button>

              <button
                type="button"
                onClick={handleClearAllFiles}
                disabled={isAiScanning}
                className="p-1.5 bg-[#111113] hover:bg-slate-900 border border-slate-800/80 rounded-lg text-slate-400 hover:text-red-400 transition cursor-pointer"
                title="Wipe Ingestion Vault"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 h-[300px]">
            {/* File table visual */}
            <div className="md:col-span-8 border border-slate-800/70 p-3 rounded-xl bg-slate-950/40 overflow-y-auto space-y-2">
              <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase pb-1 border-b border-slate-900/60 font-bold">
                <span>File Name / Path</span>
                <span>Actions Suggested</span>
              </div>

              {vaultFiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[200px] text-center p-4">
                  <Upload className="w-8 h-8 text-slate-650 mb-2" />
                  <span className="text-xs font-mono font-bold text-slate-400">Vault Database Empty</span>
                  <p className="text-[10px] text-slate-500 leading-normal max-w-xs mt-1">
                    Inject randomized templates above or attach your own local downloads to evaluate duplicate scanning!
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {vaultFiles.map((file) => (
                    <div
                      key={file.id}
                      className={`p-2 rounded-lg border transition-all duration-300 ${
                        file.isDuplicate
                          ? "bg-red-950/10 border-red-900/40 relative"
                          : "bg-slate-950/40 border-slate-800/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <File className={`w-3.5 h-3.5 shrink-0 ${file.isDuplicate ? "text-red-400 animate-pulse" : "text-slate-400"}`} />
                          <div className="min-w-0">
                            <span className={`text-[11px] font-semibold block truncate leading-tight ${file.isDuplicate ? "text-red-200" : "text-slate-205"}`}>
                              {file.name}
                            </span>
                            <span className="text-[9px] font-mono text-slate-500">
                              {formatBytes(file.size)} &bull; {file.dateAdded}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1.5 select-none text-right">
                          {file.isDuplicate && (
                            <span className="text-[8px] font-mono bg-red-950 border border-red-800/50 text-red-400 px-1 rounded uppercase tracking-wider">
                              Duplicate
                            </span>
                          )}
                          <span className={`text-[8px] font-mono px-1 rounded uppercase leading-none border ${
                            file.suggestedAction === "delete"
                              ? "bg-red-900/10 border-red-800/30 text-red-400"
                              : file.suggestedAction === "archive"
                              ? "bg-amber-900/10 border-amber-800/30 text-amber-400"
                              : "bg-emerald-900/10 border-emerald-800/30 text-emerald-400"
                          }`}>
                            {file.suggestedAction} &rarr; {file.suggestedFolder}/
                          </span>

                          <button 
                            type="button"
                            onClick={() => handlePurgeFile(file.id)}
                            className="p-1 text-slate-500 hover:text-red-400 transition ml-1"
                            title="Remove file mockup"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {file.reasoning && (
                        <p className="text-[9px] text-slate-400 leading-normal pl-5 mt-1 border-t border-slate-900/40 pt-1 font-sans">
                          💡 <span className="italic">{file.reasoning}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Simulated Live Terminal output logs */}
            <div className="md:col-span-4 bg-slate-950 border border-slate-900 p-3 rounded-xl flex flex-col font-mono h-full overflow-hidden">
              <div className="flex items-center justify-between border-b border-violet-950/40 pb-1.5 mb-2 shrink-0">
                <span className="text-[10px] text-slate-500 uppercase flex items-center gap-1.5 font-bold">
                  <Terminal className="w-3 h-3 text-violet-400 animate-pulse" />
                  <span>Scanner logs</span>
                </span>
                <span className="text-[8px] bg-violet-950 border border-violet-800/25 text-violet-300 px-1 py-0.5 rounded uppercase">Live SIM</span>
              </div>
              
              <div className="flex-1 overflow-y-auto text-[9px] text-slate-400 space-y-1.5 leading-tight pr-1">
                {simLogs.length === 0 ? (
                  <p className="text-slate-600 italic">Vault idle. Click 'Run AI Scan' or add templates to begin organizing diagnostics.</p>
                ) : (
                  simLogs.map((log, lIdx) => (
                    <div key={lIdx} className="flex items-start gap-1">
                      <span className="text-slate-600 shrink-0 select-none">$</span>
                      <span className={log.includes("Purging") || log.includes("duplicate") ? "text-red-400" : log.includes("COMPLETE") || log.includes("COMPLETE") ? "text-emerald-400" : "text-slate-300"}>
                        {log}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Browser Drag-and-Drop Ingestion */}
          <div className="border border-dashed border-slate-800 rounded-xl p-3 text-center bg-slate-950/15">
            <label className="cursor-pointer text-xs flex items-center justify-center gap-1.5 text-violet-400 hover:text-white transition">
              <Upload className="w-4 h-4 text-violet-450" />
              <span>Drag & Drop or <span className="underline">Upload Local Downloads</span> to scan duplicates & organize</span>
              <input 
                type="file"
                multiple
                className="hidden" 
                onChange={handleRealFileUpload}
              />
            </label>
          </div>
        </div>

        {/* AI SCAN DETAILED ANALYSIS REPORT SUMMARY */}
        {scanSummary && (
          <div className="bg-[#141417]/90 rounded-xl border border-slate-850 p-4 space-y-2 text-xs text-slate-300 leading-normal">
            <div className="flex items-center gap-1.5 border-b border-slate-800/50 pb-2 mb-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span className="font-bold text-slate-100 uppercase text-[10px] tracking-wider">OmniSynth AI Organizing Intelligence Report</span>
            </div>
            <div className="markdown-body" dangerouslySetInnerHTML={{ 
              __html: renderInstructionsMarkdown(scanSummary) 
            }} />
          </div>
        )}

        {/* COMPILED DOWNLOADED SCRIPT VIEWER */}
        {generatedScript && (
          <div className="bg-[#141417] rounded-xl border border-slate-850 p-4 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-slate-800/50 pb-2.5">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-violet-400" />
                <span>Synthesized Local System Script ({os === "mac" ? "clean_downloads.py" : "CleanDownloads.ps1"})</span>
              </span>
              <button
                onClick={handleCopyScript}
                className="flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-white bg-[#111113] border border-slate-800 px-2.5 py-1 rounded-lg transition hover:border-violet-500/30 hover:bg-violet-600/10 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied!" : "Copy Script Code"}</span>
              </button>
            </div>

            <div className="bg-slate-950 font-mono text-xs rounded-lg border border-slate-900 p-3 overflow-x-auto max-h-[160px] text-slate-300 leading-relaxed whitespace-pre">
              {generatedScript}
            </div>

            {generatedInstructions && (
              <div className="bg-[#111113]/40 p-3 rounded-lg border border-slate-800/40 text-xs text-slate-300 leading-relaxed">
                <div dangerouslySetInnerHTML={{ 
                  __html: renderInstructionsMarkdown(generatedInstructions) 
                }} />
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
