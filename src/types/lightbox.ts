export type WorkspaceType = 'portrait' | 'cinematic' | 'cover-art';

export type NavSectionId =
  | 'dashboard'
  | 'portrait'
  | 'cinematic'
  | 'cover-art'
  | 'art-direction'
  | 'characters'
  | 'references'
  | 'presets'
  | 'guide'
  | 'history'
  | 'settings';

export type ComplexityMode = 'beginner' | 'advanced' | 'expert';
export type PromptDetailLevel = 'concise' | 'standard' | 'detailed' | 'technical';
export type PromptProfileId = 'neutral' | 'openai' | 'nano-banana' | 'custom';
export type StudioTheme = 'dark' | 'amoled' | 'light';
export type StudioAccent = 'green' | 'blue' | 'red' | 'purple' | 'orange' | 'gold' | 'old-gold';

export type ReferencePurpose =
  | 'identity'
  | 'face'
  | 'clothing'
  | 'pose'
  | 'composition'
  | 'lighting'
  | 'environment'
  | 'color'
  | 'object'
  | 'general';

export type ReferenceCategory =
  | 'characters'
  | 'clothing'
  | 'lighting'
  | 'camera-composition'
  | 'locations'
  | 'props'
  | 'color-palettes'
  | 'artwork'
  | 'general';

export interface ReferenceAsset {
  id: string;
  title: string;
  description: string;
  tags: string[];
  projectId: string | null;
  category: ReferenceCategory;
  notes: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  createdAt: number;
}

export interface ProjectReferenceAttachment {
  referenceId: string;
  purpose: ReferencePurpose;
  customNotes: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  shortDescription: string;
  facialCharacteristics: string;
  hair: string;
  eyes: string;
  complexion: string;
  buildAndProportions: string;
  distinctiveFeatures: string;
  tattoosAndMarks: string;
  typicalClothing: string;
  accessories: string;
  personality: string;
  typicalExpression: string;
  postureAndDemeanor: string;
  visualStyle: string;
  preferredPalette: string;
  continuityNotes: string;
  essentialTraits: string[];
  referenceIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ProjectCharacterOverride {
  characterId: string;
  overrideClothing: string;
  overrideExpression: string;
  overridePose: string;
  overrideNotes: string;
}

export interface ConceptApproach {
  id: string;
  approachType:
    | 'literal'
    | 'symbolic'
    | 'character-driven'
    | 'narrative'
    | 'abstract'
    | 'surreal';
  title: string;
  description: string;
}

export interface ConceptBrief {
  enabled: boolean;
  songOrConceptTitle: string;
  artistOrCreator: string;
  genre: string;
  mood: string;
  emotionalTone: string;
  intendedAudience: string;
  storyPremise: string;
  mainSubject: string;
  setting: string;
  importantObjectsOrSymbols: string;
  memorablePhrases: string;
  visualIdeasImagined: string;
  imageryToAvoid: string;
  destination: string;
  // Music-specific optional fields
  isMusicConcept: boolean;
  musicalGenre: string;
  instrumentation: string;
  energyLevel: string;
  emotionalArc: string;
  narratorPerspective: string;
  recurringLyricalImagery: string;
  centralTheme: string;
  referenceLyricsOrNotes: string;
  visualConcept: string;
  approaches: ConceptApproach[];
  activeApproachId: string | null;
}

export interface CameraSettings {
  shotType: string;
  customShotDescription: string;
  cameraAngle: string;
  customAngleDescription: string;
  compositions: string[];
  focalPoint: string;
  compositionNotes: string;
  focalLength: string;
  lensCharacter: string;
  customLensDescription: string;
  aperture: string;
  depthOfField: string;
  focusBehavior: string;
  cameraToSubjectDistance: string;
  cameraHeight: string;
  subjectToBackgroundDistance: string;
  perspectiveType: string;
  cameraMovementImpression: string;
  aspectRatio: string;
  customAspectRatio: string;
}

export interface LightingComponentKey {
  present: boolean;
  direction: string;
  intensity: number;
  hardness: string;
  colorTemperature: string;
}

export interface LightingComponentFill {
  present: boolean;
  direction: string;
  intensity: number;
  softness: string;
  colorTemperature: string;
}

export interface LightingComponentRim {
  present: boolean;
  position: string;
  intensity: number;
  color: string;
  edgeDefinition: string;
}

export interface LightingComponentBackground {
  present: boolean;
  intensity: number;
  color: string;
  style: string;
}

export interface LightingSettings {
  presetId: string;
  qualities: string[];
  directions: string[];
  key: LightingComponentKey;
  fill: LightingComponentFill;
  rim: LightingComponentRim;
  backgroundLight: LightingComponentBackground;
  practicalLights: string[];
  practicalNotes: string;
  ratio: string;
  customRatio: string;
  shadowDensity: string;
  colorTemperature: string;
  customKelvin: number;
  modifiers: string[];
  atmosphericEffects: string[];
  atmosphericIntensity: 'subtle' | 'moderate' | 'strong' | 'extreme' | '';
  lightingNotes: string;
}

export interface ArtDirectionSettings {
  moods: string[];
  customMood: string;
  dominantColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  warmCoolBalance: string;
  saturation: string;
  contrast: string;
  colorSeparation: string;
  monochromeTreatment: string;
  palettePreset: string;
  visualMedium: string;
  customMedium: string;
  textures: string[];
  visualReferencesDescription: string;
}

export interface PortraitSettings {
  subjectName: string;
  subjectDescription: string;
  ageRange: string;
  facialCharacteristics: string;
  hairColor: string;
  hairTexture: string;
  hairLength: string;
  eyeColor: string;
  skinToneAndUndertones: string;
  distinctiveFeatures: string;
  tattoos: string;
  scarsOrMarks: string;
  otherIdentityDetails: string;
  preserveIdentity: boolean;
  preserveControls: {
    face: boolean;
    complexion: boolean;
    hair: boolean;
    eyes: boolean;
    tattoos: boolean;
    bodyProportions: boolean;
    distinctiveMarks: boolean;
    accessories: boolean;
    clothing: boolean;
    background: boolean;
  };
  wardrobeStyle: string;
  customWardrobeStyle: string;
  garments: {
    top: string;
    bottom: string;
    dressOrGown: string;
    jacketOrCoat: string;
    footwear: string;
    accessories: string;
    fabric: string;
    texture: string;
    fit: string;
    color: string;
    pattern: string;
  };
  outfitReferenceNotes: string;
  pose: string;
  posture: string;
  customPoseDescription: string;
  expression: string;
  customExpression: string;
  portraitStyle: string;
}

export interface CinematicSceneSettings {
  stylePresetId: string;
  sceneTitle: string;
  narrativePurpose: string;
  whatIsHappening: string;
  happenedBefore: string;
  aboutToHappen: string;
  viewerEmotion: string;
  primarySubject: string;
  secondarySubjects: string;
  mainAction: string;
  importantObjects: string;
  environmentalDetails: string;
  visualSymbolism: string;
  sceneNotes: string;
  locationCategory: string;
  locationExample: string;
  customLocation: string;
  timeOfDay: string;
  weather: string;
  customWeather: string;
  seasonAndConditions: string;
  blocking: {
    foregroundElements: string[];
    foregroundNotes: string;
    midgroundPrimary: string;
    midgroundSecondary: string;
    midgroundAction: string;
    midgroundObjects: string;
    backgroundArchitecture: string;
    backgroundLandscape: string;
    backgroundLighting: string;
    backgroundDetails: string;
    distantFigures: string;
    atmosphericElements: string;
    characterCount: string;
    framePosition: string;
    distanceBetweenSubjects: string;
    relativeScale: string;
    bodyOrientation: string;
    gazeDirection: string;
    subjectInteraction: string;
    subjectToCameraRelation: string;
    manualBlockingNotes: string;
  };
  cinematicShotLanguage: string;
  atmosphereDescriptors: string[];
  filmCharacteristics: string[];
}

export interface CoverArtSettings {
  artworkPurpose: string;
  customPurpose: string;
  aspectRatio: string;
  customAspectRatio: string;
  outputDimensions: string;
  conceptApproach: string;
  visualStyle: string;
  customVisualStyle: string;
  metaphor: {
    centralMetaphor: string;
    mainSymbolicObject: string;
    secondarySymbols: string[];
    newSymbolInput: string;
    visualContrast: string;
    environmentalSymbolism: string;
    hiddenDetails: string;
    recurringMotifs: string;
    emotionalMessage: string;
    immediatelyNoticeable: string;
    discoverLater: string;
  };
  hierarchy: {
    mainFocalPoint: string;
    secondaryFocalPoint: string;
    subjectPlacement: string;
    titlePlacement: string;
    artistNamePlacement: string;
    negativeSpaceAllocation: string;
    visualHierarchyNotes: string;
    readingOrder: string;
    thumbnailReadability: string;
    safeTextZones: string;
    edgeMarginsAndBleed: string;
  };
  typography: {
    style: string;
    customStyle: string;
    artistName: string;
    releaseTitle: string;
    subtitle: string;
    trackTitle: string;
    volumeOrEdition: string;
    additionalText: string;
    explicitLabel: boolean;
    customText: string;
    placement: string;
    customPlacement: string;
    treatment: string;
    exactTextRenderingRequired: boolean;
  };
}

export interface EditingSettings {
  enabled: boolean;
  operations: string[];
  customEditInstruction: string;
  whatShouldChange: string;
  whatMustRemainUnchanged: string;
  consistentDetailsNote: string;
  preservationLocks: {
    facialIdentity: boolean;
    recognizableFeatures: boolean;
    complexionAndUndertones: boolean;
    hairDetails: boolean;
    eyeColor: boolean;
    tattoosPlacement: boolean;
    bodyProportions: boolean;
    existingAccessories: boolean;
    clothingUnlessChanged: boolean;
    backgroundUnlessChanged: boolean;
    imageFraming: boolean;
    allUnrequestedDetails: boolean;
  };
}

export interface OutputSettings {
  detailLevel: PromptDetailLevel;
  profile: PromptProfileId;
  customProfilePrefix: string;
  customProfileSuffix: string;
  negativeInstructions: string;
  manualOverrideText: string | null;
  ignoredConflictIds: string[];
}

export interface ProjectDataSnapshot {
  workspace: WorkspaceType;
  concept: ConceptBrief;
  portrait: PortraitSettings;
  cinematic: CinematicSceneSettings;
  coverArt: CoverArtSettings;
  camera: CameraSettings;
  lighting: LightingSettings;
  artDirection: ArtDirectionSettings;
  editing: EditingSettings;
  characterAttachments: ProjectCharacterOverride[];
  referenceAttachments: ProjectReferenceAttachment[];
  outputSettings: OutputSettings;
}

export interface PromptVersion {
  id: string;
  label: string;
  createdAt: number;
  renderedPrompt: string;
  renderedNegative: string;
  snapshot: ProjectDataSnapshot;
}

export interface Project {
  id: string;
  name: string;
  workspace: WorkspaceType;
  tags: string[];
  archived: boolean;
  thumbnailDataUrl?: string;
  createdAt: number;
  updatedAt: number;
  data: ProjectDataSnapshot;
  versions: PromptVersion[];
}

export interface Preset {
  id: string;
  name: string;
  workspace: WorkspaceType;
  category: string;
  description: string;
  isBuiltIn: boolean;
  createdAt?: number;
  patch: Partial<{
    portrait: Partial<PortraitSettings>;
    cinematic: Partial<CinematicSceneSettings>;
    coverArt: Partial<CoverArtSettings>;
    camera: Partial<CameraSettings>;
    lighting: Partial<LightingSettings>;
    artDirection: Partial<ArtDirectionSettings>;
  }>;
}

export interface UserPreferences {
  complexityMode: ComplexityMode;
  defaultDetailLevel: PromptDetailLevel;
  defaultProfile: PromptProfileId;
  theme: StudioTheme;
  accent: StudioAccent;
  previewPanelOpen: boolean;
}

export interface PromptHistoryEntry {
  id: string;
  createdAt: number;
  projectId: string;
  projectName: string;
  workspace: WorkspaceType;
  detailLevel: PromptDetailLevel;
  profile: PromptProfileId;
  promptText: string;
  negativeText: string;
}

export interface GuideEntry {
  id: string;
  term: string;
  category:
    | 'Camera & Optics'
    | 'Lighting'
    | 'Composition & Framing'
    | 'Color & Film'
    | 'Cover Art & Design';
  plainExplanation: string;
  visualEffect: string;
  whenToUse: string;
  promptAppearance: string;
  exampleFragment: string;
}

export interface OptionMeta {
  value: string;
  label: string;
  description?: string;
  guideId?: string;
  minLevel?: ComplexityMode;
}

export interface ConflictWarning {
  id: string;
  title: string;
  description: string;
  resolutionLabel: string;
  resolve: (data: ProjectDataSnapshot) => ProjectDataSnapshot;
}

export interface PromptSectionBlock {
  id: string;
  title: string;
  text: string;
}

export interface GeneratedPromptOutput {
  sections: PromptSectionBlock[];
  promptText: string;
  negativeText: string;
  completeText: string;
  wordCount: number;
  charCount: number;
}
