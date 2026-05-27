/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WorkspaceCategory = 'Operations' | 'Design' | 'Feedback' | 'Strategy' | 'General';

export interface WorkspaceEntry {
  id: string;
  title: string;
  description: string;
  category: WorkspaceCategory;
  createdAt: string;
  updatedAt: string;
  characterCount: number;
  wordCount: number;
  isPinned: boolean;
}

export interface WorkspaceStats {
  totalCount: number;
  wordCountSum: number;
  averageWordCount: number;
  categoryDistribution: Record<WorkspaceCategory, number>;
  entriesOverTime: { date: string; count: number }[];
}

export type ActiveTab = 'entries' | 'analytics' | 'settings';
