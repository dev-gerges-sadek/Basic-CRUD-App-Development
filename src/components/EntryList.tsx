/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Trash2, 
  Edit, 
  Pin, 
  ArrowUpDown, 
  Calendar, 
  Tag, 
  Plus,
  FileText,
  PinOff
} from 'lucide-react';
import { WorkspaceEntry, WorkspaceCategory } from '../types';

interface EntryListProps {
  entries: WorkspaceEntry[];
  onEditEntry: (entry: WorkspaceEntry) => void;
  onDeleteEntry: (id: string) => void;
  onTogglePinEntry: (id: string) => void;
  onAddNewClick: () => void;
}

type SortOption = 'newest' | 'oldest' | 'alphabetical' | 'length';

export default function EntryList({ 
  entries, 
  onEditEntry, 
  onDeleteEntry, 
  onTogglePinEntry, 
  onAddNewClick 
}: EntryListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<WorkspaceCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredAndSortedEntries = useMemo(() => {
    let result = [...entries];

    // Filter by Search Query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        entry => 
          entry.title.toLowerCase().includes(query) || 
          entry.description.toLowerCase().includes(query) ||
          entry.category.toLowerCase().includes(query)
      );
    }

    // Filter by Category
    if (selectedCategory !== 'All') {
      result = result.filter(entry => entry.category === selectedCategory);
    }

    // Sort entries: Pins always float to the top first, then sorted according to choice
    result.sort((a, b) => {
      // 1. Pinned comparison
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      // 2. Sort by User Preference
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'length':
          return b.characterCount - a.characterCount;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [entries, searchQuery, selectedCategory, sortBy]);

  // Nice human-friendly date format
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Strip */}
      <div className="bg-brand-surface-container/20 dark:bg-zinc-900/40 p-4 border border-brand-outline-variant/60 dark:border-zinc-800 space-y-4 rounded">
        {/* Search Input Row */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-brand-on-surface-variant/60 dark:text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries by keyword, tags, titles..."
            className="w-full pl-10 pr-4 py-2.5 bg-brand-surface-container-lowest dark:bg-zinc-950 border border-brand-outline-variant/70 dark:border-zinc-800 focus:border-brand-primary dark:focus:border-zinc-200 focus:ring-1 focus:ring-brand-primary/20 dark:focus:ring-zinc-100/10 text-sm placeholder-brand-on-surface-variant/50 text-brand-on-surface dark:text-zinc-200 outline-none transition-all rounded"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-brand-on-surface-variant/80 hover:text-brand-primary dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Badges & Sort Trigger */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
          {/* Categories Tab Pill */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-xs font-semibold text-brand-on-surface-variant/60 dark:text-zinc-500 mr-1 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Filters:
            </span>
            {(['All', 'Operations', 'Design', 'Feedback', 'Strategy', 'General'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs transition-colors rounded ${
                  selectedCategory === cat
                    ? 'bg-brand-primary text-brand-on-primary dark:bg-zinc-150 dark:bg-zinc-100 dark:text-zinc-950 font-medium'
                    : 'bg-brand-surface-container-low hover:bg-brand-surface-container dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 text-brand-on-surface-variant'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-brand-on-surface-variant/60 dark:text-zinc-500 flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-brand-surface-container-lowest dark:bg-zinc-950 border border-brand-outline-variant/70 dark:border-zinc-800 focus:border-brand-primary px-2.5 py-1 text-xs text-brand-on-surface-variant dark:text-zinc-400 font-medium cursor-pointer outline-none rounded"
            >
              <option value="newest">Newest Date</option>
              <option value="oldest">Oldest Date</option>
              <option value="alphabetical">Title (A-Z)</option>
              <option value="length">Length (Longest)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Entry Cards List Container with Motion */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredAndSortedEntries.length > 0 ? (
            filteredAndSortedEntries.map((entry) => (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                className={`bg-brand-surface-container-lowest dark:bg-zinc-900 border border-brand-outline-variant/60 dark:border-zinc-800 py-4 px-5 relative transition-all group ${
                  entry.isPinned ? 'border-l-4 border-l-brand-primary dark:border-l-zinc-300' : ''
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 space-y-1.5">
                    {/* Category Label and Pin Status */}
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-brand-surface-container text-brand-on-surface-variant dark:bg-zinc-800 dark:text-zinc-400 rounded">
                        {entry.category}
                      </span>
                      {entry.isPinned && (
                        <span className="flex items-center text-[10px] font-semibold text-brand-primary/80 dark:text-zinc-400 gap-0.5">
                          <Pin className="w-2.5 h-2.5 fill-current" /> Pinned
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-brand-on-surface-variant/50 dark:text-zinc-500">
                        {entry.wordCount} words
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-sans font-semibold text-base sm:text-lg text-brand-on-surface dark:text-zinc-100 leading-tight">
                      {entry.title}
                    </h3>

                    {/* Description Paragraph */}
                    <p className="font-sans text-sm text-brand-on-surface-variant dark:text-zinc-400 leading-relaxed font-normal whitespace-pre-wrap">
                      {entry.description}
                    </p>

                    {/* Timestamps */}
                    <div className="pt-2 flex items-center gap-1.5 text-[11px] font-mono text-brand-on-surface-variant/55 dark:text-zinc-500">
                      <Calendar className="w-3 w-3 inline" />
                      <span>{formatDate(entry.createdAt)}</span>
                      {entry.updatedAt !== entry.createdAt && (
                        <span className="italic">(edited)</span>
                      )}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex sm:flex-col gap-1 sm:gap-2 self-start justify-end">
                    <button
                      onClick={() => onTogglePinEntry(entry.id)}
                      className={`p-1.5 rounded transition-colors ${
                        entry.isPinned 
                          ? 'text-brand-primary hover:bg-brand-surface-container dark:text-zinc-300 dark:hover:bg-zinc-800' 
                          : 'text-brand-on-surface-variant/40 hover:text-brand-primary hover:bg-brand-surface-container dark:hover:bg-zinc-800 dark:hover:text-zinc-300'
                      }`}
                      title={entry.isPinned ? "Unpin entry" : "Pin entry to top"}
                    >
                      {entry.isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onEditEntry(entry)}
                      className="p-1.5 rounded text-brand-on-surface-variant/60 hover:text-brand-primary hover:bg-brand-surface-container dark:text-zinc-450 dark:hover:bg-zinc-800 dark:hover:text-zinc-350 transition-colors"
                      title="Edit this entry"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteEntry(entry.id)}
                      className="p-1.5 rounded text-brand-on-surface-variant/40 hover:text-brand-error hover:bg-brand-error/10 dark:hover:bg-red-950/40 transition-colors"
                      title="Delete this entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            /* Elegant Empty State */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-brand-outline-variant/60 dark:border-zinc-800 rounded min-h-[300px]"
              id="empty-state"
            >
              <div className="mb-4 text-brand-on-surface-variant/40 dark:text-zinc-600">
                <FileText className="w-14 h-14 stroke-[1.25]" />
              </div>
              <h4 className="font-semibold text-lg text-brand-on-surface dark:text-zinc-300 mb-1">
                {searchQuery || selectedCategory !== 'All' ? 'No matching entries found' : 'Workspace is vacant'}
              </h4>
              <p className="text-sm text-brand-on-surface-variant/75 dark:text-zinc-500 max-w-sm mb-6">
                {searchQuery || selectedCategory !== 'All' 
                  ? 'Try relaxing your search terms or expanding your filter selection.' 
                  : 'Get started on your productive workflow by creating your very first entries.'}
              </p>
              <button
                onClick={onAddNewClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-brand-on-primary dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-xs uppercase tracking-wider rounded shadow transition-colors"
              >
                <Plus className="w-4 h-4" /> Add entry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
