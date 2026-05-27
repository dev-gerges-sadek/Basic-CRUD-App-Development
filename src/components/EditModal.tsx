/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, RotateCcw } from 'lucide-react';
import { WorkspaceEntry, WorkspaceCategory } from '../types';

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, description: string, category: WorkspaceCategory) => void;
  entryToEdit?: WorkspaceEntry | null;
}

const CATEGORIES: WorkspaceCategory[] = ['Operations', 'Design', 'Feedback', 'Strategy', 'General'];

export default function EditModal({ isOpen, onClose, onSave, entryToEdit }: EditModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<WorkspaceCategory>('General');
  const [error, setError] = useState('');

  // Sync state when entryToEdit updates
  useEffect(() => {
    if (entryToEdit) {
      setTitle(entryToEdit.title);
      setDescription(entryToEdit.description);
      setCategory(entryToEdit.category);
    } else {
      setTitle('');
      setDescription('');
      setCategory('General');
    }
    setError('');
  }, [entryToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!description.trim()) {
      setError('Description is required.');
      return;
    }
    onSave(title.trim(), description.trim(), category);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            id="modal-backdrop"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="relative w-full max-w-md bg-brand-surface-container-lowest dark:bg-zinc-900 border border-brand-outline-variant dark:border-zinc-800 p-6 md:p-8 rounded shadow-2xl overflow-hidden"
            id="modal-container"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-brand-outline-variant/30 dark:border-zinc-800">
              <h2 className="text-xl font-bold tracking-tight text-brand-on-surface dark:text-zinc-100 font-sans">
                {entryToEdit ? 'Modify Entry' : 'New Entry'}
              </h2>
              <button
                onClick={onClose}
                className="p-1 rounded-full text-brand-on-surface-variant hover:text-brand-primary hover:bg-brand-surface-container dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-brand-error/10 border-l-4 border-brand-error text-brand-error text-xs font-medium">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-on-surface-variant/80 dark:text-zinc-400 mb-2">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium border rounded transition-all duration-150 ${
                        category === cat
                          ? 'bg-brand-primary text-brand-on-primary border-brand-primary dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-semibold'
                          : 'bg-transparent text-brand-on-surface-variant/90 border-brand-outline-variant dark:border-zinc-800 dark:text-zinc-400 hover:border-brand-primary dark:hover:border-zinc-500'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-on-surface-variant/80 dark:text-zinc-400 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Design Tokens Migration"
                  className="w-full bg-transparent border-0 border-b border-brand-outline-variant dark:border-zinc-800 focus:border-brand-primary dark:focus:border-zinc-200 focus:ring-0 px-0 py-2 transition-colors duration-200 text-base font-medium text-brand-on-surface dark:text-zinc-100 outline-none"
                  autoFocus
                />
              </div>

              {/* Description textarea */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-brand-on-surface-variant/80 dark:text-zinc-400 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Describe your entry in detail..."
                  className="w-full bg-transparent border border-brand-outline-variant/60 dark:border-zinc-800 focus:border-brand-primary dark:focus:border-zinc-200 focus:ring-0 p-3 rounded text-sm text-brand-on-surface dark:text-zinc-100 outline-none resize-none h-32 leading-relaxed"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-brand-outline-variant/30 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-brand-on-surface-variant hover:text-brand-primary dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-2 bg-brand-primary hover:bg-brand-primary/90 text-brand-on-primary dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 font-semibold text-xs uppercase tracking-wider shadow transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
