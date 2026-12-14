import type {
  CharacterProfile,
  Preset,
  Project,
  PromptHistoryEntry,
  ReferenceAsset,
} from '../../types/lightbox';
import { hydrateProject } from '../storage/db';

export type ParsedImportResult =
  | { kind: 'project'; project: Project }
  | {
      kind: 'library-backup';
      projects: Project[];
      characters: CharacterProfile[];
      references: ReferenceAsset[];
      customPresets: Preset[];
      history: PromptHistoryEntry[];
    };

export function parseImportedJson(rawText: string): ParsedImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Unsupported JSON structure.');
  }

  const obj = parsed as Record<string, unknown>;

  if (obj.schema === 'lightbox-library-backup-v1.1') {
    const projects = Array.isArray(obj.projects)
      ? obj.projects.map((p) => hydrateProject(p as Partial<Project>))
      : [];
    const characters = Array.isArray(obj.characters)
      ? (obj.characters as CharacterProfile[])
      : [];
    const references = Array.isArray(obj.references)
      ? (obj.references as ReferenceAsset[])
      : [];
    const customPresets = Array.isArray(obj.customPresets)
      ? (obj.customPresets as Preset[])
      : [];
    const history = Array.isArray(obj.history)
      ? (obj.history as PromptHistoryEntry[])
      : [];
    return {
      kind: 'library-backup',
      projects,
      characters,
      references,
      customPresets,
      history,
    };
  }

  if (obj.schema === 'lightbox-project-v1.1' && obj.project && typeof obj.project === 'object') {
    return {
      kind: 'project',
      project: hydrateProject(obj.project as Partial<Project>),
    };
  }

  // Fallback for raw project object JSON
  if (typeof obj.name === 'string' && obj.data && typeof obj.data === 'object') {
    return {
      kind: 'project',
      project: hydrateProject(obj as Partial<Project>),
    };
  }

  throw new Error('This JSON file is not a valid LIGHTBOX project or backup.');
}

export function readImageFileAsDataUrl(file: File, maxDimension = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.85));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
