/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { AttachedFile } from "../types";
import { 
  FolderSync, Upload, X, FileText, Image as ImageIcon, FileCode, CheckCircle2, 
  Trash2, Plus, Info, Search, Filter, ShieldCheck, Copy, Database, Layers, Eye 
} from "lucide-react";

interface FileManagementSystemProps {
  attachedFiles: AttachedFile[];
  onToggleAttachment: (file: AttachedFile) => void;
  onAddFiles: (newFiles: AttachedFile[]) => void;
  onRemoveFile: (id: string) => void;
}

// Preset demo templates to instantly evaluate the dashboard
const PRESET_FILES: AttachedFile[] = [
  {
    id: "demo-fib-py",
    name: "fibonacci_core.py",
    type: "text/x-python",
    size: 24050,
    content: `def fibonacci_lookup(limit):\n    """\n    High performance Fibonacci sequence retrieval tool\n    """\n    if limit <= 0:\n        return []\n    if limit == 1:\n        return [0]\n    seq = [0, 1]\n    while len(seq) < limit:\n        seq.append(seq[-1] + seq[-2])\n    return seq\n\n# Dynamic debugging triggers\nprint("Fibers count: ", fibonacci_lookup(12))`
  },
  {
    id: "demo-err-log",
    name: "production_telemetry.log",
    type: "text/plain",
    size: 850400, // Large file (>500KB)
    content: `[2026-06-03 12:44:09] INFO: Cerebellum aggregate nodes synchronized.\n[2026-06-03 12:45:12] WARNING: Thread pool exhaustion risk detected in local safe VM.\n[2026-06-03 12:45:15] CRITICAL: ReferenceError 'last' is not defined in App.tsx (Line 234).\n[2026-06-03 12:45:22] INFO: Re-routing to local proxy fallback channel.`
  },
  {
    id: "demo-meta-json",
    name: "applet_manifest.json",
    type: "application/json",
    size: 4500,
    content: `{\n  "applet_id": "omnisynth-pro",\n  "version": "2.4.0",\n  "capabilities": ["SERVER_SIDE_GEMINI", "VSCODE_REST_BRIDGE"],\n  "sandbox_rules": {\n    "port": 8072,\n    "timeout_ms": 15000\n  }\n}`
  },
  {
    id: "demo-ui-mock",
    name: "landing_hero_wireframe.png",
    type: "image/png",
    size: 120500,
    content: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
  }
];

export default function FileManagementSystem({ 
  attachedFiles, 
  onToggleAttachment, 
  onAddFiles, 
  onRemoveFile 
}: FileManagementSystemProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Library collection state
  const [library, setLibrary] = useState<AttachedFile[]>(() => {
    // Merge initial presets
    return [...PRESET_FILES];
  });

  // Selected file for preview pane
  const [selectedFile, setSelectedFile] = useState<AttachedFile | null>(PRESET_FILES[0]);
  
  // Custom category overrides dictionary: {fileId: customCategoryString}
  const [categories, setCategories] = useState<Record<string, string>>({
    "demo-fib-py": "Source Code",
    "demo-err-log": "Logs/Telemetry",
    "demo-meta-json": "Datasets / JSON",
    "demo-ui-mock": "Creative / Images"
  });

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDragging, setIsDragging] = useState(false);
  
  // Copy state helper
  const [copied, setCopied] = useState(false);

  // Large File Protection context: Slice settings for prompting
  const [largeFileSettings, setLargeFileSettings] = useState<Record<string, number>>({
    "demo-err-log": 100 * 1024 // default 100KB slice
  });

  // Automatically categorize files on upload
  const getAutoCategory = (name: string, type: string) => {
    const ext = name.toLowerCase().split(".").pop() || "";
    if (["py", "ts", "js", "html", "css", "cpp", "go", "rs", "java", "sh"].includes(ext)) {
      return "Source Code";
    }
    if (["json", "csv", "xml", "yaml", "yml", "sql"].includes(ext)) {
      return "Datasets / JSON";
    }
    if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext) || type.startsWith("image/")) {
      return "Creative / Images";
    }
    if (["pdf", "docx", "txt", "md", "odt"].includes(ext)) {
      return "Documents";
    }
    return "Other References";
  };

  const processUploadedFiles = (fileList: FileList) => {
    const promises: Promise<AttachedFile>[] = Array.from(fileList).map((file) => {
      return new Promise<AttachedFile>((resolve) => {
        const reader = new FileReader();
        const isImage = file.type.startsWith("image/");
        
        reader.onload = (event) => {
          const contentResult = event.target?.result as string || "";
          const newId = `${file.name}-${Date.now()}-${Math.random()}`;
          
          // Auto categorise
          const autoCat = getAutoCategory(file.name, file.type);
          setCategories(prev => ({ ...prev, [newId]: autoCat }));

          resolve({
            id: newId,
            name: file.name,
            type: file.type,
            size: file.size,
            content: contentResult,
            url: isImage ? contentResult : undefined,
          });
        };

        if (isImage) {
          reader.readAsDataURL(file);
        } else {
          // Robust large file stream management: Slice up to 2MB to protect standard tab memory
          const blob = file.slice(0, 1024 * 1024 * 2);
          reader.readAsText(blob);
        }
      });
    });

    Promise.all(promises).then((results) => {
      setLibrary(prev => [...prev, ...results]);
      // Show first new file in preview
      if (results.length > 0) {
        setSelectedFile(results[0]);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    });
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFiles(e.dataTransfer.files);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getFileIcon = (cat: string) => {
    switch (cat) {
      case "Source Code":
        return <FileCode className="w-4 h-4 text-indigo-400" />;
      case "Creative / Images":
        return <ImageIcon className="w-4 h-4 text-emerald-400" />;
      case "Datasets / JSON":
        return <Database className="w-4 h-4 text-blue-400" />;
      case "Documents":
        return <FileText className="w-4 h-4 text-violet-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleDeleteFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Remove if attached
    const isAttached = attachedFiles.some(f => f.id === id);
    if (isAttached) {
      const match = library.find(f => f.id === id);
      if (match) onToggleAttachment(match);
    }

    setLibrary(prev => prev.filter(f => f.id !== id));
    if (selectedFile?.id === id) {
      setSelectedFile(null);
    }
  };

  const handleCopyPreview = () => {
    if (selectedFile?.content) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleInsertMockFile = () => {
    const uniqueId = `sim-mock-${Date.now()}`;
    const mockSchema: AttachedFile = {
      id: uniqueId,
      name: `data_sheet_segment_${Math.floor(Math.random() * 900 + 100)}.csv`,
      type: "text/csv",
      size: 48500,
      content: `dev_id,full_name,joined_timestamp,total_contributions\n"dev-12","Alex Rivera","2026-03-12",256\n"dev-85","Sarah Connor","2025-11-20",840\n"dev-02","Jane Doe","2024-05-18",1540`
    };
    setCategories(prev => ({ ...prev, [uniqueId]: "Datasets / JSON" }));
    setLibrary(prev => [...prev, mockSchema]);
    setSelectedFile(mockSchema);
  };

  // Filter & Search resolution
  const filteredLibrary = library.filter((file) => {
    const cat = categories[file.id] || "Other References";
    const matchSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = categoryFilter === "all" || cat === categoryFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 max-w-7xl mx-auto text-[#f4f4f5]" id="file-manager-root">
      
      {/* 5 columns: File list database panel */}
      <div className="lg:col-span-5 bg-[#141417] border border-slate-850 rounded-2xl p-4 flex flex-col gap-4 max-h-[750px]">
        
        {/* Module title with badge count */}
        <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
          <div className="flex items-center gap-2">
            <FolderSync className="w-5 h-5 text-violet-400" />
            <div>
              <h2 className="font-semibold text-sm text-slate-100">Document & File Ingestion Workspace</h2>
              <span className="text-[10px] text-slate-400">Attach unlimited files categorized dynamically</span>
            </div>
          </div>
          <span className="text-[11px] font-mono bg-violet-950/40 text-violet-350 border border-violet-850/50 px-2 py-0.5 rounded-full font-bold">
            {library.length} Records
          </span>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          id="manager-drag-zone"
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-1.5 ${
            isDragging
              ? "border-violet-500 bg-violet-950/20"
              : "border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-900/40"
          }`}
        >
          <input
            type="file"
            id="manager-file-input"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files) processUploadedFiles(e.target.files);
            }}
            multiple
            className="hidden"
          />
          <Upload className={`w-5 h-5 ${isDragging ? "text-violet-400 animate-bounce" : "text-slate-500"}`} />
          <span className="text-xs font-semibold text-slate-350">
            Drag & drop files or click to browse
          </span>
          <span className="text-[9px] uppercase font-mono text-slate-550">
            Supports TS, PY, DOCX, CSV, LOG, PNG, JPEG
          </span>
        </div>

        {/* Search bar & Category filter dropdown */}
        <div className="grid grid-cols-12 gap-2">
          {/* Search input */}
          <div className="col-span-7 relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search filename..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-850 rounded-lg py-1.5 pl-8 pr-2.5 text-[11px] text-slate-205 focus:outline-none focus:border-violet-500/50 placeholder-slate-600 font-sans"
            />
          </div>

          {/* Filter selection */}
          <div className="col-span-5 relative">
            <Filter className="w-3.5 h-3.5 absolute left-2 top-2.5 text-slate-500 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-[#18181B] border border-slate-850 rounded-lg py-1.5 pl-7 pr-2.5 text-[11px] text-slate-300 focus:outline-none focus:border-violet-500/50 cursor-pointer appearance-none outline-none font-sans"
            >
              <option value="all">All Cats</option>
              <option value="Source Code">Code</option>
              <option value="Datasets / JSON">Data / DB</option>
              <option value="Documents">Docs</option>
              <option value="Creative / Images">Images</option>
              <option value="Other References">Other</option>
            </select>
          </div>
        </div>

        {/* Action helper */}
        <div className="flex justify-between items-center text-[10px] bg-slate-950 p-2 rounded-lg border border-slate-900 shrink-0">
          <span className="text-slate-500 font-mono">Staging Sandbox Library</span>
          <button
            type="button"
            onClick={handleInsertMockFile}
            className="text-[10px] font-mono text-violet-400 font-bold hover:text-white flex items-center gap-1 transition"
          >
            <Plus className="w-3 h-3" />
            <span>Generate Simulation File</span>
          </button>
        </div>

        {/* Scrollable File List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[350px]">
          {filteredLibrary.length === 0 ? (
            <div className="py-12 text-center text-slate-600">
              <Info className="w-10 h-10 text-slate-700 mx-auto mb-2" />
              <span className="text-xs font-mono font-bold block">No Records Found</span>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-1 leading-normal">
                Try revising your query filter, dragging standard files, or generating simulation CSV databases above.
              </p>
            </div>
          ) : (
            filteredLibrary.map((file) => {
              const fileCategory = categories[file.id] || "Other References";
              const isAttached = attachedFiles.some(f => f.id === file.id);
              const isSelected = selectedFile?.id === file.id;

              return (
                <div
                  key={file.id}
                  onClick={() => setSelectedFile(file)}
                  id={`mgmt-item-${file.id}`}
                  className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? "bg-violet-650/10 border-violet-550/40 shadow-sm"
                      : "bg-[#0d0d0f]/40 border-slate-850/60 hover:bg-slate-950/60 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {/* Toggle Prompt Checkbox */}
                    <button
                      type="button"
                      id={`toggle-attach-${file.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleAttachment(file);
                      }}
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                        isAttached ? "bg-violet-600 border-violet-500 text-white" : "border-slate-750 bg-slate-900"
                      }`}
                      title={isAttached ? "Attached to AI Prompts" : "Detach from Prompts"}
                    >
                      {isAttached && <CheckCircle2 className="w-3.5 h-3.5 text-white fill-violet-600" />}
                    </button>

                    <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-850 shrink-0">
                      {getFileIcon(fileCategory)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold block truncate leading-tight text-slate-200">
                        {file.name}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono uppercase block mt-0.5">
                        {formatSize(file.size)} &bull; {fileCategory}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleDeleteFile(file.id, e)}
                    className="p-1 px-1.5 bg-slate-950/20 border border-transparent rounded-lg text-slate-500 hover:text-red-400 hover:border-slate-800 transition shadow-inner shrink-0"
                    title="Remove from workspace"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

      </div>

      {/* 7 columns: File Preview Panel */}
      <div className="lg:col-span-7 bg-[#141417] border border-slate-850 rounded-2xl p-5 flex flex-col gap-4 max-h-[750px]">
        {selectedFile ? (
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* Preview Panel Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-2">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-mono text-violet-450 uppercase font-bold block tracking-wider leading-none mb-1">
                  Active Document Inspector
                </span>
                <span className="text-sm font-bold text-slate-100 block truncate">
                  {selectedFile.name}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 inline-block font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850">
                  Type: {selectedFile.type || "text/plain"} &bull; Size: {formatSize(selectedFile.size)}
                </span>
              </div>

              {/* Attach toggle CTA inside preview header */}
              <div className="shrink-0">
                <button
                  type="button"
                  id="preview-attach-btn"
                  onClick={() => onToggleAttachment(selectedFile)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide font-mono flex items-center gap-1.5 transition cursor-pointer ${
                    attachedFiles.some(f => f.id === selectedFile.id)
                      ? "bg-violet-600/20 text-violet-400 border border-violet-500/30"
                      : "bg-[#0c0c0e] hover:bg-slate-900 text-slate-350 border border-slate-800"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
                  <span>
                    {attachedFiles.some(f => f.id === selectedFile.id) ? "ACTIVE ATTACHED" : "ATTACH TO PROMPT"}
                  </span>
                </button>
              </div>
            </div>

            {/* Editing Controls & Large File Protection alert */}
            <div className="bg-slate-950 rounded-xl p-3 border border-slate-900 space-y-3.5 mb-2 shrink-0">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                
                {/* Category overriding */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Category Override:</span>
                  <select
                    value={categories[selectedFile.id] || "Other References"}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCategories(prev => ({ ...prev, [selectedFile.id]: value }));
                    }}
                    className="bg-[#141417] border border-slate-850 rounded-lg p-1 px-2 text-[11px] text-slate-300 outline-none focus:border-violet-500/50 cursor-pointer"
                  >
                    <option value="Source Code">Source Code</option>
                    <option value="Datasets / JSON">Datasets / JSON</option>
                    <option value="Documents">Documents</option>
                    <option value="Creative / Images">Creative / Images</option>
                    <option value="Other References">Other References</option>
                  </select>
                </div>

                {/* Simulated slicing settings for large files */}
                {selectedFile.size > 250000 && (
                  <div className="flex items-center gap-1.5 text-[10px] text-amber-400/90 font-mono">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Large File Guard Active (Slices to 100KB)</span>
                  </div>
                )}
              </div>

              {/* Real-time Large File safeguard warning description */}
              {selectedFile.size > 250000 && (
                <p className="text-[10px] text-slate-400 leading-normal font-light italic">
                  🛡️ <strong>Safeguard Protection Indicator:</strong> Because this file exceeds 250KB, LLM memory pipelines will automatically index only the first 100KB of metadata strings into the active prompt window. This protects API speed and prevents token exhaustion.
                </p>
              )}
            </div>

            {/* Content Display box */}
            <div className="flex-1 min-h-[180px] bg-slate-950 rounded-xl border border-slate-900 overflow-hidden flex flex-col">
              <div className="bg-[#121215] px-4 py-2 border-b border-slate-900 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3 text-violet-400" />
                  <span>Previewing Content</span>
                </span>
                
                {selectedFile.content && (
                  <button
                    type="button"
                    onClick={handleCopyPreview}
                    className="flex items-center gap-1 hover:text-white transition cursor-pointer"
                  >
                    {copied ? <span className="text-emerald-400 font-bold">Copied!</span> : <span>Copy Content</span>}
                  </button>
                )}
              </div>

              <div className="flex-1 p-3.5 overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed max-h-[300px]">
                {selectedFile.url ? (
                  <div className="flex flex-col items-center justify-center p-6 bg-[#09090b]/80 border border-slate-900 rounded-lg max-w-sm mx-auto my-3">
                    <div className="w-24 h-24 rounded border border-slate-800 p-1 bg-[#141417] overflow-hidden mb-3">
                      <img src={selectedFile.url} alt={selectedFile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-xs text-slate-400 font-sans font-bold block">{selectedFile.name}</span>
                    <span className="text-[10px] text-slate-500 font-sans font-light mt-0.5">Asset successfully cached for AI analysis</span>
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap word-break break-all font-mono">
                    <code>
                      {selectedFile.content || "// No readable contents found in file descriptor manifest."}
                    </code>
                  </pre>
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center py-20 uppercase font-mono">
            <Eye className="w-12 h-12 text-slate-705 mb-3" />
            <span className="text-xs font-bold text-slate-400">No Content Selected</span>
            <p className="text-[10px] text-slate-500 truncate mt-1">
              Select any ingestion record from the sidebar library to inspect raw strings.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
