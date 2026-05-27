/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  BarChart2, 
  FileText, 
  Hash, 
  BookOpen, 
  TrendingUp, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { WorkspaceEntry } from '../types';
import { computeStats } from '../utils';

interface AnalyticsViewProps {
  entries: WorkspaceEntry[];
}

export default function AnalyticsView({ entries }: AnalyticsViewProps) {
  const stats = useMemo(() => computeStats(entries), [entries]);

  // Find longest and shortest entries
  const textLimits = useMemo(() => {
    if (entries.length === 0) return { longest: null, shortest: null };
    let longest = entries[0];
    let shortest = entries[0];

    entries.forEach(e => {
      if (e.characterCount > longest.characterCount) longest = e;
      if (e.characterCount < shortest.characterCount) shortest = e;
    });

    return { longest, shortest };
  }, [entries]);

  // Calculated percentage of each category to render custom bar graph nicely
  const categoryPercentages = useMemo(() => {
    const total = entries.length;
    if (total === 0) return [];
    
    return (Object.keys(stats.categoryDistribution) as import('../types').WorkspaceCategory[])
      .map((category) => {
        const count = stats.categoryDistribution[category] || 0;
        return {
          category,
          count,
          percent: Math.round((count / total) * 100),
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [entries.length, stats.categoryDistribution]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-brand-outline-variant/60 dark:border-zinc-800 rounded">
        <BarChart2 className="w-12 h-12 text-brand-on-surface-variant/40 dark:text-zinc-650 mb-3" />
        <h4 className="font-semibold text-lg text-brand-on-surface dark:text-zinc-300">No analytical data</h4>
        <p className="text-sm text-brand-on-surface-variant/60 dark:text-zinc-550 max-w-xs mt-1">
          Create some workspace entries first to generate and view analytics reports.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dynamic Key metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric Card 1 */}
        <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 p-5 border border-brand-outline-variant/60 dark:border-zinc-800 rounded">
          <div className="flex items-center justify-between text-brand-on-surface-variant/60 dark:text-zinc-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Entries</span>
            <FileText className="w-4 h-4" />
          </div>
          <div className="text-3xl font-bold tracking-tight text-brand-on-primary-fixed dark:text-zinc-100 font-mono">
            {stats.totalCount}
          </div>
          <p className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-2">
            Workspace document files
          </p>
        </div>

        {/* Metric Card 2 */}
        <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 p-5 border border-brand-outline-variant/60 dark:border-zinc-800 rounded">
          <div className="flex items-center justify-between text-brand-on-surface-variant/60 dark:text-zinc-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Accumulated Words</span>
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="text-3xl font-bold tracking-tight text-brand-on-primary-fixed dark:text-zinc-100 font-mono">
            {stats.wordCountSum}
          </div>
          <p className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-2">
            Total active wording volume
          </p>
        </div>

        {/* Metric Card 3 */}
        <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 p-5 border border-brand-outline-variant/60 dark:border-zinc-800 rounded">
          <div className="flex items-center justify-between text-brand-on-surface-variant/60 dark:text-zinc-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg. Size</span>
            <Hash className="w-4 h-4" />
          </div>
          <div className="text-3xl font-bold tracking-tight text-brand-on-primary-fixed dark:text-zinc-100 font-mono">
            {stats.averageWordCount} <span className="text-sm font-sans font-normal text-brand-on-surface-variant/60">words</span>
          </div>
          <p className="text-[10px] text-brand-on-surface-variant/60 dark:text-zinc-500 mt-2">
            Statistical average weight per document
          </p>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Breakdown list (Horizontal custom bars) */}
        <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 p-6 border border-brand-outline-variant/60 dark:border-zinc-800 rounded space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-on-surface-variant/70 dark:text-zinc-450 border-b border-brand-outline-variant/30 pb-2 flex items-center gap-1.5">
            <BarChart2 className="w-4 h-4" /> Category Distribution
          </h3>
          <div className="space-y-4">
            {categoryPercentages.map(({ category, count, percent }) => (
              <div key={category} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-brand-on-surface dark:text-zinc-200">{category}</span>
                  <span className="text-brand-on-surface-variant/80 dark:text-zinc-400 font-mono">
                    {count} {count === 1 ? 'entry' : 'entries'} ({percent}%)
                  </span>
                </div>
                {/* Visual Bar outline progress bar */}
                <div className="h-2 bg-brand-surface-container-low dark:bg-zinc-950 border border-brand-outline-variant/30 dark:border-zinc-800 overflow-hidden rounded-sm">
                  <div 
                    className="h-full bg-brand-primary dark:bg-zinc-300 transition-all duration-500" 
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Insights & Extractor logs */}
        <div className="bg-brand-surface-container-lowest dark:bg-zinc-900 p-6 border border-brand-outline-variant/60 dark:border-zinc-800 rounded flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-brand-on-surface-variant/70 dark:text-zinc-450 border-b border-brand-outline-variant/30 pb-2 flex items-center gap-1.5 mb-4">
              <Sparkles className="w-4 h-4 text-amber-550 dark:text-zinc-400" /> Qualitative Insights
            </h3>

            <div className="space-y-4 text-xs">
              {/* Longest Entry */}
              {textLimits.longest && (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-brand-surface-container dark:bg-zinc-800 border border-brand-outline-variant/20 rounded">
                    <TrendingUp className="w-4 h-4 text-brand-primary dark:text-zinc-300" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-on-surface dark:text-zinc-300">Longest Text Composition</div>
                    <div className="text-brand-on-surface-variant/80 dark:text-zinc-400 font-medium truncate max-w-[240px]">
                      "{textLimits.longest.title}"
                    </div>
                    <div className="text-[10px] font-mono text-brand-on-surface-variant/50 dark:text-zinc-500">
                      {textLimits.longest.characterCount} chars | {textLimits.longest.wordCount} words
                    </div>
                  </div>
                </div>
              )}

              {/* Shortest Entry */}
              {textLimits.shortest && (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-brand-surface-container dark:bg-zinc-800 border border-brand-outline-variant/20 rounded">
                    <ChevronRight className="w-4 h-4 text-brand-primary dark:text-zinc-300" />
                  </div>
                  <div>
                    <div className="font-semibold text-brand-on-surface dark:text-zinc-300">Briefest Entry Log</div>
                    <div className="text-brand-on-surface-variant/80 dark:text-zinc-400 font-medium truncate max-w-[240px]">
                      "{textLimits.shortest.title}"
                    </div>
                    <div className="text-[10px] font-mono text-brand-on-surface-variant/50 dark:text-zinc-500">
                      {textLimits.shortest.characterCount} chars | {textLimits.shortest.wordCount} words
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-3 bg-brand-surface-container/30 dark:bg-zinc-950/30 border border-brand-outline-variant/30 dark:border-zinc-800 rounded">
            <span className="text-[10px] font-bold text-brand-on-surface-variant/60 dark:text-zinc-500 uppercase tracking-wider block mb-1">
              Smart Summarizer Hint
            </span>
            <p className="text-xs text-brand-on-surface-variant dark:text-zinc-400 leading-relaxed">
              Maintain structured logging to track Q3 operational targets and design workflows. Use unique tags correctly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
