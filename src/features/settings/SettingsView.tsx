import React, { useRef, useState } from 'react';
import { Check, Contrast, Download, Palette, Sun, Trash2, Upload } from 'lucide-react';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { SectionHeader } from '../../components/forms/StudioControls';
import { useOnlineStatus } from '../../hooks/usePWAInstall';
import type {
  ComplexityMode,
  PromptDetailLevel,
  PromptProfileId,
  StudioAccent,
  StudioTheme,
  UserPreferences,
} from '../../types/lightbox';

interface SettingsViewProps {
  preferences: UserPreferences;
  counts: {
    projects: number;
    characters: number;
    references: number;
    customPresets: number;
    history: number;
  };
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportFullBackup: () => void;
  onImportFullBackup: (file: File) => void;
  onResetAllData: () => void;
}

const COMPLEXITY_INFO: {
  id: ComplexityMode;
  label: string;
  description: string;
}[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    description:
      'Focused essential options, plain-language labels, and hidden advanced technical sliders until requested.',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description:
      'Unlocks full lighting ratios, independent Key/Fill/Rim lights, lens character, and layered narrative blocking.',
  },
  {
    id: 'expert',
    label: 'Expert',
    description:
      'Exposes every camera metric, custom free-text framing/angle overrides, and unedited technical precision.',
  },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  counts,
  onUpdatePreferences,
  onExportFullBackup,
  onImportFullBackup,
  onResetAllData,
}) => {
  const isOnline = useOnlineStatus();
  const [confirmReset, setConfirmReset] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const accents: { id: StudioAccent; color: string; label: string }[] = [
    { id: 'green', color: '#22C55E', label: 'Green' },
    { id: 'blue', color: '#3B82F6', label: 'Blue' },
    { id: 'red', color: '#EF4444', label: 'Red' },
    { id: 'purple', color: '#A855F7', label: 'Purple' },
    { id: 'orange', color: '#F97316', label: 'Orange' },
    { id: 'gold', color: '#FDD023', label: 'Gold' },
    { id: 'old-gold', color: '#D3BC8D', label: 'Old Gold' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Studio Settings & Backup"
        description="Configure interface depth, dark/light theme, default prompt output, and complete offline library backups."
      />

      {/* Complexity Mode */}
      <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--studio-text)]">
            Interface Complexity Mode
          </h3>
          <p className="text-xs text-[var(--studio-muted)]">
            Switch freely at any time without losing any active project work.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {COMPLEXITY_INFO.map((mode) => {
            const active = preferences.complexityMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onUpdatePreferences({ complexityMode: mode.id })}
                className={`rounded-md border p-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/12'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] hover:border-[var(--studio-accent)]/60'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--studio-text)]">
                  {mode.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)]">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Appearance & Output Defaults */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--studio-text)]">Appearance</h3>
            <p className="text-xs text-[var(--studio-muted)]">Choose a display theme and an independent interface accent.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'amoled' as StudioTheme, label: 'AMOLED Black', Icon: Contrast },
              { id: 'light' as StudioTheme, label: 'Light', Icon: Sun },
            ]).map(({ id, label, Icon }) => {
              const active = id === 'amoled'
                ? preferences.theme !== 'light'
                : preferences.theme === 'light';
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdatePreferences({ theme: id })}
                  className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)] hover:border-[var(--studio-accent)]/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--studio-muted)]">Accent Color</h4>
            <div className="flex flex-wrap items-center gap-3">
              {accents.map((accent) => {
                const active = (preferences.accent || 'old-gold') === accent.id;
                return (
                  <button
                    key={accent.id}
                    type="button"
                    aria-label={`Select ${accent.label} accent color`}
                    aria-pressed={active}
                    title={accent.label}
                    onClick={() => onUpdatePreferences({ accent: accent.id })}
                    className={`flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-110 ${
                      active ? 'ring-2 ring-[var(--studio-text)] ring-offset-2 ring-offset-[var(--studio-surface)]' : ''
                    }`}
                    style={{ backgroundColor: accent.color }}
                  >
                    {active && <Check className="h-4 w-4 text-[#111111]" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-[var(--studio-border)] pt-3 sm:grid-cols-4">
            {[
              { label: 'Success', color: 'var(--studio-success)' },
              { label: 'Warning', color: 'var(--studio-warning)' },
              { label: 'Error / Danger', color: 'var(--studio-danger)' },
              { label: 'Information', color: 'var(--studio-info)' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-[11px] text-[var(--studio-muted)]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--studio-text)]">
            New Project Prompt Defaults
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label="Default prompt detail level"
              value={preferences.defaultDetailLevel}
              onChange={(e) =>
                onUpdatePreferences({
                  defaultDetailLevel: e.target.value as PromptDetailLevel,
                })
              }
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-2 text-xs text-[var(--studio-text)]"
            >
              <option value="concise">Concise</option>
              <option value="standard">Standard</option>
              <option value="detailed">Detailed</option>
              <option value="technical">Technical</option>
            </select>
            <select
              aria-label="Default output profile"
              value={preferences.defaultProfile}
              onChange={(e) =>
                onUpdatePreferences({
                  defaultProfile: e.target.value as PromptProfileId,
                })
              }
              className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-2 text-xs text-[var(--studio-text)]"
            >
              <option value="neutral">Neutral</option>
              <option value="openai">OpenAI-Style</option>
              <option value="nano-banana">Nano-Banana</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>
      </div>

      {/* Offline & PWA Status */}
      <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--studio-text)]">
            Offline Progressive Web App Status
          </h3>
          <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
            100% deterministic local prompt engine · Connection:{' '}
            <span className="text-[var(--studio-text)] font-medium">
              {isOnline ? 'Online (cached offline ready)' : 'Offline Mode Active'}
            </span>
          </p>
        </div>
        <PWAInstallButton />
      </div>

      {/* Full Library Backup & Restore */}
      <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--studio-text)]">
            Complete Library Backup & Restoration
          </h3>
          <p className="mt-0.5 text-xs text-[var(--studio-muted)]">
            Stored locally on this device: {counts.projects} projects ·{' '}
            {counts.characters} characters · {counts.references} reference images ·{' '}
            {counts.customPresets} custom presets · {counts.history} history entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportFullBackup}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--studio-accent-contrast)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Full Library Backup (.json)</span>
          </button>

          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportFullBackup(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3.5 py-2 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Restore Backup (.json)</span>
          </button>

          {confirmReset ? (
            <div className="ml-auto flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="rounded bg-[var(--studio-danger)] px-3 py-1.5 font-semibold text-white"
              >
                Confirm Erase Local Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[var(--studio-muted)]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] px-3 py-2 text-xs font-medium text-[var(--studio-muted)] hover:border-[var(--studio-danger)] hover:text-[var(--studio-danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Local Storage</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
