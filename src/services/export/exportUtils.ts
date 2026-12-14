import type {
  CharacterProfile,
  GeneratedPromptOutput,
  Preset,
  Project,
  PromptHistoryEntry,
  ReferenceAsset,
} from '../../types/lightbox';

export interface SingleProjectExportEnvelope {
  schema: 'lightbox-project-v1.1';
  exportedAt: string;
  project: Project;
}

export interface LibraryBackupEnvelope {
  schema: 'lightbox-library-backup-v1.1';
  exportedAt: string;
  projects: Project[];
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  customPresets: Preset[];
  history: PromptHistoryEntry[];
}

export function exportProjectAsJson(project: Project): string {
  const payload: SingleProjectExportEnvelope = {
    schema: 'lightbox-project-v1.1',
    exportedAt: new Date().toISOString(),
    project,
  };
  return JSON.stringify(payload, null, 2);
}

export function exportPromptAsTxt(
  project: Project,
  output: GeneratedPromptOutput
): string {
  const lines: string[] = [
    `LIGHTBOX — Image Prompt Studio`,
    `Project: ${project.name}`,
    `Workspace: ${project.workspace}`,
    `Detail Level: ${project.data.outputSettings.detailLevel}`,
    `Profile: ${project.data.outputSettings.profile}`,
    `Exported: ${new Date().toLocaleString()}`,
    '',
    '--- PROMPT ---',
    project.data.outputSettings.manualOverrideText ?? output.promptText,
  ];
  if (output.negativeText) {
    lines.push('', '--- NEGATIVE INSTRUCTIONS ---', output.negativeText);
  }
  return lines.join('\n');
}

export function exportFullLibraryBackup(bundle: {
  projects: Project[];
  characters: CharacterProfile[];
  references: ReferenceAsset[];
  customPresets: Preset[];
  history: PromptHistoryEntry[];
}): string {
  const payload: LibraryBackupEnvelope = {
    schema: 'lightbox-library-backup-v1.1',
    exportedAt: new Date().toISOString(),
    projects: bundle.projects,
    characters: bundle.characters,
    references: bundle.references,
    customPresets: bundle.customPresets,
    history: bundle.history,
  };
  return JSON.stringify(payload, null, 2);
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType = 'application/json'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugifyFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'lightbox-export'
  );
}
