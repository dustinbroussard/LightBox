import {
  DEFAULT_PREFERENCES,
  createDefaultArtDirection,
  createDefaultCameraSettings,
  createDefaultCinematicSettings,
  createDefaultConceptBrief,
  createDefaultCoverArtSettings,
  createDefaultEditingSettings,
  createDefaultLightingSettings,
  createDefaultOutputSettings,
  createDefaultPortraitSettings,
} from '../../data/defaults';
import type {
  CharacterProfile,
  NavSectionId,
  Preset,
  Project,
  ProjectDataSnapshot,
  PromptHistoryEntry,
  ReferenceAsset,
  UserPreferences,
} from '../../types/lightbox';

const DB_NAME = 'lightbox-studio-v1_1';
const DB_VERSION = 1;
const PREFS_KEY = 'lightbox-v1_1-prefs';

export interface SessionState {
  activeProjectId: string | null;
  activeSection: NavSectionId;
}

const DEFAULT_SESSION: SessionState = {
  activeProjectId: null,
  activeSection: 'dashboard',
};

export function hydrateSnapshot(raw?: Partial<ProjectDataSnapshot>): ProjectDataSnapshot {
  const workspace = raw?.workspace ?? 'portrait';
  const defCam = createDefaultCameraSettings();
  const defLight = createDefaultLightingSettings();
  const defArt = createDefaultArtDirection();
  const defPortrait = createDefaultPortraitSettings();
  const defCin = createDefaultCinematicSettings();
  const defCover = createDefaultCoverArtSettings();
  const defEdit = createDefaultEditingSettings();
  const defOut = createDefaultOutputSettings();
  const defConcept = createDefaultConceptBrief();

  return {
    workspace,
    concept: { ...defConcept, ...(raw?.concept ?? {}) },
    portrait: {
      ...defPortrait,
      ...(raw?.portrait ?? {}),
      preserveControls: {
        ...defPortrait.preserveControls,
        ...(raw?.portrait?.preserveControls ?? {}),
      },
      garments: {
        ...defPortrait.garments,
        ...(raw?.portrait?.garments ?? {}),
      },
    },
    cinematic: {
      ...defCin,
      ...(raw?.cinematic ?? {}),
      blocking: {
        ...defCin.blocking,
        ...(raw?.cinematic?.blocking ?? {}),
      },
    },
    coverArt: {
      ...defCover,
      ...(raw?.coverArt ?? {}),
      metaphor: {
        ...defCover.metaphor,
        ...(raw?.coverArt?.metaphor ?? {}),
      },
      hierarchy: {
        ...defCover.hierarchy,
        ...(raw?.coverArt?.hierarchy ?? {}),
      },
      typography: {
        ...defCover.typography,
        ...(raw?.coverArt?.typography ?? {}),
      },
    },
    camera: { ...defCam, ...(raw?.camera ?? {}) },
    lighting: {
      ...defLight,
      ...(raw?.lighting ?? {}),
      key: { ...defLight.key, ...(raw?.lighting?.key ?? {}) },
      fill: { ...defLight.fill, ...(raw?.lighting?.fill ?? {}) },
      rim: { ...defLight.rim, ...(raw?.lighting?.rim ?? {}) },
      backgroundLight: { ...defLight.backgroundLight, ...(raw?.lighting?.backgroundLight ?? {}) },
    },
    artDirection: { ...defArt, ...(raw?.artDirection ?? {}) },
    editing: {
      ...defEdit,
      ...(raw?.editing ?? {}),
      preservationLocks: {
        ...defEdit.preservationLocks,
        ...(raw?.editing?.preservationLocks ?? {}),
      },
    },
    characterAttachments: Array.isArray(raw?.characterAttachments)
      ? raw.characterAttachments
      : [],
    referenceAttachments: Array.isArray(raw?.referenceAttachments)
      ? raw.referenceAttachments
      : [],
    outputSettings: { ...defOut, ...(raw?.outputSettings ?? {}) },
  };
}

export function hydrateProject(raw: Partial<Project>): Project {
  const now = Date.now();
  const workspace = raw.workspace ?? raw.data?.workspace ?? 'portrait';
  return {
    id: raw.id || `proj-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: (raw.name ?? 'Untitled Project').trim() || 'Untitled Project',
    workspace,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    archived: Boolean(raw.archived),
    thumbnailDataUrl: raw.thumbnailDataUrl,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : now,
    data: hydrateSnapshot({ ...(raw.data ?? {}), workspace }),
    versions: Array.isArray(raw.versions)
      ? raw.versions.map((v) => ({
          ...v,
          snapshot: hydrateSnapshot(v.snapshot),
        }))
      : [],
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const stores = ['projects', 'characters', 'references', 'presets', 'history', 'session'];
      for (const name of stores) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name, { keyPath: 'id' });
        }
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putInStore<T extends { id: string }>(storeName: string, item: T): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op in unsupported environments
  }
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op
  }
}

async function clearStore(storeName: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful no-op
  }
}

// Projects
export async function listProjects(): Promise<Project[]> {
  const rows = await getAllFromStore<Project>('projects');
  return rows.map(hydrateProject).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveProject(project: Project): Promise<void> {
  await putInStore('projects', project);
}

export async function deleteProject(id: string): Promise<void> {
  await deleteFromStore('projects', id);
}

// Characters
export async function listCharacters(): Promise<CharacterProfile[]> {
  const rows = await getAllFromStore<CharacterProfile>('characters');
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveCharacter(char: CharacterProfile): Promise<void> {
  await putInStore('characters', char);
}

export async function deleteCharacter(id: string): Promise<void> {
  await deleteFromStore('characters', id);
}

// References
export async function listReferences(): Promise<ReferenceAsset[]> {
  const rows = await getAllFromStore<ReferenceAsset>('references');
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveReference(asset: ReferenceAsset): Promise<void> {
  await putInStore('references', asset);
}

export async function deleteReference(id: string): Promise<void> {
  await deleteFromStore('references', id);
}

// Custom Presets
export async function listCustomPresets(): Promise<Preset[]> {
  const rows = await getAllFromStore<Preset>('presets');
  return rows.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function saveCustomPreset(preset: Preset): Promise<void> {
  await putInStore('presets', preset);
}

export async function deleteCustomPreset(id: string): Promise<void> {
  await deleteFromStore('presets', id);
}

// Prompt History
export async function listHistory(): Promise<PromptHistoryEntry[]> {
  const rows = await getAllFromStore<PromptHistoryEntry>('history');
  return rows.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveHistoryEntry(entry: PromptHistoryEntry): Promise<void> {
  await putInStore('history', entry);
}

export async function clearHistory(): Promise<void> {
  await clearStore('history');
}

// Session persistence
export async function getSessionState(): Promise<SessionState> {
  try {
    const db = await openDatabase();
    const row = await new Promise<(SessionState & { id: string }) | undefined>((resolve, reject) => {
      const tx = db.transaction('session', 'readonly');
      const req = tx.objectStore('session').get('active-session');
      req.onsuccess = () => resolve(req.result as (SessionState & { id: string }) | undefined);
      req.onerror = () => reject(req.error);
    });
    return row
      ? { activeProjectId: row.activeProjectId, activeSection: row.activeSection }
      : DEFAULT_SESSION;
  } catch {
    return DEFAULT_SESSION;
  }
}

export async function saveSessionState(state: SessionState): Promise<void> {
  await putInStore('session', { id: 'active-session', ...state });
}

// Preferences (localStorage)
export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota/storage errors
  }
}

export async function clearAllStorage(): Promise<void> {
  await Promise.all([
    clearStore('projects'),
    clearStore('characters'),
    clearStore('references'),
    clearStore('presets'),
    clearStore('history'),
    clearStore('session'),
  ]);
}
