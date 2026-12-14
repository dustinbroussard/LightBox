import React, { useRef, useState } from 'react';
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { SectionHeader } from '../../components/forms/StudioControls';
import { useOnlineStatus } from '../../hooks/usePWAInstall';
import type {
  ComplexityMode,
  PromptDetailLevel,
  PromptProfileId,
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
        <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--studio-text)]">
            Studio Theme
          </h3>
          <div className="flex gap-2">
            {(['dark', 'light'] as StudioTheme[]).map((theme) => {
              const active = preferences.theme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => onUpdatePreferences({ theme })}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-md border py-2 text-xs font-semibold capitalize ${
                    active
                      ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                      : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)]'
                  }`}
                >
                  {theme === 'dark' ? (
                    <Moon className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                  <span>{theme} Studio</span>
                </button>
              );
            })}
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
