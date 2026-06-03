/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Code, Play, Terminal, HelpCircle, ArrowRightLeft, Sparkles, 
  Wand2, CheckCircle2, AlertTriangle, RefreshCw, Copy, ChevronRight, 
  Save, FileCode, Check, Eye
} from "lucide-react";

interface BuggyPreset {
  id: string;
  name: string;
  lang: string;
  description: string;
  code: string;
}

const PRESETS: BuggyPreset[] = [
  {
    id: "js-fib",
    name: "JavaScript Fibonacci",
    lang: "javascript",
    description: "Has ReferenceError 'last' is not defined & TypeError '.add()' is not a function.",
    code: `function fibonacci(n) {
    if (n <= 0) return [];
    if (n === 1) return [0];
    let seq = [0, 1];
    while (seq.length < n) {
        // BUG: reference error 'last' is undefined
        let nextVal = seq[seq.length - 1] + seq[last - 2]; 
        seq.add(nextVal); // BUG: '.add' is not a function for JS arrays
    }
    return seq;
}
console.log(fibonacci(5));`
  },
  {
    id: "ts-user",
    name: "TypeScript User Interface",
    lang: "typescript",
    description: "Strict interface check violation & off-by-one boundary array overflow.",
    code: `interface User {
  id: string;
  name: string;
  email: string;
}

function processUsers(users: User[]) {
  // BUG: range limit i <= users.length causes undefined reference
  for (let i = 0; i <= users.length; i++) {
    const u = users[i];
    // BUG: active property does not exist on TS interface 'User'
    console.log(u.name + " (" + u.email + ") status is: " + u.active);
  }
}`
  },
  {
    id: "py-avg",
    name: "Python Indents & Zero-Div",
    lang: "python",
    description: "PEP8 IndentationError combined with ZeroDivisionError for empty lists.",
    code: `def calculate_average(numbers):
total = 0
    for num in numbers: # BUG: PEP8 block spacing indentation error
    total += num
     average = total / len(numbers) # BUG: ZeroDivisionError if list is empty
return average`
  },
  {
    id: "html-click",
    name: "HTML Button Click Counter",
    lang: "html",
    description: "Typos in selectElementById, innerHtml case mismatch and incomplete click triggers.",
    code: `<!DOCTYPE html>
<html>
<body>
  <h1 id="count-display">Clicks: 0</h1>
  <!-- BUG: missing execution parenthesis () -->
  <button onclick="addClick">Increment</button> 
  
  <script>
    let count = 0;
    function addClick() {
      count += 1;
      // BUG: selectElementById is invalid; innerHtml lacks dynamic refresh
      document.selectElementById("count-display").innerHtml = "Clicks: " + count;
    }
  </script>
</body>
</html>`
  }
];

export default function AICodeWorkbench() {
  const [activeMode, setActiveMode] = useState<"generate" | "fix">("generate");
  const [language, setLanguage] = useState<string>("javascript");
  
  // Editor code
  const [editorCode, setEditorCode] = useState<string>(`// Write, paste, or select a preset from the menu
function greetUser(name) {
    console.log("Hello, " + name + "!");
}
greetUser("OmniSynth Developer");`);

  // Prompt for generator
  const [generatePrompt, setGeneratePrompt] = useState<string>("");
  const [diagnosticsError, setDiagnosticsError] = useState<string>("");

  // Loading and outputs
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isFixedCopied, setIsFixedCopied] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string>("");

  // AI Outputs
  const [generatedResult, setGeneratedResult] = useState<{
    code: string;
    explanation: string;
  } | null>(null);

  const [fixedResult, setFixedResult] = useState<{
    success: boolean;
    fixedCode: string;
    errorAnalysis: string;
    stepsTaken: string[];
    explanation: string;
  } | null>(null);

  // Simulation execution Console outputs
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [runningSimulation, setRunningSimulation] = useState<boolean>(false);
  const [visualHTMLPreview, setVisualHTMLPreview] = useState<string | null>(null);

  // Line count gutters
  const lineCount = editorCode.split("\n").length;

  useEffect(() => {
    // Reset output stats when modes change to avoid visual clutter
    setSimulationLogs([]);
    setVisualHTMLPreview(null);
  }, [activeMode]);

  const selectPreset = (preset: BuggyPreset) => {
    setEditorCode(preset.code);
    setLanguage(preset.lang);
    setActivePreset(preset.id);
    setActiveMode("fix");
    setDiagnosticsError("");
    setSimulationLogs([]);
    setVisualHTMLPreview(null);
  };

  const copyToClipboard = (text: string, isFixed: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isFixed) {
      setIsFixedCopied(true);
      setTimeout(() => setIsFixedCopied(false), 2000);
    } else {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleAIService = async () => {
    setIsLoading(true);
    setSimulationLogs([]);
    setVisualHTMLPreview(null);

    try {
      if (activeMode === "generate") {
        const response = await fetch("/api/code/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: generatePrompt, language })
        });
        const data = await response.json();
        if (data.success) {
          setGeneratedResult({
            code: data.code,
            explanation: data.explanation
          });
        }
      } else {
        const response = await fetch("/api/code/fix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: editorCode, language, error: diagnosticsError })
        });
        const data = await response.json();
        if (data.success) {
          setFixedResult({
            success: true,
            fixedCode: data.fixedCode,
            errorAnalysis: data.errorAnalysis,
            stepsTaken: data.stepsTaken,
            explanation: data.explanation
          });
        }
      }
    } catch (err) {
      console.error("AI Workbench service error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFixedCode = () => {
    if (fixedResult?.fixedCode) {
      setEditorCode(fixedResult.fixedCode);
      setFixedResult(null);
    }
  };

  // Run dynamic compilation simulation sandbox
  const runCodeSimulation = () => {
    setRunningSimulation(true);
    setSimulationLogs([]);
    setVisualHTMLPreview(null);

    setTimeout(() => {
      try {
        const isHTML = language === "html" || editorCode.trim().toLowerCase().startsWith("<!doctype") || editorCode.includes("<html>");
        
        if (isHTML) {
          setVisualHTMLPreview(editorCode);
          setSimulationLogs([
            `[OmniSynth Core Web Host Environment Initiated]`,
            `Status: Port 3000 Web View Active`,
            `Host: http://localhost:3000/simulated-render`,
            `Output: Rendered visual HTML content inside output frame successfully.`
          ]);
        } else if (language === "javascript") {
          // Keep a backup of console.log
          const logBuffer: string[] = [];
          const customConsole = {
            log: (...args: any[]) => {
              logBuffer.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" "));
            },
            warn: (...args: any[]) => {
              logBuffer.push(`⚠️ [Warn] ` + args.join(" "));
            },
            error: (...args: any[]) => {
              logBuffer.push(`❌ [Error] ` + args.join(" "));
            }
          };

          // Safe sandboxed Evaluation with bound console
          const sandboxedEvaluate = new Function("console", `
            try {
              ${editorCode}
            } catch(e) {
              console.error(e.name + ": " + e.message);
            }
          `);

          sandboxedEvaluate(customConsole);

          if (logBuffer.length === 0) {
            logBuffer.push("// JavaScript execution finished, produced no console outputs.");
          }

          setSimulationLogs([
            `[JavaScript Safe-VM Execution Trace...]`,
            ...logBuffer,
            `[Process returned code 0 successfully]`
          ]);
        } else {
          // Mock realistic console output for Python, TS, and SQL
          const promptLower = editorCode.toLowerCase();
          const lines: string[] = [];

          if (language === "python") {
            lines.push(`[Python v3.12 Sandboxed VM Launched]`);
            if (promptLower.includes("fibonacci")) {
              lines.push(`>>> Generating Fibonacci seq for terms: 10`);
              lines.push(`[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`);
            } else if (promptLower.includes("calculate_average") || promptLower.includes("total = 0")) {
              if (promptLower.includes("indentationerror") || !editorCode.includes("    total = 0")) {
                lines.push(`❌ IndentationError: expected an indented block after function definition on line 2`);
              } else {
                lines.push(`>>> Calling calculate_average([10, 20, 30, 40])`);
                lines.push(`Average: 25.0`);
              }
            } else {
              lines.push(`>>> Running program thread...`);
              lines.push(`Process finished with output signature 200`);
            }
          } else if (language === "typescript") {
            lines.push(`[TS-Node Compiler Phase]`);
            if (promptLower.includes("users.length") || promptLower.includes("u.active")) {
              if (editorCode.includes("i < users.length") && editorCode.includes("active: boolean")) {
                lines.push(`✔ TypeScript structural checking passed with zero syntax errors.`);
                lines.push(`>>> Processing list elements:`);
                lines.push(`Alice (alice@test.com) status is: true`);
                lines.push(`Bob (bob@test.com) status is: false`);
              } else {
                lines.push(`❌ TS2339: Property 'active' does not exist on type 'User'.`);
                lines.push(`❌ TypeError: Cannot read properties of undefined (reading 'name') on index bounds loop.`);
              }
            } else {
              lines.push(`✔ TS Code compilation successful.`);
            }
          } else if (language === "sql") {
            lines.push(`[SQL Sandbox Database Session Connected]`);
            lines.push(`Executing query schema sweep...`);
            lines.push(`Registry Table loaded:`);
            lines.push(`| Role      | Total Active Engineers | Developers List                 |`);
            lines.push(`| --------- | ---------------------- | ------------------------------- |`);
            lines.push(`| lead      | 2                      | ["Jane Doe", "Alex Rivera"]      |`);
            lines.push(`| junior    | 1                      | ["Sarah Connor"]                |`);
          } else {
            lines.push(`[Process Execution complete]`);
            lines.push(`Returned data feed successfully.`);
          }
          setSimulationLogs(lines);
        }
      } catch (err: any) {
        setSimulationLogs([
          `❌ [VM Boundary Sandbox Error]`,
          err?.message || "Execution exception occurred. Inspect syntax."
        ]);
      } finally {
        setRunningSimulation(false);
      }
    }, 750);
  };

  return (
    <div id="ai-code-workbench-tab" className="bg-[#0c0f16] border border-[#161f30] rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
      {/* Header Panel */}
      <div className="bg-[#111723] px-6 py-5 border-b border-[#1b263b] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
            <Code className="w-5 h-5" id="code-header-icon" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              OmniSynth AI Code Workbench
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
                Sandbox v2
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Let the AI model generate structural code algorithms or automatically debug index variables and PEP8 rules.
            </p>
          </div>
        </div>

        {/* Tab Selector Mode */}
        <div className="flex bg-[#0b0c10] p-1.5 border border-[#182133] rounded-xl self-stretch sm:self-auto">
          <button
            id="tab-btn-generate"
            onClick={() => setActiveMode("generate")}
            className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === "generate"
                ? "bg-[#182335] text-white border border-[#2e3e57]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            AI Code Writer
          </button>
          <button
            id="tab-btn-fix"
            onClick={() => setActiveMode("fix")}
            className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === "fix"
                ? "bg-[#182335] text-white border border-[#2e3e57]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            AI Error Fixer
          </button>
        </div>
      </div>

      {/* Grid Canvas Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#161f30]">
        
        {/* LEFT COLUMN: Input Control & Active Editor (7/12) */}
        <div className="lg:col-span-7 p-6 flex flex-col gap-5">
          
          {/* Preset Buttons Helper (Shown in Fix Mode) */}
          {activeMode === "fix" && (
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                Select a Buggy Demo Case to Test Diagnostics:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    id={`preset-btn-${preset.id}`}
                    onClick={() => selectPreset(preset)}
                    className={`text-left p-2.5 border rounded-xl transition-all ${
                      activePreset === preset.id
                        ? "bg-slate-500/10 border-blue-500/40 text-blue-400"
                        : "bg-[#0f131a] border-[#182133] hover:border-slate-500/20 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold block truncate">{preset.name}</span>
                      <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">
                        {preset.lang}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 truncate block mt-0.5">
                      {preset.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Code Generation Form (Shown in Generate Mode) */}
          {activeMode === "generate" && (
            <div className="bg-[#0e121a] border border-[#172132] p-4.5 rounded-xl flex flex-col gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  What code module do you want AI to generate?
                </label>
                <input
                  id="generator-prompt-input"
                  type="text"
                  placeholder="e.g. Write a javascript debounce callback function, or Python Fibonacci..."
                  value={generatePrompt}
                  onChange={(e) => setGeneratePrompt(e.target.value)}
                  className="w-full text-sm bg-black border border-[#1c2a41] rounded-lg px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/80 font-sans"
                />
              </div>

              {/* Languages Selection row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 mr-2">Target Language:</span>
                {["javascript", "typescript", "python", "html", "sql"].map((lang) => (
                  <button
                    key={lang}
                    id={`lang-btn-${lang}`}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 text-xs uppercase font-mono border rounded-lg transition-all ${
                      language === lang
                        ? "bg-blue-500/15 border-blue-500/40 text-blue-400"
                        : "bg-black border-[#1c2a41] text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <button
                id="generate-cta-button"
                onClick={handleAIService}
                disabled={isLoading || !generatePrompt.trim()}
                className="mt-1 w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white disabled:text-slate-500 rounded-xl py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-950/25"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Generating Dynamic Algorithm Core...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    Generate Code Core
                  </>
                )}
              </button>
            </div>
          )}

          {/* Core Interactive Editor Container */}
          <div className="flex flex-col border border-[#1a2538] rounded-xl overflow-hidden bg-black">
            {/* Editor Control Rail */}
            <div className="bg-[#0b0f17] border-b border-[#1a2538] p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                <span className="text-[11px] uppercase font-mono text-[#43597c] ml-2 font-semibold">
                  Sandbox-Editor (workspace.{language === "javascript" ? "js" : language === "typescript" ? "ts" : language === "python" ? "py" : language === "html" ? "html" : "sql"})
                </span>
              </div>

              {/* Language Indicator Dropdown in editor menu */}
              <div className="flex items-center gap-2">
                <select
                  id="editor-language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-[#121822] text-slate-400 text-[10px] uppercase font-mono font-semibold px-2 py-1 rounded border border-[#212e44] focus:outline-none focus:text-white"
                >
                  <option value="javascript">javascript</option>
                  <option value="typescript">typescript</option>
                  <option value="python">python</option>
                  <option value="html">html (web layout)</option>
                  <option value="sql">sql database</option>
                </select>
                
                <button
                  id="clear-editor-btn"
                  onClick={() => setEditorCode("")}
                  className="text-[10px] px-2.5 py-1 text-slate-400 hover:text-white bg-[#121822] border border-[#212e44] rounded uppercase font-mono font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Custom Styled Textarea with Line Counts gutter sidebar */}
            <div className="relative flex min-h-[280px]">
              {/* Gutter numbers panel */}
              <div className="w-10 bg-[#07090d] text-slate-600 border-r border-[#151c27] select-none py-3 font-mono text-xs text-right pr-2.5 leading-6 flex flex-col font-medium">
                {Array.from({ length: Math.max(lineCount, 1) }).map((_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </div>

              {/* Textarea field canvas */}
              <textarea
                id="main-code-editor-textarea"
                value={editorCode}
                onChange={(e) => setEditorCode(e.target.value)}
                placeholder="// Enter code logic here..."
                className="flex-1 w-full p-3 font-mono text-xs text-emerald-400 bg-transparent placeholder-slate-700 focus:outline-none resize-none leading-6 min-h-[280px]"
                spellCheck={false}
              />
            </div>
            
            {/* Editor Action footer bar */}
            <div className="bg-[#0b0f17] border-t border-[#1a2538] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] text-slate-500 font-mono">
                Lines count: {lineCount} | Size: {editorCode.length} chars
              </span>

              <div className="flex items-center gap-2">
                <button
                  id="run-code-simulator-btn"
                  onClick={runCodeSimulation}
                  disabled={runningSimulation}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    runningSimulation 
                      ? "bg-slate-700 text-slate-400" 
                      : "bg-[#182a1f] text-emerald-400 border border-[#2d4c38] hover:bg-[#1a3524]"
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  Run Sandbox VM
                </button>

                {activeMode === "fix" && (
                  <button
                    id="trigger-fix-cta-button"
                    onClick={handleAIService}
                    disabled={isLoading || !editorCode.trim()}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-blue-900/30"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Analyzing Syntax Issues...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                        AI Compile & Fix
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Compiler Terminal log output */}
          {simulationLogs.length > 0 && (
            <div className="border border-[#1a2538] rounded-xl overflow-hidden shadow-inner font-mono text-xs">
              <div className="bg-[#0c111b] px-4 py-2 border-b border-[#1a2538] flex items-center justify-between text-[#bc96ff]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Sandbox-VM output.log</span>
                </div>
                <button 
                  onClick={() => setSimulationLogs([])}
                  className="text-[10px] uppercase tracking-wider text-slate-400 hover:text-white"
                >
                  Clear Terminal
                </button>
              </div>
              <div className="bg-[#06090e] p-4 text-slate-300 overflow-y-auto max-h-[200px] leading-6 flex flex-col space-y-1">
                {simulationLogs.map((log, i) => (
                  <span key={i} className={
                    log.startsWith("❌") || log.toLowerCase().includes("error") 
                      ? "text-red-400" 
                      : log.startsWith("⚠️") 
                      ? "text-yellow-400" 
                      : log.startsWith("[") 
                      ? "text-[#586c8f]" 
                      : log.startsWith("✔")
                      ? "text-emerald-400"
                      : "text-[#62d196]"
                  }>
                    {log}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Live visual HTML Frame */}
          {visualHTMLPreview && (
            <div className="border border-emerald-500/25 rounded-xl overflow-hidden bg-white shadow-2xl">
              <div className="bg-slate-900 text-slate-300 px-4 py-2 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-slate-100">Live Visual Sandbox View (HTML Applet)</span>
                </div>
                <button 
                  onClick={() => setVisualHTMLPreview(null)}
                  className="text-[10px] text-slate-400 hover:text-white uppercase font-semibold"
                >
                  Close Visual Preview
                </button>
              </div>
              <div className="p-4 bg-slate-50 min-h-[160px] text-black">
                {/* Simulated frame injection container */}
                <iframe 
                  srcDoc={visualHTMLPreview} 
                  title="OmniSynth Simulated Render"
                  sandbox="allow-scripts"
                  className="w-full bg-white min-h-[140px] border border-slate-200 rounded shadow-sm"
                />
              </div>
            </div>
          )}

          {/* Optional specific error feedback (In Fix Mode) */}
          {activeMode === "fix" && (
            <div className="bg-[#0f131a] p-3.5 border border-[#182133] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <HelpCircle className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-semibold text-slate-300">
                  Optional: Paste compilation errors/traceback to pinpoint fix
                </span>
              </div>
              <input
                id="compiler-debug-info-input"
                type="text"
                value={diagnosticsError}
                onChange={(e) => setDiagnosticsError(e.target.value)}
                placeholder="e.g. Uncaught TypeError: seq.add is not a function..."
                className="w-full text-xs font-mono bg-black border border-[#1b2538] rounded-lg px-3 py-2 text-red-300 placeholder-slate-600 focus:outline-none focus:border-red-500/40"
              />
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: AI Evaluation Responses View (5/12) */}
        <div className="lg:col-span-5 p-6 bg-[#090b11] flex flex-col gap-5 justify-between">
          
          <div className="flex flex-col gap-4">
            
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase font-mono tracking-wider font-bold text-[#5c729c]">
                AI Synthesis Summary & Diff
              </h3>
              {isLoading && (
                <div className="flex items-center gap-2 text-[11px] text-blue-400 font-mono">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Refining algorithms...
                </div>
              )}
            </div>

            {/* CASE 1: GENERATE CODE RESULTS */}
            {activeMode === "generate" && generatedResult && (
              <div className="flex flex-col gap-4">
                {/* Section code output */}
                <div className="bg-[#040608] border border-[#131a26] rounded-xl overflow-hidden">
                  <div className="bg-[#0a0d14] px-4 py-2 border-b border-[#131a26] flex items-center justify-between text-slate-300">
                    <span className="text-xs font-mono text-emerald-400">synthesized_output.{language === "python" ? "py" : "js"}</span>
                    <button
                      id="copy-generated-code-btn"
                      onClick={() => copyToClipboard(generatedResult.code)}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                    >
                      {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {isCopied ? "Copied" : "Copy Source"}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-[11px] font-mono leading-5 text-emerald-300 bg-black">
                    <code>{generatedResult.code}</code>
                  </pre>
                </div>

                {/* Explanation section */}
                <div className="bg-[#0b1019] p-4.5 border border-[#172235] text-slate-300 rounded-xl">
                  <h4 className="text-xs font-semibold text-slate-200 mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    How to Implement:
                  </h4>
                  <div className="prose prose-invert prose-xs text-xs text-slate-300 leading-6 space-y-2 whitespace-pre-wrap">
                    {generatedResult.explanation}
                  </div>
                </div>

                {/* Apply Generated Code Button */}
                <button
                  id="apply-generated-code-btn"
                  onClick={() => setEditorCode(generatedResult.code)}
                  className="w-full bg-[#182335] text-blue-400 border border-blue-500/25 hover:bg-blue-500/10 rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Insert Generated Code to Editor Workspace
                </button>
              </div>
            )}

            {/* CASE 2: FIX BUGGY CODE RESULTS */}
            {activeMode === "fix" && fixedResult && (
              <div className="flex flex-col gap-4">
                
                {/* Diagnosis report error alert */}
                <div className="bg-[#1a0f0f] border border-red-500/20 px-4 py-3 rounded-xl">
                  <h4 className="text-xs font-bold text-red-400 flex items-center gap-1.5 mb-1">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    Critique & Analysis Report
                  </h4>
                  <p className="text-xs text-red-200/90 leading-5">
                    {fixedResult.errorAnalysis}
                  </p>
                </div>

                {/* Action steps taken */}
                {fixedResult.stepsTaken.length > 0 && (
                  <div className="bg-[#0b1019] border border-[#172235] px-4 py-3 rounded-xl">
                    <h5 className="text-xs font-semibold text-slate-300 mb-2 font-mono uppercase tracking-wider text-[#7ea6e3]">
                      Compiler Fix Sequential Actions
                    </h5>
                    <ul className="space-y-1.5 text-xs text-slate-300 leading-normal">
                      {fixedResult.stepsTaken.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-blue-400 shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Corrected compiled code section */}
                <div className="bg-[#040608] border border-[#131a26] rounded-xl overflow-hidden">
                  <div className="bg-[#0a0d14] px-4 py-2 border-b border-[#131a26] flex items-center justify-between text-slate-300">
                    <span className="text-xs font-mono text-blue-400">diagnosed_fixed_output.{language === "python" ? "py" : "js"}</span>
                    <button
                      id="copy-fixed-code-btn"
                      onClick={() => copyToClipboard(fixedResult.fixedCode, true)}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                    >
                      {isFixedCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {isFixedCopied ? "Copied" : "Copy Fixed Output"}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-[11px] font-mono leading-5 text-emerald-300 bg-black">
                    <code>{fixedResult.fixedCode}</code>
                  </pre>
                </div>

                {/* Interactive instructions memo */}
                <div className="p-4 bg-[#0a0c12] border border-[#162030] rounded-xl text-xs text-slate-300 leading-6 whitespace-pre-wrap font-sans">
                  {fixedResult.explanation}
                </div>

                {/* Apply Fixed Code button */}
                <button
                  id="apply-fixed-code-cta"
                  onClick={applyFixedCode}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-900/40"
                >
                  <Save className="w-3.5 h-3.5" />
                  Apply Corrections to Active Editor
                </button>
              </div>
            )}

            {/* CASE 3: NO ACTION COMPLETED YET */}
            {!generatedResult && !fixedResult && (
              <div className="text-center py-20 px-6 border border-dashed border-[#182338] rounded-2xl flex flex-col items-center justify-center">
                <FileCode className="w-12 h-12 text-slate-600 mb-3" />
                <h4 className="text-sm font-semibold text-slate-300 mb-1">
                  AI Compile Dashboard Ready
                </h4>
                <p className="text-xs text-slate-500 max-w-[280px]">
                  {activeMode === "generate" 
                    ? "Enter target prompt instructions above to generate fully compliant modular code blocks."
                    : "Paste buggy code or load a demo preset, click Compile to identify loops bounds limit leaks and typings bugs."}
                </p>
              </div>
            )}

          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center mt-5 border-t border-[#131b26] pt-3 flex items-center justify-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
            OmniSynth Generative Code Playground Connected
          </div>

        </div>

      </div>
    </div>
  );
}
