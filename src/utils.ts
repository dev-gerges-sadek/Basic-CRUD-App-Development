/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorkspaceEntry, WorkspaceCategory, WorkspaceStats } from './types';

export const DEFAULT_ENTRIES: WorkspaceEntry[] = [
  {
    id: 'entry-1',
    title: 'Q3 Performance Review',
    description: 'Analytical breakdown of current quarterly achievements and operational gaps identified in regional branches.',
    category: 'Operations',
    createdAt: '2026-05-25T10:00:00Z',
    updatedAt: '2026-05-25T10:00:00Z',
    characterCount: 114,
    wordCount: 15,
    isPinned: true,
  },
  {
    id: 'entry-2',
    title: 'User Feedback Log',
    description: 'Compiled notes from initial beta testers regarding the minimalist navigation flow and interaction patterns.',
    category: 'Feedback',
    createdAt: '2026-05-26T14:30:00Z',
    updatedAt: '2026-05-26T14:30:00Z',
    characterCount: 115,
    wordCount: 15,
    isPinned: false,
  },
  {
    id: 'entry-3',
    title: 'Design Tokens v2.0',
    description: 'Migration plan for moving the color system from arbitrary hex codes to a semantically weighted token structure.',
    category: 'Design',
    createdAt: '2026-05-27T09:15:00Z',
    updatedAt: '2026-05-27T09:15:00Z',
    characterCount: 122,
    wordCount: 18,
    isPinned: false,
  }
];

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function computeCounts(text: string): { characterCount: number; wordCount: number } {
  const characterCount = text.length;
  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  return { characterCount, wordCount };
}

export function loadEntries(): WorkspaceEntry[] {
  const data = localStorage.getItem('my_workspace_entries');
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Error parsing stored entries:', e);
    }
  }
  // Initialize with seed data
  localStorage.setItem('my_workspace_entries', JSON.stringify(DEFAULT_ENTRIES));
  return DEFAULT_ENTRIES;
}

export function saveEntries(entries: WorkspaceEntry[]): void {
  localStorage.setItem('my_workspace_entries', JSON.stringify(entries));
}

export function computeStats(entries: WorkspaceEntry[]): WorkspaceStats {
  const categoryDistribution: Record<WorkspaceCategory, number> = {
    Operations: 0,
    Design: 0,
    Feedback: 0,
    Strategy: 0,
    General: 0,
  };

  let wordCountSum = 0;
  const dateCounts: Record<string, number> = {};

  entries.forEach((entry) => {
    categoryDistribution[entry.category] = (categoryDistribution[entry.category] || 0) + 1;
    wordCountSum += entry.wordCount;

    // Dates for over time tracking - format as YYYY-MM-DD
    const dateStr = entry.createdAt.substring(0, 10);
    dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
  });

  // Convert dates over time into sorted array
  const entriesOverTime = Object.keys(dateCounts)
    .sort()
    .map((date) => ({
      date,
      count: dateCounts[date],
    }));

  return {
    totalCount: entries.length,
    wordCountSum,
    averageWordCount: entries.length > 0 ? Math.round(wordCountSum / entries.length) : 0,
    categoryDistribution,
    entriesOverTime,
  };
}
