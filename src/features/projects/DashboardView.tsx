import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Camera,
  Check,
  Copy,
  Disc3,
  Film,
  FolderOpen,
  Lightbulb,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { createDefaultConceptBrief } from '../../data/defaults';
import { ToggleControl } from '../../components/forms/StudioControls';
import type {
  ConceptApproach,
  ConceptBrief,
  Project,
  WorkspaceType,
} from '../../types/lightbox';

interface DashboardViewProps {
  projects: Project[];
  activeProjectId: string | null;
  onOpenProject: (id: string) => void;
  onCreateProject: (
    name: string,
    workspace: WorkspaceType,
    tags: string[],
    concept?: Partial<ConceptBrief>
  ) => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportFile: (file: File) => void;
}

const WORKSPACE_META: {
  id: WorkspaceType;
  label: string;
  tagline: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'portrait',
    label: 'Portrait Studio',
    tagline: 'Character likeness, wardrobe, pose, lighting & image editing',
    icon: Camera,
  },
  {
    id: 'cinematic',
    label: 'Cinematic Scene Studio',
    tagline: 'Narrative action, FG/MG/BG spatial blocking, locations & film craft',
    icon: Film,
  },
  {
    id: 'cover-art',
    label: 'Cover Art Studio',
    tagline: 'Single/EP/album covers, visual metaphors, hierarchy & typography',
    icon: Disc3,
  },
];

const APPROACH_TYPES: {
  value: ConceptApproach['approachType'];
  label: string;
}[] = [
  { value: 'literal', label: 'Literal' },
  { value: 'symbolic', label: 'Symbolic' },
  { value: 'character-driven', label: 'Character-driven' },
  { value: 'narrative', label: 'Narrative' },
  { value: 'abstract', label: 'Abstract' },
  { value: 'surreal', label: 'Surreal' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  activeProjectId,
  onOpenProject,
  onCreateProject,
  onRenameProject,
  onDuplicateProject,
  onToggleArchive,
  onDeleteProject,
  onImportFile,
}) => {
  const [search, setSearch] = useState('');
  const [workspaceFilter, setWorkspaceFilter] = useState<'all' | WorkspaceType>('all');
  const [showArchived, setShowArchived] = useState(false);

  // Creation mode: null | 'scratch' | 'concept'
  const [createMode, setCreateMode] = useState<'scratch' | 'concept' | null>(null);
  const [newName, setNewName] = useState('');
  const [newWorkspace, setNewWorkspace] = useState<WorkspaceType>('portrait');
  const [newTags, setNewTags] = useState('');
  const [concept, setConcept] = useState<ConceptBrief>(createDefaultConceptBrief());
  const [approachDraftTitle, setApproachDraftTitle] = useState('');
  const [approachDraftType, setApproachDraftType] =
    useState<ConceptApproach['approachType']>('symbolic');
  const [approachDraftDesc, setApproachDraftDesc] = useState('');

  // Inline rename / delete confirm
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (p.archived !== showArchived) return false;
      if (workspaceFilter !== 'all' && p.workspace !== workspaceFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.workspace.toLowerCase().includes(q)
      );
    });
  }, [projects, search, workspaceFilter, showArchived]);

  const handleStartScratch = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onCreateProject(newName || 'Untitled Studio Project', newWorkspace, tags);
    setNewName('');
    setNewTags('');
    setCreateMode(null);
  };

  const handleAddApproach = () => {
    if (!approachDraftTitle.trim()) return;
    const item: ConceptApproach = {
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      approachType: approachDraftType,
      title: approachDraftTitle.trim(),
      description: approachDraftDesc.trim(),
    };
    setConcept((prev) => ({
      ...prev,
      approaches: [...prev.approaches, item],
      activeApproachId: prev.activeApproachId ?? item.id,
    }));
    setApproachDraftTitle('');
    setApproachDraftDesc('');
  };

  const handleCreateFromConcept = (e: React.FormEvent) => {
    e.preventDefault();
    const title =
      newName.trim() || concept.songOrConceptTitle.trim() || 'Developed Concept';
    const tags = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onCreateProject(title, newWorkspace, tags, { ...concept, enabled: true });
    setNewName('');
    setNewTags('');
    setConcept(createDefaultConceptBrief());
    setCreateMode(null);
  };

  return (
    <div className="space-y-8">
      {/* Studio Overview Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--studio-border)] pb-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--studio-accent)]">
            Offline Visual Planning Workstation
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--studio-text)]">
            LIGHTBOX Studio Projects
          </h1>
          <p className="mt-1 text-sm text-[var(--studio-muted)]">
            Design coherent photography, cinema, and cover art prompts offline on your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCreateMode(createMode === 'scratch' ? null : 'scratch')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Build From Scratch</span>
          </button>
          <button
            type="button"
            onClick={() => setCreateMode(createMode === 'concept' ? null : 'concept')}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[var(--studio-accent)]" />
            <span>Develop a Concept</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] px-3 py-2 text-xs font-medium text-[var(--studio-muted)] hover:border-[var(--studio-accent)] hover:text-[var(--studio-text)]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
        </div>
      </div>

      {/* Creation Path 1: Build From Scratch */}
      {createMode === 'scratch' && (
        <form
          onSubmit={handleStartScratch}
          className="rounded-lg border border-[var(--studio-accent)]/50 bg-[var(--studio-surface)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--studio-text)]">
              New Project — Build From Scratch
            </h2>
            <button
              type="button"
              onClick={() => setCreateMode(null)}
              className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {WORKSPACE_META.map((ws) => {
              const Icon = ws.icon;
              const active = newWorkspace === ws.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setNewWorkspace(ws.id)}
                  className={`rounded-md border p-3 text-left transition-colors ${
                    active
                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] hover:border-[var(--studio-accent)]/60'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--studio-text)]">
                    <Icon className="h-4 w-4 text-[var(--studio-accent)]" />
                    <span>{ws.label}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--studio-muted)]">{ws.tagline}</p>
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Project Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Autumn Studio Lookbook"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="e.g. editorial, tungsten, portrait"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-md bg-[var(--studio-accent)] px-4 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)]"
            >
              Create & Open Studio
            </button>
          </div>
        </form>
      )}

      {/* Creation Path 2: Develop a Concept */}
      {createMode === 'concept' && (
        <form
          onSubmit={handleCreateFromConcept}
          className="rounded-lg border border-[var(--studio-accent)]/50 bg-[var(--studio-surface)] p-5 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--studio-text)]">
                Develop a Concept — Visual & Music Idea Workshop
              </h2>
              <p className="text-xs text-[var(--studio-muted)]">
                Organize themes, mood, symbols, and multiple visual approaches offline, then launch straight into your chosen studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateMode(null)}
              className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Target Studio
              </label>
              <select
                aria-label="Target studio for concept"
                value={newWorkspace}
                onChange={(e) => setNewWorkspace(e.target.value as WorkspaceType)}
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              >
                <option value="cover-art">Cover Art Studio</option>
                <option value="cinematic">Cinematic Scene Studio</option>
                <option value="portrait">Portrait Studio</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Concept / Song Title
              </label>
              <input
                type="text"
                value={concept.songOrConceptTitle}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, songOrConceptTitle: e.target.value }))
                }
                placeholder="e.g. Glass Harbor"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Artist / Creator
              </label>
              <input
                type="text"
                value={concept.artistOrCreator}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, artistOrCreator: e.target.value }))
                }
                placeholder="e.g. Midnight Choir"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Story / Concept Premise
              </label>
              <textarea
                rows={2}
                value={concept.storyPremise}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, storyPremise: e.target.value }))
                }
                placeholder="What emotional truth or visual world sits at the core of this piece?"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Visual Concept Summary
              </label>
              <textarea
                rows={2}
                value={concept.visualConcept}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, visualConcept: e.target.value }))
                }
                placeholder="e.g. an empty wooden pier dissolving into early morning sea fog"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Visual Ideas & Symbols
              </label>
              <input
                type="text"
                value={concept.visualIdeasImagined}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, visualIdeasImagined: e.target.value }))
                }
                placeholder="e.g. lighthouse lens, salt crystals, quiet amber lantern"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)] mb-1">
                Imagery to Avoid
              </label>
              <input
                type="text"
                value={concept.imageryToAvoid}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, imageryToAvoid: e.target.value }))
                }
                placeholder="e.g. bright neon clichés, crowded city skylines"
                className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)]"
              />
            </div>
          </div>

          <ToggleControl
            label="Include Music-Related Concept Notes"
            description="Optional fields for musical genre, instrumentation, emotional arc, and your own lyric/concept notes (kept strictly as user reference notes—no external analysis)."
            checked={concept.isMusicConcept}
            onChange={(checked) =>
              setConcept((c) => ({ ...c, isMusicConcept: checked }))
            }
          />

          {concept.isMusicConcept && (
            <div className="grid gap-3 sm:grid-cols-3 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-4">
              <input
                type="text"
                placeholder="Musical genre (e.g. Southern Gothic folk)"
                value={concept.musicalGenre}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, musicalGenre: e.target.value }))
                }
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <input
                type="text"
                placeholder="Instrumentation (e.g. baritone guitar, cello)"
                value={concept.instrumentation}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, instrumentation: e.target.value }))
                }
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <input
                type="text"
                placeholder="Central theme (e.g. quiet endurance)"
                value={concept.centralTheme}
                onChange={(e) =>
                  setConcept((c) => ({ ...c, centralTheme: e.target.value }))
                }
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <textarea
                rows={2}
                placeholder="Reference lyrics or songwriting notes (stored locally for your own visual reference)..."
                value={concept.referenceLyricsOrNotes}
                onChange={(e) =>
                  setConcept((c) => ({
                    ...c,
                    referenceLyricsOrNotes: e.target.value,
                  }))
                }
                className="sm:col-span-3 rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
            </div>
          )}

          {/* Multiple Visual Approaches */}
          <div className="space-y-2.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
              Explore Multiple Visual Approaches ({concept.approaches.length})
            </div>
            <div className="grid gap-2 sm:grid-cols-[150px_1fr_1fr_auto]">
              <select
                aria-label="Approach type"
                value={approachDraftType}
                onChange={(e) =>
                  setApproachDraftType(
                    e.target.value as ConceptApproach['approachType']
                  )
                }
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              >
                {APPROACH_TYPES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Approach title (e.g. Submerged Lantern)"
                value={approachDraftTitle}
                onChange={(e) => setApproachDraftTitle(e.target.value)}
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <input
                type="text"
                placeholder="Short description..."
                value={approachDraftDesc}
                onChange={(e) => setApproachDraftDesc(e.target.value)}
                className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5 text-xs text-[var(--studio-text)]"
              />
              <button
                type="button"
                onClick={handleAddApproach}
                className="rounded bg-[var(--studio-surface)] border border-[var(--studio-border)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
              >
                Add Idea
              </button>
            </div>
            {concept.approaches.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2 pt-1">
                {concept.approaches.map((app) => {
                  const isActive = concept.activeApproachId === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() =>
                        setConcept((c) => ({ ...c, activeApproachId: app.id }))
                      }
                      className={`rounded border p-2.5 text-left text-xs ${
                        isActive
                          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                          : 'border-[var(--studio-border)] bg-[var(--studio-surface)]'
                      }`}
                    >
                      <div className="font-semibold text-[var(--studio-text)]">
                        {app.title} · {app.approachType}
                      </div>
                      {app.description && (
                        <div className="mt-0.5 text-[var(--studio-muted)]">
                          {app.description}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-md bg-[var(--studio-accent)] px-4 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)]"
            >
              Launch Selected Concept in Studio
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--studio-muted)]" />
          <input
            type="text"
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or tags..."
            className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] pl-9 pr-3 py-2 text-sm text-[var(--studio-text)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'portrait', 'cinematic', 'cover-art'] as const).map((ws) => (
            <button
              key={ws}
              type="button"
              onClick={() => setWorkspaceFilter(ws)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize ${
                workspaceFilter === ws
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-muted)]'
              }`}
            >
              {ws === 'all' ? 'All Studios' : ws.replace('-', ' ')}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowArchived((s) => !s)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              showArchived
                ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-muted)]'
            }`}
          >
            {showArchived ? 'Viewing Archived' : 'Active Projects'}
          </button>
        </div>
      </div>

      {/* Project List */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--studio-border)] bg-[var(--studio-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--studio-text)]">
            {showArchived
              ? 'No archived projects match this filter.'
              : 'No projects yet matching your filter.'}
          </p>
          <p className="mt-1 text-xs text-[var(--studio-muted)]">
            Start from scratch, develop a concept brief, or apply a preset from the Presets library.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredProjects.map((project) => {
            const isCurrent = project.id === activeProjectId;
            return (
              <div
                key={project.id}
                className={`rounded-lg border bg-[var(--studio-surface)] p-4 transition-colors ${
                  isCurrent
                    ? 'border-[var(--studio-accent)]'
                    : 'border-[var(--studio-border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {editingId === project.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="min-w-0 flex-1 rounded border border-[var(--studio-accent)] bg-[var(--studio-surface-2)] px-2 py-1 text-sm text-[var(--studio-text)]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onRenameProject(project.id, editingName);
                            setEditingId(null);
                          }}
                          className="rounded bg-[var(--studio-accent)] p-1.5 text-[var(--studio-accent-contrast)]"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="truncate text-base font-semibold text-[var(--studio-text)]">
                        {project.name}
                      </h3>
                    )}
                    <div className="mt-1 text-xs text-[var(--studio-muted)]">
                      <span className="capitalize text-[var(--studio-accent)]">
                        {project.workspace.replace('-', ' ')}
                      </span>
                      {' · '}
                      <span>{project.versions.length} versions</span>
                      {' · '}
                      <span>
                        Updated {new Date(project.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    {project.tags.length > 0 && (
                      <div className="mt-1 text-xs text-[var(--studio-muted)]">
                        Tags: {project.tags.join(' · ')}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)] shrink-0"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--studio-border)] pt-3 text-xs text-[var(--studio-muted)]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(project.id);
                      setEditingName(project.name);
                    }}
                    className="hover:text-[var(--studio-text)]"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(project.id)}
                    className="inline-flex items-center gap-1 hover:text-[var(--studio-text)]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleArchive(project.id)}
                    className="inline-flex items-center gap-1 hover:text-[var(--studio-text)]"
                  >
                    <Archive className="h-3 w-3" />
                    <span>{project.archived ? 'Unarchive' : 'Archive'}</span>
                  </button>
                  {confirmDeleteId === project.id ? (
                    <span className="ml-auto inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProject(project.id);
                          setConfirmDeleteId(null);
                        }}
                        className="font-semibold text-[var(--studio-danger)] hover:underline"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="hover:text-[var(--studio-text)]"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(project.id)}
                      className="ml-auto inline-flex items-center gap-1 hover:text-[var(--studio-danger)]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
