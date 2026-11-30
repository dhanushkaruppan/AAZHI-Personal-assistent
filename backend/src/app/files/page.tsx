'use client';

import React, { useState } from 'react';
import { 
  FolderKanban, 
  UploadCloud, 
  FileText, 
  Trash2, 
  CheckCircle2, 
  HardDrive,
  Sparkles
} from 'lucide-react';
import { formatBytes } from '@/lib/utils';

interface FileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  date: string;
  summary: string;
}

export default function FilesPage() {
  const [files, setFiles] = useState<FileRecord[]>([
    {
      id: 'f-1',
      name: 'Stark_Industries_Strategic_Roadmap.pdf',
      size: 1420000,
      type: 'PDF Document',
      date: '2 days ago',
      summary: 'Project objectives covering clean fusion energy, autonomous security, and satellite communications.',
    },
    {
      id: 'f-2',
      name: 'Executive_VIP_Contacts.csv',
      size: 45000,
      type: 'CSV Spreadsheet',
      date: '5 days ago',
      summary: 'Priority tier contacts, encrypted communication lines, and emergency contact escalations.',
    },
  ]);

  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setIsUploading(true);
    setTimeout(() => {
      const newFile: FileRecord = {
        id: `f-${Date.now()}`,
        name: uploadedFile.name,
        size: uploadedFile.size,
        type: uploadedFile.type || 'Document',
        date: 'Just now',
        summary: `Extracted and vectorized ${uploadedFile.name}. Added to AAZHI neural context memory.`,
      };
      setFiles((prev) => [newFile, ...prev]);
      setIsUploading(false);
    }, 1200);
  };

  const deleteFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2 mb-1">
          <FolderKanban className="w-7 h-7 text-cyan-400" />
          Knowledge & Context Files
        </h1>
        <p className="text-sm text-slate-400">
          Upload documents, spreadsheets, and notes. AAZHI indexes their contents so you can query or reference them naturally during voice calls.
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div className="relative p-8 rounded-3xl bg-slate-900/40 border-2 border-dashed border-slate-700 hover:border-cyan-400 transition-all text-center flex flex-col items-center justify-center cursor-pointer group">
        <input
          type="file"
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
          {isUploading ? (
            <span className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <UploadCloud className="w-7 h-7" />
          )}
        </div>
        <p className="font-semibold text-white text-base">
          {isUploading ? 'Ingesting and vectorizing file...' : 'Drop files here or click to browse'}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Supports PDF, CSV, TXT, DOCX, JSON (Max 50MB)
        </p>
      </div>

      {/* Files List */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono uppercase tracking-wider text-slate-400">
          Indexed Documents ({files.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="p-5 rounded-2xl bg-slate-900/50 border border-jarvis-border flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white break-all">{file.name}</h3>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {formatBytes(file.size)} • {file.type} • {file.date}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => deleteFile(file.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-all"
                  title="Remove from knowledge memory"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300">
                <span className="text-[10px] text-cyan-400 font-mono font-semibold block mb-0.5">
                  AI CONTEXT EXTRACT:
                </span>
                {file.summary}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
