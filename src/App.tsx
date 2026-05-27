/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Activity, 
  Plus, 
  FileText, 
  BarChart2, 
  Settings as SettingsIcon,
  Sparkles
} from 'lucide-react';
import { WorkspaceEntry, WorkspaceCategory, ActiveTab } from './types';
import { 
  loadEntries, 
  saveEntries, 
  generateId, 
  computeCounts,
  DEFAULT_ENTRIES 
} from './utils';

// Subcomponents
import EntryList from './components/EntryList';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import EditModal from './components/EditModal';

export default function App() {
  const [entries, setEntries] = useState<WorkspaceEntry[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('entries');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<WorkspaceEntry | null>(null);

  // Initialize workspace entries and theme
  useEffect(() => {
    // Load entries
    const loaded = loadEntries();
    setEntries(loaded);

    // Load theme
    const storedTheme = localStorage.getItem('workspace_dark_mode');
    const systemPreferences = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = storedTheme === 'true' || (!storedTheme && systemPreferences);
    
    setIsDarkMode(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Sync entries to local storage on changes
  const updateEntries = (newEntries: WorkspaceEntry[]) => {
    setEntries(newEntries);
    saveEntries(newEntries);
  };

  // Toggle Theme helper
  const handleToggleTheme = (darkMode: boolean) => {
    setIsDarkMode(darkMode);
    localStorage.setItem('workspace_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Create or update single entry
  const handleSaveEntry = (title: string, description: string, category: WorkspaceCategory) => {
    const { characterCount, wordCount } = computeCounts(description);
    const now = new Date().toISOString();

    if (entryToEdit) {
      // Edit mode
      const updated = entries.map((entry) => 
        entry.id === entryToEdit.id 
          ? {
              ...entry,
              title,
              description,
              category,
              characterCount,
              wordCount,
              updatedAt: now
            }
          : entry
      );
      updateEntries(updated);
    } else {
      // Add mode
      const newEntry: WorkspaceEntry = {
        id: generateId(),
        title,
        description,
        category,
        createdAt: now,
        updatedAt: now,
        characterCount,
        wordCount,
        isPinned: false
      };
      updateEntries([newEntry, ...entries]);
    }
    setEntryToEdit(null);
  };

  // Toggle Pin
  const handleTogglePin = (id: string) => {
    const updated = entries.map((entry) => 
      entry.id === id ? { ...entry, isPinned: !entry.isPinned } : entry
    );
    updateEntries(updated);
  };

  // Delete Entry
  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((entry) => entry.id !== id);
    updateEntries(updated);
  };

  // Import entries
  const handleImportEntries = (imported: WorkspaceEntry[]) => {
    // Generate valid structure
    const updated = [...imported, ...entries];
    // Deduplicate ids if they overlap
    const seenIds = new Set<string>();
    const deduplicated = updated.filter(entry => {
      if (seenIds.has(entry.id)) {
        entry.id = generateId(); // give a brand new id if duplicates exist
      }
      seenIds.add(entry.id);
      return true;
    });
    updateEntries(deduplicated);
  };

  // Clear workspace
  const handleClearWorkspace = () => {
    updateEntries([]);
  };

  // Restore workspace defaults
  const handleRestoreWorkspace = () => {
    updateEntries(DEFAULT_ENTRIES);
  };

  // Open modal for editing
  const handleEditClick = (entry: WorkspaceEntry) => {
    setEntryToEdit(entry);
    setIsModalOpen(true);
  };

  // Open modal for new entry
  const handleAddNewClick = () => {
    setEntryToEdit(null);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-brand-surface min-h-screen text-brand-on-surface font-sans transition-colors duration-200 pb-28">
      {/* Top App Bar Header */}
      <header className="bg-brand-surface-container-lowest border-b border-brand-outline-variant/60 sticky top-0 w-full z-45 transition-colors duration-200 shadow-sm">
        <div className="flex items-center justify-between px-4 h-16 w-full max-w-2xl mx-auto">
          <div className="flex items-center gap-2">
            <Menu className="w-5 h-5 text-brand-primary cursor-pointer hover:bg-brand-surface-container/50 p-1.5 box-content rounded-full transition-colors duration-200" />
            <h1 className="font-bold text-lg tracking-tight text-brand-on-surface flex items-center gap-1.5">
              My Workspace
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-brand-primary text-brand-on-primary px-2.5 py-0.5 rounded-full font-sans font-semibold text-xs tracking-wide">
              {entries.length} {entries.length === 1 ? 'Entry' : 'Entries'}
            </span>
            <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] rounded font-mono uppercase tracking-widest hidden sm:inline">Synced</span>
            <Sparkles className="w-4.5 h-4.5 text-brand-primary animate-pulse" />
          </div>
        </div>
      </header>

      {/* Main Container Content */}
      <main className="pt-6 px-4 max-w-2xl mx-auto min-h-screen">
        {activeTab === 'entries' && (
          <EntryList 
            entries={entries}
            onEditEntry={handleEditClick}
            onDeleteEntry={handleDeleteEntry}
            onTogglePinEntry={handleTogglePin}
            onAddNewClick={handleAddNewClick}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView entries={entries} />
        )}

        {activeTab === 'settings' && (
          <SettingsView 
            entries={entries}
            onImportEntries={handleImportEntries}
            onClearWorkspace={handleClearWorkspace}
            onRestoreWorkspace={handleRestoreWorkspace}
            isDarkMode={isDarkMode}
            onToggleTheme={handleToggleTheme}
          />
        )}
      </main>

      {/* FAB - Create New Entry */}
      {activeTab === 'entries' && (
        <button 
          onClick={handleAddNewClick}
          className="fixed bottom-24 right-4 sm:right-[calc(50vw-280px)] w-14 h-14 rounded-full bg-brand-primary text-brand-on-primary flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 duration-200 z-35 focus:outline-none"
          title="Add new entry"
          aria-label="Add entry"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      )}

      {/* Embedded Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-brand-surface-container-lowest border-t border-brand-outline-variant/60 z-40 shadow-xl">
        <div className="flex justify-around items-center h-16 px-4 max-w-2xl mx-auto">
          {/* Entries Tab Link */}
          <button
            onClick={() => setActiveTab('entries')}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
              activeTab === 'entries'
                ? 'text-brand-primary font-bold scale-100'
                : 'text-brand-on-surface-variant/50 hover:text-brand-primary font-medium scale-95'
            }`}
          >
            <FileText className={`w-5 h-5 mb-1 ${activeTab === 'entries' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            <span className="text-[11px] uppercase tracking-wider">Entries</span>
          </button>

          {/* Analytics Tab Link */}
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
              activeTab === 'analytics'
                ? 'text-brand-primary font-bold scale-100'
                : 'text-brand-on-surface-variant/50 hover:text-brand-primary font-medium scale-95'
            }`}
          >
            <BarChart2 className={`w-5 h-5 mb-1 ${activeTab === 'analytics' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            <span className="text-[11px] uppercase tracking-wider">Analytics</span>
          </button>

          {/* Settings Tab Link */}
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center transition-all ${
              activeTab === 'settings'
                ? 'text-brand-primary font-bold scale-100'
                : 'text-brand-on-surface-variant/50 hover:text-brand-primary font-medium scale-95'
            }`}
          >
            <SettingsIcon className={`w-5 h-5 mb-1 ${activeTab === 'settings' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
            <span className="text-[11px] uppercase tracking-wider">Settings</span>
          </button>
        </div>
      </nav>

      {/* Add / Edit Entry form Modal overlay */}
      <EditModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEntryToEdit(null);
        }}
        onSave={handleSaveEntry}
        entryToEdit={entryToEdit}
      />
    </div>
  );
}
