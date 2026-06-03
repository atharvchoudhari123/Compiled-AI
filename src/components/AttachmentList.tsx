/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import { AttachedFile } from "../types";
import { Paperclip, X, FileText, Image as ImageIcon, FileCode, CheckCircle, Upload, AlertTriangle } from "lucide-react";

interface AttachmentListProps {
  files: AttachedFile[];
  onAddFiles: (newFiles: AttachedFile[]) => void;
  onRemoveFile: (id: string) => void;
}

export default function AttachmentList({ files, onAddFiles, onRemoveFile }: AttachmentListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Parse attached files
  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const processFiles = (fileList: FileList) => {
    const promises: Promise<AttachedFile>[] = Array.from(fileList).map((file) => {
      return new Promise<AttachedFile>((resolve) => {
        const reader = new FileReader();

        // Read images as Base64 Data URL, read other files as plain text
        const isImage = file.type.startsWith("image/");
        
        reader.onload = (event) => {
          const contentResult = event.target?.result as string || "";
          resolve({
            id: `${file.name}-${Date.now()}-${Math.random()}`,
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
          // Read first 1MB of large files to protect memory size
          const blob = file.slice(0, 1024 * 1024);
          reader.readAsText(blob);
        }
      });
    });

    Promise.all(promises).then((results) => {
      onAddFiles(results);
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
      processFiles(e.dataTransfer.files);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    if (type.includes("javascript") || type.includes("typescript") || type.includes("json")) {
      return <FileCode className="w-4 h-4 text-indigo-400" />;
    }
    return <FileText className="w-4 h-4 text-blue-400" />;
  };

  return (
    <div className="space-y-3">
      {/* Drag & Drop Area */}
      <div
        id="drag-file-zone"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? "border-blue-500 bg-blue-950/20 shadow-[0_0_12px_rgba(37,99,235,0.15)]"
            : "border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60"
        }`}
      >
        <input
          type="file"
          id="file-element-input"
          ref={fileInputRef}
          onChange={handleFileSelection}
          multiple
          className="hidden"
        />
        <div className="flex flex-col items-center justify-center gap-1.5">
          <Upload className={`w-6 h-6 ${isDragging ? "text-blue-400 animate-bounce" : "text-slate-500"}`} />
          <p className="text-xs font-medium text-slate-300">
            Drag & drop unlimited records, images, or documents
          </p>
          <p className="text-[10px] text-slate-500 uppercase font-mono">
            or click to browse local files
          </p>
        </div>
      </div>

      {/* Previews / Attachments Grid */}
      {files.length > 0 && (
        <div className="bg-[#111726]/30 rounded-xl border border-slate-800 p-3">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase font-mono tracking-wider">
              Files Prepared ({files.length})
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              Combined weight: {formatSize(files.reduce((acc, f) => acc + f.size, 0))}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-1">
            {files.map((file) => (
              <div
                key={file.id}
                id={`file-item-${file.id}`}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {file.url ? (
                    <div className="w-8 h-8 rounded-md bg-slate-800/50 flex-shrink-0 overflow-hidden border border-slate-700">
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-md bg-slate-800 flex items-center justify-center border border-slate-700 flex-shrink-0">
                      {getFileIcon(file.type)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-medium text-slate-300 block truncate leading-tight">
                      {file.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono uppercase">
                      {formatSize(file.size)} &bull; {file.type.split("/")?.[1] || "Data"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  id={`remove-file-${file.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFile(file.id);
                  }}
                  className="p-1 rounded-full text-slate-500 hover:text-red-400 hover:bg-slate-800 transition shrink-0 ml-2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
