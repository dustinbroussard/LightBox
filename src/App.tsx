import React, { useEffect, useMemo, useState } from 'react';
import {
  Aperture,
  BookOpen,
  Camera,
  Clock,
  Disc3,
  Film,
  Home,
  Image as ImageIcon,
  Layers,
  Menu,
  Palette,
  PanelRightOpen,
  Settings,
  Sliders,
  Users,
  X,
} from 'lucide-react';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PromptPreviewPanel } from './components/prompt/PromptPreviewPanel';
import {
  DEFAULT_PREFERENCES,
  NAV_ITEMS,
  createDefaultArtDirection,
  createNewProject,
} from './data/defaults';
import { ArtDirectionPanel } from './features/art-direction/ArtDirectionPanel';
import { CharacterLibraryView } from './features/characters/CharacterLibraryView';
import { GuideView } from './features/guide/GuideView';
import { HistoryView } from './features/history/HistoryView';
import { PresetsView } from './features/presets/PresetsView';
import { DashboardView } from './features/projects/DashboardView';
import { ReferenceLibraryView } from './features/references/ReferenceLibraryView';
import { SettingsView } from './features/settings/SettingsView';
import {
  exportFullLibraryBackup,
  exportProjectAsJson,
  exportPromptAsTxt,
  slugifyFilename,
  triggerFileDownload,
} from './services/export/exportUtils';
import { parseImportedJson } from './services/import/importUtils';
import { detectPromptConflicts } from './services/prompt-engine/conflictDetector';
import { composePrompt } from './services/prompt-engine/promptEngine';
import {
  clearAllStorage,
  clearHistory as clearIndexedHistory,
  deleteCustomPreset,
  deleteProject as deleteIndexedProject,
  deleteCharacter as deleteIndexedCharacter,
  deleteReference as deleteIndexedReference,
  getSessionState,
  listCharacters,
  listCustomPresets,
  listHistory,
  listProjects,
  listReferences,
  loadPreferences,
  saveCharacter,
  saveCustomPreset,
  saveHistoryEntry,
  savePreferences,
  saveProject,
  saveReference,
  saveSessionState,
} from './services/storage/db';
import type {
  CharacterProfile,
  ComplexityMode,
  ConceptBrief,
  NavSectionId,
  OutputSettings,
  Preset,
  Project,
  ProjectDataSnapshot,
  PromptHistoryEntry,
  PromptVersion,
  ReferenceAsset,
  ReferencePurpose,
  UserPreferences,
  WorkspaceType,
} from './types/lightbox';
import { CinematicWorkspace } from './workspaces/cinematic/CinematicWorkspace';
import { CoverArtWorkspace } from './workspaces/cover-art/CoverArtWorkspace';
import { PortraitWorkspace } from './workspaces/portrait/PortraitWorkspace';

const NAV_ICONS: Record<NavSectionId, React.FC<{ className?: string }>> = {
  dashboard: Home,
  portrait: Camera,
  cinematic: Film,
  'cover-art': Disc3,
  'art-direction': Palette,
  characters: Users,
  references: ImageIcon,
  presets: Layers,
  guide: BookOpen,
  history: Clock,
  settings: Settings,
};

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(
    () => loadPreferences()
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [characters, setCharacters] = useState<CharacterProfile[]>([]);
  const [references, setReferences] = useState<ReferenceAsset[]>([]);
  const [customPresets, setCustomPresets] = useState<Preset[]>([]);
  const [history, setHistory] = useState<PromptHistoryEntry[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [highlightedGuideId, setHighlightedGuideId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'studio' | 'prompt'>('studio');
  const [toastMessage, setToastMessage] = useState<{ message: string; tone: 'success' | 'error' | 'warning' | 'info' } | null>(null);

  const notify = (message: string, tone: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const next = { message, tone };
    setToastMessage(next);
    setTimeout(() => setToastMessage((cur) => (cur === next ? null : cur)), 2800);
  };

  // Apply the shared Marlow theme and independent accent preference.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      'dark',
      'amoled',
      'accent-green', 'accent-blue', 'accent-red', 'accent-purple',
      'accent-orange', 'accent-gold', 'accent-old-gold',
      'light-accent-green', 'light-accent-blue', 'light-accent-red',
      'light-accent-purple', 'light-accent-orange', 'light-accent-gold',
      'light-accent-old-gold'
    );
    if (preferences.theme !== 'light') root.classList.add('dark', 'amoled');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', preferences.theme === 'light' ? '#F8F9FA' : '#000000');
    root.classList.add(`${preferences.theme === 'light' ? 'light-accent' : 'accent'}-${preferences.accent || 'old-gold'}`);
  }, [preferences.theme, preferences.accent]);

  // Hydrate all IndexedDB stores on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [
        storedProjects,
        storedChars,
        storedRefs,
        storedPresets,
        storedHistory,
        session,
      ] = await Promise.all([
        listProjects(),
        listCharacters(),
        listReferences(),
        listCustomPresets(),
        listHistory(),
        getSessionState(),
      ]);

      if (cancelled) return;

      if (storedProjects.length === 0) {
        const starter = createNewProject(
          'Editorial Portrait Study',
          'portrait',
          preferences
        );
        await saveProject(starter);
        setProjects([starter]);
        setActiveProjectId(starter.id);
        setActiveSection('dashboard');
      } else {
        setProjects(storedProjects);
        const matched = storedProjects.find((p) => p.id === session.activeProjectId);
        setActiveProjectId(matched ? matched.id : storedProjects[0].id);
        setActiveSection(session.activeSection || 'dashboard');
      }
      setCharacters(storedChars);
      setReferences(storedRefs);
      setCustomPresets(storedPresets);
      setHistory(storedHistory);
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist session navigation & active project
  useEffect(() => {
    if (!hydrated) return;
    void saveSessionState({ activeProjectId, activeSection });
  }, [hydrated, activeProjectId, activeSection]);

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      return next;
    });
  };

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null,
    [projects, activeProjectId]
  );

  // Sync workspace when opening one of the 3 studio nav items directly
  const navigateToSection = (section: NavSectionId) => {
    if (
      (section === 'portrait' ||
        section === 'cinematic' ||
        section === 'cover-art') &&
      activeProject &&
      activeProject.workspace !== section
    ) {
      const updated: Project = {
        ...activeProject,
        workspace: section,
        updatedAt: Date.now(),
        data: { ...activeProject.data, workspace: section },
      };
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      void saveProject(updated);
    }
    setActiveSection(section);
    setMobileNavOpen(false);
    setMobileTab('studio');
  };

  const updateActiveSnapshot = (nextData: ProjectDataSnapshot) => {
    if (!activeProject) return;
    const updated: Project = {
      ...activeProject,
      workspace: nextData.workspace,
      updatedAt: Date.now(),
      data: nextData,
    };
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    void saveProject(updated);
  };

  const updateActiveOutputSettings = (patch: Partial<OutputSettings>) => {
    if (!activeProject) return;
    updateActiveSnapshot({
      ...activeProject.data,
      outputSettings: { ...activeProject.data.outputSettings, ...patch },
    });
  };

  const promptOutput = useMemo(() => {
    if (!activeProject) {
      return {
        sections: [],
        promptText: '',
        negativeText: '',
        completeText: '',
        wordCount: 0,
        charCount: 0,
      };
    }
    return composePrompt(activeProject.data, { characters, references });
  }, [activeProject, characters, references]);

  const conflicts = useMemo(() => {
    if (!activeProject) return [];
    return detectPromptConflicts(activeProject.data);
  }, [activeProject]);

  // Project CRUD handlers
  const handleCreateProject = (
    name: string,
    workspace: WorkspaceType,
    tags: string[],
    concept?: Partial<ConceptBrief>
  ) => {
    const project = createNewProject(name, workspace, preferences, concept);
    project.tags = tags;
    setProjects((prev) => [project, ...prev]);
    setActiveProjectId(project.id);
    setActiveSection(workspace);
    void saveProject(project);
    notify(`Created "${project.name}" in ${workspace.replace('-', ' ')}`);
  };

  const handleOpenProject = (id: string) => {
    const found = projects.find((p) => p.id === id);
    if (!found) return;
    setActiveProjectId(found.id);
    setActiveSection(found.workspace);
    setMobileTab('studio');
  };

  const handleRenameProject = (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, name: trimmed, updatedAt: Date.now() };
        void saveProject(next);
        return next;
      })
    );
  };

  const handleDuplicateProject = (id: string) => {
    const source = projects.find((p) => p.id === id);
    if (!source) return;
    const now = Date.now();
    const copy: Project = {
      ...JSON.parse(JSON.stringify(source)),
      id: `proj-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [copy, ...prev]);
    void saveProject(copy);
    notify(`Duplicated "${source.name}"`);
  };

  const handleToggleArchive = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, archived: !p.archived, updatedAt: Date.now() };
        void saveProject(next);
        return next;
      })
    );
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (activeProjectId === id) {
        setActiveProjectId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
    void deleteIndexedProject(id);
  };

  const handleSaveVersion = (label: string) => {
    if (!activeProject) return;
    const now = Date.now();
    const renderedPrompt =
      activeProject.data.outputSettings.manualOverrideText ??
      promptOutput.promptText;
    const version: PromptVersion = {
      id: `ver-${now}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      createdAt: now,
      renderedPrompt,
      renderedNegative: promptOutput.negativeText,
      snapshot: JSON.parse(JSON.stringify(activeProject.data)),
    };
    const updatedProject: Project = {
      ...activeProject,
      updatedAt: now,
      versions: [version, ...activeProject.versions],
    };
    setProjects((prev) =>
      prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
    );
    void saveProject(updatedProject);

    const historyEntry: PromptHistoryEntry = {
      id: `hist-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      projectId: activeProject.id,
      projectName: activeProject.name,
      workspace: activeProject.workspace,
      detailLevel: activeProject.data.outputSettings.detailLevel,
      profile: activeProject.data.outputSettings.profile,
      promptText: renderedPrompt,
      negativeText: promptOutput.negativeText,
    };
    setHistory((prev) => [historyEntry, ...prev]);
    void saveHistoryEntry(historyEntry);
    notify(`Saved ${label}`);
  };

  const handleRestoreVersion = (version: PromptVersion) => {
    if (!activeProject) return;
    updateActiveSnapshot(JSON.parse(JSON.stringify(version.snapshot)));
    notify(`Restored ${version.label}`);
  };

  const handleApplyPreset = (preset: Preset) => {
    const targetProject =
      activeProject ??
      createNewProject(preset.name, preset.workspace, preferences);

    const nextSnapshot: ProjectDataSnapshot = {
      ...targetProject.data,
      workspace: preset.workspace,
      portrait: preset.patch.portrait
        ? { ...targetProject.data.portrait, ...preset.patch.portrait }
        : targetProject.data.portrait,
      cinematic: preset.patch.cinematic
        ? { ...targetProject.data.cinematic, ...preset.patch.cinematic }
        : targetProject.data.cinematic,
      coverArt: preset.patch.coverArt
        ? { ...targetProject.data.coverArt, ...preset.patch.coverArt }
        : targetProject.data.coverArt,
      camera: preset.patch.camera
        ? { ...targetProject.data.camera, ...preset.patch.camera }
        : targetProject.data.camera,
      lighting: preset.patch.lighting
        ? { ...targetProject.data.lighting, ...preset.patch.lighting }
        : targetProject.data.lighting,
      artDirection: preset.patch.artDirection
        ? { ...targetProject.data.artDirection, ...preset.patch.artDirection }
        : targetProject.data.artDirection,
    };

    const updated: Project = {
      ...targetProject,
      workspace: preset.workspace,
      updatedAt: Date.now(),
      data: nextSnapshot,
    };

    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      return exists
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev];
    });
    setActiveProjectId(updated.id);
    setActiveSection(preset.workspace);
    void saveProject(updated);
    notify(`Applied preset "${preset.name}"`);
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseImportedJson(text);
      if (parsed.kind === 'project') {
        const imported: Project = {
          ...parsed.project,
          id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          updatedAt: Date.now(),
        };
        setProjects((prev) => [imported, ...prev]);
        setActiveProjectId(imported.id);
        setActiveSection(imported.workspace);
        await saveProject(imported);
        notify(`Imported project "${imported.name}"`);
      } else {
        await Promise.all([
          ...parsed.projects.map(saveProject),
          ...parsed.characters.map(saveCharacter),
          ...parsed.references.map(saveReference),
          ...parsed.customPresets.map(saveCustomPreset),
          ...parsed.history.map(saveHistoryEntry),
        ]);
        setProjects(await listProjects());
        setCharacters(await listCharacters());
        setReferences(await listReferences());
        setCustomPresets(await listCustomPresets());
        setHistory(await listHistory());
        notify('Restored full LIGHTBOX library backup');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to import JSON file.', 'error');
    }
  };

  const handleResetAllData = async () => {
    await clearAllStorage();
    const fresh = createNewProject(
      'Editorial Portrait Study',
      'portrait',
      preferences
    );
    await saveProject(fresh);
    setProjects([fresh]);
    setCharacters([]);
    setReferences([]);
    setCustomPresets([]);
    setHistory([]);
    setActiveProjectId(fresh.id);
    setActiveSection('dashboard');
    notify('Local library reset cleanly');
  };

  const attachCharacterToProject = (characterId: string) => {
    if (!activeProject) return;
    if (
      activeProject.data.characterAttachments.some(
        (c) => c.characterId === characterId
      )
    ) {
      notify('Character already attached to active project');
      return;
    }
    updateActiveSnapshot({
      ...activeProject.data,
      characterAttachments: [
        ...activeProject.data.characterAttachments,
        {
          characterId,
          overrideClothing: '',
          overrideExpression: '',
          overridePose: '',
          overrideNotes: '',
        },
      ],
    });
    notify('Attached character to active project');
  };

  const attachReferenceToProject = (
    referenceId: string,
    purpose: ReferencePurpose
  ) => {
    if (!activeProject) return;
    updateActiveSnapshot({
      ...activeProject.data,
      referenceAttachments: [
        ...activeProject.data.referenceAttachments,
        { referenceId, purpose, customNotes: '' },
      ],
    });
    notify(`Attached as Reference ${activeProject.data.referenceAttachments.length + 1}`);
  };

  const openGuideEntry = (guideId: string) => {
    setHighlightedGuideId(guideId);
    setActiveSection('guide');
    setMobileNavOpen(false);
    setMobileTab('studio');
  };

  const isStudioView =
    activeSection === 'portrait' ||
    activeSection === 'cinematic' ||
    activeSection === 'cover-art' ||
    activeSection === 'art-direction';

  const navGroups: { label: string; group: 'main' | 'studios' | 'libraries' | 'system' }[] =
    [
      { label: 'Workspace', group: 'main' },
      { label: 'Creative Studios', group: 'studios' },
      { label: 'Libraries & Craft', group: 'libraries' },
      { label: 'System', group: 'system' },
    ];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[var(--studio-bg)] text-[var(--studio-text)]">
      {/* Top Studio Bar */}
      <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex rounded-md p-1.5 text-[var(--studio-muted)] hover:bg-[var(--studio-surface-2)] hover:text-[var(--studio-text)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateToSection('dashboard')}
            className="flex items-center gap-2 text-left"
          >
            <Aperture className="h-5 w-5 shrink-0 text-[var(--studio-accent)]" />
            <div className="leading-none">
              <span className="text-sm font-semibold tracking-wide text-[var(--studio-text)]">
                LIGHTBOX
              </span>
              <span className="hidden sm:inline ml-2 text-xs text-[var(--studio-muted)]">
                Image Prompt Studio
              </span>
            </div>
          </button>

          {activeProject && (
            <div className="hidden md:flex items-center gap-2 border-l border-[var(--studio-border)] pl-3 text-xs text-[var(--studio-muted)] min-w-0">
              <span className="truncate max-w-[190px] font-medium text-[var(--studio-text)]">
                {activeProject.name}
              </span>
              <span>·</span>
              <span className="capitalize">
                {activeProject.workspace.replace('-', ' ')}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Complexity Switcher */}
          <div
            role="group"
            aria-label="Interface complexity mode"
            className="hidden sm:flex items-center rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-0.5"
          >
            {(['beginner', 'advanced', 'expert'] as ComplexityMode[]).map((mode) => {
              const active = preferences.complexityMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updatePreferences({ complexityMode: mode })}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                    active
                      ? 'bg-[var(--studio-accent)] text-[var(--studio-accent-contrast)] font-semibold'
                      : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>

          <OfflineIndicator />
          <div className="hidden md:block">
            <PWAInstallButton compact />
          </div>

          {!preferences.previewPanelOpen && (
            <button
              type="button"
              onClick={() => updatePreferences({ previewPanelOpen: true })}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
            >
              <PanelRightOpen className="h-3.5 w-3.5 text-[var(--studio-accent)]" />
              <span>Prompt</span>
            </button>
          )}
        </div>
      </header>

      {/* Main 3-Pane Desktop / Responsive Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Left Navigation */}
        <nav
          aria-label="Primary studio navigation"
          className="hidden lg:flex w-60 shrink-0 flex-col border-r border-[var(--studio-border)] bg-[var(--studio-surface)] overflow-y-auto p-3 space-y-5"
        >
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--studio-muted)]">
                {grp.label}
              </div>
              {NAV_ITEMS.filter((n) => n.group === grp.group).map((item) => {
                const Icon = NAV_ICONS[item.id];
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToSection(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--studio-accent)]/15 text-[var(--studio-accent)] font-semibold'
                        : 'text-[var(--studio-muted)] hover:bg-[var(--studio-surface-2)] hover:text-[var(--studio-text)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="leading-snug">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Mobile Drawer Navigation */}
        {mobileNavOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Studio navigation"
            className="fixed inset-0 z-50 flex bg-black/70 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          >
            <nav
              className="flex h-full w-72 max-w-[85vw] flex-col bg-[var(--studio-surface)] p-4 overflow-y-auto space-y-5 border-r border-[var(--studio-border)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-3">
                <span className="text-sm font-semibold text-[var(--studio-text)]">
                  LIGHTBOX Studios
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation"
                  className="rounded p-1 text-[var(--studio-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {navGroups.map((grp) => (
                <div key={grp.group} className="space-y-1">
                  <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--studio-muted)]">
                    {grp.label}
                  </div>
                  {NAV_ITEMS.filter((n) => n.group === grp.group).map((item) => {
                    const Icon = NAV_ICONS[item.id];
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateToSection(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium ${
                          active
                            ? 'bg-[var(--studio-accent)]/15 text-[var(--studio-accent)] font-semibold'
                            : 'text-[var(--studio-muted)]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>
        )}

        {/* Central Workspace */}
        <main
          className={`min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 pb-20 lg:pb-8 ${
            mobileTab === 'prompt' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="mx-auto max-w-4xl">
            {activeSection === 'dashboard' && (
              <DashboardView
                projects={projects}
                activeProjectId={activeProject?.id ?? null}
                onOpenProject={handleOpenProject}
                onCreateProject={handleCreateProject}
                onRenameProject={handleRenameProject}
                onDuplicateProject={handleDuplicateProject}
                onToggleArchive={handleToggleArchive}
                onDeleteProject={handleDeleteProject}
                onImportFile={handleImportFile}
              />
            )}

            {activeSection === 'portrait' && activeProject && (
              <PortraitWorkspace
                data={activeProject.data}
                complexityMode={preferences.complexityMode}
                characters={characters}
                references={references}
                onChange={updateActiveSnapshot}
                onNavigateSection={(sec) => navigateToSection(sec)}
                onOpenGuideSection={openGuideEntry}
              />
            )}

            {activeSection === 'cinematic' && activeProject && (
              <CinematicWorkspace
                data={activeProject.data}
                complexityMode={preferences.complexityMode}
                characters={characters}
                references={references}
                onChange={updateActiveSnapshot}
                onNavigateSection={(sec) => navigateToSection(sec)}
                onOpenGuideSection={openGuideEntry}
              />
            )}

            {activeSection === 'cover-art' && activeProject && (
              <CoverArtWorkspace
                data={activeProject.data}
                complexityMode={preferences.complexityMode}
                characters={characters}
                references={references}
                onChange={updateActiveSnapshot}
                onNavigateSection={(sec) => navigateToSection(sec)}
                onOpenGuideSection={openGuideEntry}
              />
            )}

            {activeSection === 'art-direction' && activeProject && (
              <ArtDirectionPanel
                artDirection={activeProject.data.artDirection}
                complexityMode={preferences.complexityMode}
                onChange={(artDirection) =>
                  updateActiveSnapshot({ ...activeProject.data, artDirection })
                }
                onReset={() =>
                  updateActiveSnapshot({
                    ...activeProject.data,
                    artDirection: createDefaultArtDirection(),
                  })
                }
                onOpenGuideSection={openGuideEntry}
              />
            )}

            {activeSection === 'characters' && (
              <CharacterLibraryView
                characters={characters}
                references={references}
                onSaveCharacter={(char) => {
                  setCharacters((prev) => {
                    const exists = prev.some((c) => c.id === char.id);
                    return exists
                      ? prev.map((c) => (c.id === char.id ? char : c))
                      : [char, ...prev];
                  });
                  void saveCharacter(char);
                }}
                onDeleteCharacter={(id) => {
                  setCharacters((prev) => prev.filter((c) => c.id !== id));
                  void deleteIndexedCharacter(id);
                }}
                onAttachToCurrentProject={attachCharacterToProject}
              />
            )}

            {activeSection === 'references' && (
              <ReferenceLibraryView
                references={references}
                onSaveReference={(asset) => {
                  setReferences((prev) => {
                    const exists = prev.some((r) => r.id === asset.id);
                    return exists
                      ? prev.map((r) => (r.id === asset.id ? asset : r))
                      : [asset, ...prev];
                  });
                  void saveReference(asset);
                }}
                onDeleteReference={(id) => {
                  setReferences((prev) => prev.filter((r) => r.id !== id));
                  void deleteIndexedReference(id);
                }}
                onAttachToCurrentProject={attachReferenceToProject}
              />
            )}

            {activeSection === 'presets' && (
              <PresetsView
                customPresets={customPresets}
                activeSnapshot={activeProject?.data ?? null}
                onApplyPreset={handleApplyPreset}
                onSaveCustomPreset={(preset) => {
                  setCustomPresets((prev) => [preset, ...prev]);
                  void saveCustomPreset(preset);
                  notify(`Saved custom preset "${preset.name}"`);
                }}
                onDeleteCustomPreset={(id) => {
                  setCustomPresets((prev) => prev.filter((p) => p.id !== id));
                  void deleteCustomPreset(id);
                }}
              />
            )}

            {activeSection === 'guide' && (
              <GuideView highlightedGuideId={highlightedGuideId} />
            )}

            {activeSection === 'history' && (
              <HistoryView
                history={history}
                onOpenProject={handleOpenProject}
                onClearHistory={() => {
                  setHistory([]);
                  void clearIndexedHistory();
                }}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                preferences={preferences}
                counts={{
                  projects: projects.length,
                  characters: characters.length,
                  references: references.length,
                  customPresets: customPresets.length,
                  history: history.length,
                }}
                onUpdatePreferences={updatePreferences}
                onExportFullBackup={() => {
                  const json = exportFullLibraryBackup({
                    projects,
                    characters,
                    references,
                    customPresets,
                    history,
                  });
                  triggerFileDownload(
                    `lightbox-library-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    json
                  );
                }}
                onImportFullBackup={handleImportFile}
                onResetAllData={handleResetAllData}
              />
            )}
          </div>
        </main>

        {/* Desktop Collapsible Right Prompt Preview Panel */}
        {preferences.previewPanelOpen && activeProject && (
          <div className="hidden lg:flex w-88 xl:w-96 shrink-0 border-l border-[var(--studio-border)]">
            <PromptPreviewPanel
              projectName={activeProject.name}
              output={promptOutput}
              outputSettings={activeProject.data.outputSettings}
              conflicts={conflicts}
              versions={activeProject.versions}
              onChangeOutputSettings={updateActiveOutputSettings}
              onApplyConflictFix={(resolver) =>
                updateActiveSnapshot(resolver(activeProject.data))
              }
              onSaveVersion={handleSaveVersion}
              onRestoreVersion={handleRestoreVersion}
              onExportTxt={() =>
                triggerFileDownload(
                  `${slugifyFilename(activeProject.name)}-prompt.txt`,
                  exportPromptAsTxt(activeProject, promptOutput),
                  'text/plain'
                )
              }
              onExportJson={() =>
                triggerFileDownload(
                  `${slugifyFilename(activeProject.name)}.json`,
                  exportProjectAsJson(activeProject)
                )
              }
              onCollapse={() => updatePreferences({ previewPanelOpen: false })}
            />
          </div>
        )}

        {/* Mobile Prompt View */}
        {mobileTab === 'prompt' && activeProject && (
          <div className="flex-1 overflow-hidden lg:hidden pb-14">
            <PromptPreviewPanel
              projectName={activeProject.name}
              output={promptOutput}
              outputSettings={activeProject.data.outputSettings}
              conflicts={conflicts}
              versions={activeProject.versions}
              onChangeOutputSettings={updateActiveOutputSettings}
              onApplyConflictFix={(resolver) =>
                updateActiveSnapshot(resolver(activeProject.data))
              }
              onSaveVersion={handleSaveVersion}
              onRestoreVersion={handleRestoreVersion}
              onExportTxt={() =>
                triggerFileDownload(
                  `${slugifyFilename(activeProject.name)}-prompt.txt`,
                  exportPromptAsTxt(activeProject, promptOutput),
                  'text/plain'
                )
              }
              onExportJson={() =>
                triggerFileDownload(
                  `${slugifyFilename(activeProject.name)}.json`,
                  exportProjectAsJson(activeProject)
                )
              }
            />
          </div>
        )}
      </div>

      {/* Compact Mobile Bottom Bar (<= 52px height) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-12 items-center justify-around border-t border-[var(--studio-border)] bg-[var(--studio-surface)] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('studio')}
          className={`flex flex-1 items-center justify-center gap-1.5 h-full text-xs font-medium ${
            mobileTab === 'studio'
              ? 'text-[var(--studio-accent)] font-semibold'
              : 'text-[var(--studio-muted)]'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>{isStudioView ? 'Studio Controls' : 'Workspace'}</span>
        </button>
        <div className="h-5 w-px bg-[var(--studio-border)]" />
        <button
          type="button"
          onClick={() => setMobileTab('prompt')}
          className={`flex flex-1 items-center justify-center gap-1.5 h-full text-xs font-medium ${
            mobileTab === 'prompt'
              ? 'text-[var(--studio-accent)] font-semibold'
              : 'text-[var(--studio-muted)]'
          }`}
        >
          <Aperture className="h-3.5 w-3.5" />
          <span>Prompt ({promptOutput.wordCount}w)</span>
        </button>
      </div>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role={toastMessage.tone === 'error' ? 'alert' : 'status'}
          className="fixed bottom-14 lg:bottom-4 left-4 z-50 rounded-md border bg-[var(--studio-surface)] px-3.5 py-2 text-xs font-medium shadow-lg"
          style={{
            borderColor: `var(--studio-${toastMessage.tone})`,
            color: `var(--studio-${toastMessage.tone})`,
          }}
        >
          {toastMessage.message}
        </div>
      )}
    </div>
  );
}
