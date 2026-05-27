/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw, 
  Database,
  Moon,
  Sun,
  Laptop,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { WorkspaceEntry } from '../types';
import { DEFAULT_ENTRIES } from '../utils';

interface SettingsViewProps {
  entries: WorkspaceEntry[];
  onImportEntries: (imported: WorkspaceEntry[]) => void;
  onClearWorkspace: () => void;
  onRestoreWorkspace: () => void;
  isDarkMode: boolean;
  onToggleTheme: (darkMode: boolean) => void;
}

export default function SettingsView({
  entries,
  onImportEntries,
  onClearWorkspace,
  onRestoreWorkspace,
  isDarkMode,
  onToggleTheme
}: SettingsViewProps) {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Export entries as JSON
  const handleExport = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(entries, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `my_workspace_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showFeedback('success', 'Workspace exported successfully.');
    } catch (e) {
      showFeedback('error', 'Failed to export workspace backup.');
    }
  };

  // Process imported JSON entries
  const processImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        if (Array.isArray(parsed)) {
          // Validate structure loosely
          const isValid = parsed.every(entry => 
            entry.id && 
            typeof entry.title === 'string' && 
            typeof entry.description === 'string' &&
            typeof entry.characterCount === 'number'
          );

          if (isValid) {
            onImportEntries(parsed);
            showFeedback('success', `Imported ${parsed.length} entries successfully.`);
          } else {
            showFeedback('error', 'Validation failed: JSON properties are invalid.');
          }
        } else {
          showFeedback('error', 'Validation failed: Root JSON must be an array of entries.');
        }
      } catch (e) {
        showFeedback('error', 'Parsing failed: File does not contain valid JSON content.');
      }
    };
    reader.readAsText(file);
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImportFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processImportFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedback && (
        <div className={`p-4 border-l-4 flex items-center gap-2 text-xs font-semibold ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-500 dark:bg-emerald-950/20 dark:text-emerald-400' 
            : 'bg-brand-error/10 text-brand-error border-brand-error'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Visual Semantics & Dark/Light Mode Preference */}
      <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 border border-brand-outline-variant/60 dark:border-zinc-800 p-6 rounded">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-on-surface-variant/70 dark:text-zinc-400 border-b border-brand-outline-variant/30 pb-2 flex items-center gap-1.5 mb-4">
          Visual Aesthetics
        </h3>
        <p className="text-xs text-brand-on-surface-variant dark:text-zinc-400 mb-4 leading-relaxed">
          Switch theme modes dynamically. The application adheres to your custom preference to guarantee legible, eye-strain-safe contrast adjustments.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onToggleTheme(false)}
            className={`py-3 px-4 flex items-center justify-center gap-2 border text-xs font-medium rounded transition-all ${
              !isDarkMode 
                ? 'bg-brand-primary text-brand-on-primary border-brand-primary dark:bg-zinc-100 dark:text-zinc-950 font-semibold' 
                : 'bg-transparent text-brand-on-surface-variant/80 border-brand-outline-variant dark:border-zinc-800 dark:hover:border-zinc-700'
            }`}
          >
            <Sun className="w-4 h-4" /> Light Mode
          </button>
          <button
            onClick={() => onToggleTheme(true)}
            className={`py-3 px-4 flex items-center justify-center gap-2 border text-xs font-medium rounded transition-all ${
              isDarkMode 
                ? 'bg-brand-primary text-brand-on-primary border-brand-primary dark:bg-zinc-100 dark:text-zinc-950 font-semibold' 
                : 'bg-transparent text-brand-on-surface-variant/80 border-brand-outline-variant dark:border-zinc-800 dark:hover:border-zinc-700'
            }`}
          >
            <Moon className="w-4 h-4" /> Dark Mode
          </button>
        </div>
      </div>

      {/* Persistence & Import/Export Hub */}
      <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 border border-brand-outline-variant/60 dark:border-zinc-800 p-6 rounded space-y-6">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-on-surface-variant/70 dark:text-zinc-400 border-b border-brand-outline-variant/30 pb-2 flex items-center gap-1.5">
            <Database className="w-4 h-4" /> Data Portability
          </h3>
          <p className="text-xs text-brand-on-surface-variant dark:text-zinc-400 mt-2 leading-relaxed">
            Download your entries in high-fidelity JSON format, or import folders and backups with responsive drag-and-drop or manual click selection.
          </p>
        </div>

        {/* Import drag and drop container */}
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`border-2 border-dashed p-6 text-center cursor-pointer transition-all rounded ${
            isDragging 
              ? 'border-brand-primary bg-brand-surface-container/40 dark:border-zinc-400 dark:bg-zinc-800' 
              : 'border-brand-outline-variant dark:border-zinc-800 hover:border-brand-primary dark:hover:border-zinc-500'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
          <Upload className="w-10 h-10 mx-auto stroke-[1.25] text-brand-on-surface-variant/50 dark:text-zinc-500 mb-2" />
          <p className="text-xs font-semibold text-brand-on-surface dark:text-zinc-200">
            Drag & Drop JSON file here, or click to upload
          </p>
          <p className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-1">
            Accepts workspace configuration backups (.json only)
          </p>
        </div>

        {/* Backup download action */}
        <div className="flex justify-between items-center pt-2">
          <span className="text-xs font-medium text-brand-on-surface dark:text-zinc-300">
            Download Backup File
          </span>
          <button
            onClick={handleExport}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-on-surface border border-brand-outline-variant/70 dark:text-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700 hover:border-brand-primary active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all rounded"
          >
            <Download className="w-3.5 h-3.5" /> Export DB
          </button>
        </div>
      </div>

      {/* Dangerous Operations */}
      <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 border border-brand-outline-variant/60 dark:border-zinc-800 p-6 rounded space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-error border-b border-brand-error/20 pb-2">
          Dangerous Zone
        </h3>
        <p className="text-xs text-brand-on-surface-variant dark:text-zinc-400 leading-relaxed">
          These operations rewrite or delete the browser cache data permanently and cannot be fully undone. Please proceed with caution.
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          <div>
            <div className="text-xs font-semibold text-brand-on-surface dark:text-zinc-200">Restore Demo Seed Data</div>
            <div className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-0.5">Loads sample quarterly logs and tokens for evaluation.</div>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Restore default seed dataset? This overrides existing entries.')) {
                onRestoreWorkspace();
                showFeedback('success', 'Restored default workspace dataset.');
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-brand-outline-variant text-[11px] font-bold text-brand-on-surface dark:text-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700 hover:border-brand-primary rounded transition-colors uppercase tracking-wider"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reload Demo
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-brand-outline-variant/20 dark:border-zinc-800">
          <div>
            <div className="text-xs font-semibold text-brand-error">Clear Active Cache</div>
            <div className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-0.5">Irreversibly deletes all stored entries from localStorage.</div>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Wipe database? All your entries will be lost forever.')) {
                onClearWorkspace();
                showFeedback('success', 'All local entries cleared.');
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-error/10 hover:bg-brand-error text-brand-error hover:text-white rounded transition-colors text-[11px] font-bold uppercase tracking-wider"
          >
            <Trash2 className="w-3.5 h-3.5" /> Wipe System
          </button>
        </div>
      </div>
    </div>
  );
}
