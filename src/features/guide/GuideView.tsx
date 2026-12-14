import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { GUIDE_ENTRIES } from '../../data/reference-guide/guideEntries';
import { SectionHeader } from '../../components/forms/StudioControls';
import type { GuideEntry } from '../../types/lightbox';

interface GuideViewProps {
  highlightedGuideId?: string | null;
}

const CATEGORIES: ('All' | GuideEntry['category'])[] = [
  'All',
  'Camera & Optics',
  'Lighting',
  'Composition & Framing',
  'Color & Film',
  'Cover Art & Design',
];

export const GuideView: React.FC<GuideViewProps> = ({ highlightedGuideId }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | GuideEntry['category']>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GUIDE_ENTRIES.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.plainExplanation.toLowerCase().includes(q) ||
        entry.visualEffect.toLowerCase().includes(q) ||
        entry.whenToUse.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Photography & Cinematography Guide"
        description="Offline encyclopedia explaining optics, lighting craft, spatial blocking, film aesthetics, and cover design in plain language."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--studio-muted)]" />
          <input
            type="text"
            aria-label="Search photography guide"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search terms (e.g. focal length, Rembrandt, halation)..."
            className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] pl-9 pr-3 py-2 text-sm text-[var(--studio-text)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                category === cat
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-muted)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-[var(--studio-muted)]">
        Showing {filtered.length} of {GUIDE_ENTRIES.length} studio concepts
      </div>

      <div className="space-y-3">
        {filtered.map((entry) => {
          const isHighlighted = entry.id === highlightedGuideId;
          return (
            <article
              key={entry.id}
              id={`guide-${entry.id}`}
              className={`rounded-lg border bg-[var(--studio-surface)] p-4 space-y-2.5 ${
                isHighlighted
                  ? 'border-[var(--studio-accent)]'
                  : 'border-[var(--studio-border)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--studio-accent)]">
                    {entry.category}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--studio-text)]">
                    {entry.term}
                  </h3>
                </div>
                <BookOpen className="h-4 w-4 shrink-0 text-[var(--studio-muted)]" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold text-[var(--studio-text)]">
                    What it is:{' '}
                  </span>
                  <span className="text-[var(--studio-muted)]">
                    {entry.plainExplanation}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[var(--studio-text)]">
                    Visual effect:{' '}
                  </span>
                  <span className="text-[var(--studio-muted)]">
                    {entry.visualEffect}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[var(--studio-text)]">
                    When to use:{' '}
                  </span>
                  <span className="text-[var(--studio-muted)]">
                    {entry.whenToUse}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-[var(--studio-text)]">
                    In the prompt:{' '}
                  </span>
                  <span className="text-[var(--studio-muted)]">
                    {entry.promptAppearance}
                  </span>
                </div>
              </div>

              <div className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-xs">
                <span className="font-semibold text-[var(--studio-muted)]">
                  Example fragment:{' '}
                </span>
                <span className="font-mono-studio text-[var(--studio-accent)]">
                  &ldquo;{entry.exampleFragment}&rdquo;
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
