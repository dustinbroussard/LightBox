import React, { useMemo, useRef, useState } from 'react';
import { ImagePlus, Search, Trash2 } from 'lucide-react';
import { REFERENCE_CATEGORIES, REFERENCE_PURPOSES } from '../../data/catalogs';
import { SectionHeader } from '../../components/forms/StudioControls';
import { readImageFileAsDataUrl } from '../../services/import/importUtils';
import type {
  ReferenceAsset,
  ReferenceCategory,
  ReferencePurpose,
} from '../../types/lightbox';

interface ReferenceLibraryViewProps {
  references: ReferenceAsset[];
  onSaveReference: (asset: ReferenceAsset) => void;
  onDeleteReference: (id: string) => void;
  onAttachToCurrentProject: (
    referenceId: string,
    purpose: ReferencePurpose
  ) => void;
}

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  references,
  onSaveReference,
  onDeleteReference,
  onAttachToCurrentProject,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ReferenceCategory>('all');
  const [uploadCategory, setUploadCategory] = useState<ReferenceCategory>('characters');
  const [attachPurposeMap, setAttachPurposeMap] = useState<
    Record<string, ReferencePurpose>
  >({});
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return references.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [references, search, categoryFilter]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStatusMessage('Processing local image files...');
    let count = 0;
    for (const file of Array.from(files)) {
      try {
        const dataUrl = await readImageFileAsDataUrl(file);
        const now = Date.now();
        const asset: ReferenceAsset = {
          id: `ref-${now}-${Math.random().toString(36).slice(2, 7)}`,
          title: file.name.replace(/\.[^.]+$/, ''),
          description: '',
          tags: [],
          projectId: null,
          category: uploadCategory,
          notes: '',
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          dataUrl,
          createdAt: now,
        };
        onSaveReference(asset);
        count++;
      } catch {
        // Skip unreadable file
      }
    }
    setStatusMessage(
      count > 0
        ? `Stored ${count} local reference image${count > 1 ? 's' : ''} in IndexedDB.`
        : 'Could not read selected file.'
    );
    setTimeout(() => setStatusMessage(''), 2500);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reference Library"
        description="Import images from your device into private local storage and assign exact roles (identity, clothing, pose, lighting, color) inside projects."
        rightSlot={
          <div className="flex items-center gap-2">
            <select
              aria-label="Category for uploaded references"
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as ReferenceCategory)
              }
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
            >
              {REFERENCE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] whitespace-nowrap"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Add Images</span>
            </button>
          </div>
        }
      />

      {statusMessage && (
        <div className="rounded-md border border-[var(--studio-accent)]/40 bg-[var(--studio-accent)]/10 px-3 py-2 text-xs text-[var(--studio-text)]">
          {statusMessage}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--studio-muted)]" />
          <input
            type="text"
            aria-label="Search references"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, descriptions, tags..."
            className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] pl-9 pr-3 py-2 text-sm text-[var(--studio-text)]"
          />
        </div>
        <select
          aria-label="Filter by reference category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as 'all' | ReferenceCategory)
          }
          className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2 text-xs text-[var(--studio-text)]"
        >
          <option value="all">All Categories ({references.length})</option>
          {REFERENCE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)] p-8 text-center">
          <ImagePlus className="mx-auto h-7 w-7 text-[var(--studio-muted)]" />
          <p className="mt-2 text-sm font-medium text-[var(--studio-text)]">
            No reference images stored yet
          </p>
          <p className="mt-1 text-xs text-[var(--studio-muted)]">
            All uploaded images stay locally inside your browser&apos;s IndexedDB and are never sent to any server.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const chosenPurpose = attachPurposeMap[asset.id] ?? 'identity';
            return (
              <div
                key={asset.id}
                className="flex flex-col rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] overflow-hidden"
              >
                <div className="aspect-[4/3] w-full bg-[var(--studio-surface-2)] overflow-hidden">
                  <img
                    src={asset.dataUrl}
                    alt={asset.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col">
                  <input
                    type="text"
                    aria-label={`Title for ${asset.fileName}`}
                    value={asset.title}
                    onChange={(e) =>
                      onSaveReference({ ...asset, title: e.target.value })
                    }
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-[var(--studio-text)] focus:border-[var(--studio-border)] focus:bg-[var(--studio-surface-2)] focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--studio-muted)]">
                    <select
                      aria-label={`Category for ${asset.title}`}
                      value={asset.category}
                      onChange={(e) =>
                        onSaveReference({
                          ...asset,
                          category: e.target.value as ReferenceCategory,
                        })
                      }
                      className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2 py-1 text-xs text-[var(--studio-text)]"
                    >
                      {REFERENCE_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteReference(asset.id)}
                      aria-label={`Delete ${asset.title}`}
                      className="p-1 text-[var(--studio-muted)] hover:text-[var(--studio-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center gap-1.5 border-t border-[var(--studio-border)] pt-2.5">
                    <select
                      aria-label={`Role for ${asset.title}`}
                      value={chosenPurpose}
                      onChange={(e) =>
                        setAttachPurposeMap((prev) => ({
                          ...prev,
                          [asset.id]: e.target.value as ReferencePurpose,
                        }))
                      }
                      className="min-w-0 flex-1 rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2 py-1 text-xs text-[var(--studio-text)]"
                    >
                      {REFERENCE_PURPOSES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onAttachToCurrentProject(asset.id, chosenPurpose)
                      }
                      className="rounded bg-[var(--studio-accent)] px-2.5 py-1 text-xs font-semibold text-[var(--studio-accent-contrast)] shrink-0"
                    >
                      Attach
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
