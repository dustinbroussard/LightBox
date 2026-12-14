import type {
  ArtDirectionSettings,
  CameraSettings,
  CinematicSceneSettings,
  LightingSettings,
  OptionMeta,
  ReferenceCategory,
  ReferencePurpose,
} from '../types/lightbox';

export const SHOT_TYPE_OPTIONS: OptionMeta[] = [
  { value: 'extreme wide shot', label: 'Extreme wide shot', minLevel: 'beginner' },
  { value: 'wide establishing shot', label: 'Wide establishing shot', minLevel: 'beginner' },
  { value: 'full-body shot', label: 'Full-body shot', minLevel: 'beginner' },
  { value: 'medium-wide shot', label: 'Medium-wide shot', minLevel: 'beginner' },
  { value: 'cowboy shot', label: 'Cowboy shot', minLevel: 'advanced' },
  { value: 'medium shot', label: 'Medium shot', minLevel: 'beginner' },
  { value: 'medium close-up', label: 'Medium close-up', minLevel: 'beginner' },
  { value: 'close-up', label: 'Close-up', minLevel: 'beginner' },
  { value: 'extreme close-up', label: 'Extreme close-up', minLevel: 'advanced' },
  { value: 'over-the-shoulder shot', label: 'Over-the-shoulder shot', minLevel: 'advanced' },
  { value: 'two-shot', label: 'Two-shot', minLevel: 'beginner' },
  { value: 'group shot', label: 'Group shot', minLevel: 'beginner' },
  { value: 'point-of-view shot', label: 'Point-of-view shot', minLevel: 'advanced' },
  { value: 'insert shot', label: 'Insert shot', minLevel: 'expert' },
  { value: 'reaction shot', label: 'Reaction shot', minLevel: 'expert' },
  { value: 'detail shot', label: 'Detail shot', minLevel: 'advanced' },
];

export const CAMERA_ANGLE_OPTIONS: OptionMeta[] = [
  { value: 'eye-level', label: 'Eye-level', minLevel: 'beginner' },
  { value: 'low angle', label: 'Low angle', minLevel: 'beginner' },
  { value: 'high angle', label: 'High angle', minLevel: 'beginner' },
  { value: "bird's-eye view", label: "Bird's-eye view", minLevel: 'advanced' },
  { value: "worm's-eye view", label: "Worm's-eye view", minLevel: 'expert' },
  { value: 'dutch angle', label: 'Dutch angle', minLevel: 'advanced' },
  { value: 'three-quarter angle', label: 'Three-quarter angle', minLevel: 'beginner' },
  { value: 'profile', label: 'Profile', minLevel: 'beginner' },
  { value: 'front-facing', label: 'Front-facing', minLevel: 'beginner' },
  { value: 'rear view', label: 'Rear view', minLevel: 'advanced' },
  { value: 'overhead', label: 'Overhead', minLevel: 'advanced' },
  { value: 'ground-level', label: 'Ground-level', minLevel: 'expert' },
];

export const COMPOSITION_OPTIONS: OptionMeta[] = [
  { value: 'rule of thirds', label: 'Rule of thirds', guideId: 'rule-of-thirds', minLevel: 'beginner' },
  { value: 'centered composition', label: 'Centered composition', minLevel: 'beginner' },
  { value: 'symmetrical composition', label: 'Symmetrical composition', minLevel: 'beginner' },
  { value: 'asymmetrical composition', label: 'Asymmetrical composition', minLevel: 'advanced' },
  { value: 'golden-ratio-inspired composition', label: 'Golden-ratio-inspired composition', minLevel: 'expert' },
  { value: 'leading lines', label: 'Leading lines', guideId: 'leading-lines', minLevel: 'beginner' },
  { value: 'diagonal composition', label: 'Diagonal composition', minLevel: 'advanced' },
  { value: 'frame within a frame', label: 'Frame within a frame', minLevel: 'advanced' },
  { value: 'negative space', label: 'Negative space', guideId: 'negative-space', minLevel: 'beginner' },
  { value: 'layered foreground and background', label: 'Layered foreground & background', guideId: 'foreground-midground-background', minLevel: 'beginner' },
  { value: 'silhouette composition', label: 'Silhouette composition', minLevel: 'beginner' },
  { value: 'strong geometric composition', label: 'Strong geometric composition', minLevel: 'advanced' },
  { value: 'environmental portrait', label: 'Environmental portrait', minLevel: 'beginner' },
  { value: 'subject isolation', label: 'Subject isolation', minLevel: 'beginner' },
  { value: 'deep spatial composition', label: 'Deep spatial composition', minLevel: 'expert' },
];

export const FOCAL_POINT_OPTIONS: OptionMeta[] = [
  { value: 'face', label: 'Face' },
  { value: 'eyes', label: 'Eyes' },
  { value: 'full figure', label: 'Full figure' },
  { value: 'object or prop', label: 'Object or prop' },
  { value: 'environmental feature', label: 'Environmental feature' },
  { value: 'typography', label: 'Typography' },
  { value: 'overall scene', label: 'Overall scene' },
];

export const FOCAL_LENGTH_OPTIONS: OptionMeta[] = [
  { value: '14mm', label: '14mm', description: 'Ultra-wide spatial sweep', guideId: 'lens-focal-length', minLevel: 'expert' },
  { value: '16mm', label: '16mm', description: 'Expansive architectural wide', minLevel: 'expert' },
  { value: '20mm', label: '20mm', description: 'Dramatic wide scene', minLevel: 'advanced' },
  { value: '24mm', label: '24mm', description: 'Classic cinema/editorial wide', minLevel: 'beginner' },
  { value: '28mm', label: '28mm', description: 'Immersive street documentary', minLevel: 'advanced' },
  { value: '35mm', label: '35mm', description: 'Environmental storytelling staple', minLevel: 'beginner' },
  { value: '40mm', label: '40mm', description: 'Natural cinema standard', minLevel: 'expert' },
  { value: '50mm', label: '50mm', description: 'Natural human-eye proportion', minLevel: 'beginner' },
  { value: '58mm', label: '58mm', description: 'Classic mid-portrait prime', minLevel: 'expert' },
  { value: '70mm', label: '70mm', description: 'Versatile tight environmental', minLevel: 'advanced' },
  { value: '85mm', label: '85mm', description: 'Signature flattering portrait', minLevel: 'beginner' },
  { value: '100mm macro', label: '100mm macro', description: 'Close-detail & beauty clarity', minLevel: 'advanced' },
  { value: '105mm', label: '105mm', description: 'Tight studio portrait compression', minLevel: 'expert' },
  { value: '135mm', label: '135mm', description: 'Creamy telephoto isolation', minLevel: 'beginner' },
  { value: '200mm', label: '200mm', description: 'Strong telephoto background compression', minLevel: 'advanced' },
];

export const LENS_CHARACTER_OPTIONS: OptionMeta[] = [
  { value: 'wide-angle', label: 'Wide-angle', minLevel: 'beginner' },
  { value: 'standard', label: 'Standard', minLevel: 'beginner' },
  { value: 'portrait', label: 'Portrait', minLevel: 'beginner' },
  { value: 'telephoto', label: 'Telephoto', minLevel: 'beginner' },
  { value: 'macro', label: 'Macro', minLevel: 'advanced' },
  { value: 'anamorphic', label: 'Anamorphic', guideId: 'anamorphic-lenses', minLevel: 'advanced' },
  { value: 'vintage lens', label: 'Vintage lens', minLevel: 'advanced' },
  { value: 'soft-focus lens', label: 'Soft-focus lens', minLevel: 'expert' },
  { value: 'specialty or experimental lens', label: 'Specialty or experimental lens', minLevel: 'expert' },
];

export const APERTURE_OPTIONS: OptionMeta[] = [
  { value: 'f/1.2', label: 'f/1.2', guideId: 'aperture', minLevel: 'expert' },
  { value: 'f/1.4', label: 'f/1.4', guideId: 'aperture', minLevel: 'beginner' },
  { value: 'f/1.8', label: 'f/1.8', minLevel: 'beginner' },
  { value: 'f/2', label: 'f/2', minLevel: 'advanced' },
  { value: 'f/2.8', label: 'f/2.8', minLevel: 'beginner' },
  { value: 'f/4', label: 'f/4', minLevel: 'beginner' },
  { value: 'f/5.6', label: 'f/5.6', minLevel: 'advanced' },
  { value: 'f/8', label: 'f/8', minLevel: 'beginner' },
  { value: 'f/11', label: 'f/11', minLevel: 'advanced' },
  { value: 'f/16', label: 'f/16', minLevel: 'expert' },
];

export const DEPTH_OF_FIELD_OPTIONS: OptionMeta[] = [
  { value: 'extremely shallow', label: 'Extremely shallow', guideId: 'depth-of-field' },
  { value: 'shallow', label: 'Shallow', guideId: 'depth-of-field' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'deep', label: 'Deep' },
  { value: 'everything in focus', label: 'Everything in focus' },
];

export const FOCUS_BEHAVIOR_OPTIONS: OptionMeta[] = [
  { value: 'eyes sharply focused', label: 'Eyes sharply focused' },
  { value: 'face sharply focused', label: 'Face sharply focused' },
  { value: 'subject sharply focused', label: 'Subject sharply focused' },
  { value: 'foreground focused', label: 'Foreground focused' },
  { value: 'background focused', label: 'Background focused' },
  { value: 'selective focus', label: 'Selective focus' },
  { value: 'rack-focus-inspired visual separation', label: 'Rack-focus-inspired separation' },
];

export const PERSPECTIVE_OPTIONS: OptionMeta[] = [
  { value: 'wide-perspective distortion', label: 'Wide-perspective distortion', guideId: 'perspective-distortion' },
  { value: 'natural perspective', label: 'Natural perspective', guideId: 'camera-distance' },
  { value: 'compressed perspective', label: 'Compressed perspective', guideId: 'camera-distance' },
  { value: 'forced perspective', label: 'Forced perspective' },
  { value: 'environmental perspective', label: 'Environmental perspective' },
];

export const CAMERA_MOVEMENT_OPTIONS: OptionMeta[] = [
  { value: 'locked-off', label: 'Locked-off static stability' },
  { value: 'dolly-in impression', label: 'Dolly-in visual intimacy' },
  { value: 'dolly-out impression', label: 'Dolly-out revealing scale' },
  { value: 'tracking-shot impression', label: 'Tracking-shot lateral energy' },
  { value: 'handheld energy', label: 'Handheld documentary immediacy' },
  { value: 'steadicam smoothness', label: 'Steadicam fluid poise' },
  { value: 'pan or tilt impression', label: 'Pan or tilt compositional sweep' },
  { value: 'crane-shot perspective', label: 'Crane-shot elevated vantage' },
  { value: 'dynamic action framing', label: 'Dynamic action framing' },
];

export const ASPECT_RATIO_OPTIONS: OptionMeta[] = [
  { value: '1:1', label: '1:1 (Square)', description: 'Streaming cover art, social grid' },
  { value: '4:5', label: '4:5 (Portrait Editorial)', description: 'Magazine & portrait framing' },
  { value: '2:3', label: '2:3 (35mm Portrait)', description: 'Full-length fashion & posters' },
  { value: '3:2', label: '3:2 (35mm Landscape)', description: 'Classic still photography' },
  { value: '16:9', label: '16:9 (Widescreen)', description: 'Cinematic stills & video thumbs' },
  { value: '2.39:1', label: '2.39:1 (Anamorphic Scope)', description: 'Cinema widescreen' },
  { value: '3:1', label: '3:1 (Wide Banner)', description: 'Artist header banners' },
  { value: 'custom', label: 'Custom ratio' },
];

// Portrait catalogs
export const WARDROBE_STYLE_OPTIONS: OptionMeta[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'business', label: 'Business' },
  { value: 'formal', label: 'Formal' },
  { value: 'eveningwear', label: 'Eveningwear' },
  { value: 'editorial fashion', label: 'Editorial fashion' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'retro', label: 'Retro' },
  { value: 'streetwear', label: 'Streetwear' },
  { value: 'alternative', label: 'Alternative' },
  { value: 'bohemian', label: 'Bohemian' },
  { value: 'gothic', label: 'Gothic' },
  { value: 'rock and roll', label: 'Rock and roll' },
  { value: 'costume', label: 'Costume' },
  { value: 'period clothing', label: 'Period clothing' },
  { value: 'fantasy clothing', label: 'Fantasy clothing' },
  { value: 'custom', label: 'Custom description' },
];

export const PORTRAIT_POSE_OPTIONS: OptionMeta[] = [
  { value: 'standing', label: 'Standing' },
  { value: 'seated', label: 'Seated' },
  { value: 'walking', label: 'Walking' },
  { value: 'leaning', label: 'Leaning' },
  { value: 'reclining', label: 'Reclining' },
  { value: 'kneeling', label: 'Kneeling' },
  { value: 'dynamic movement', label: 'Dynamic movement' },
  { value: 'looking toward camera', label: 'Looking toward camera' },
  { value: 'looking away', label: 'Looking away' },
  { value: 'over-the-shoulder pose', label: 'Over-the-shoulder pose' },
  { value: 'hands on hips', label: 'Hands on hips' },
  { value: 'arms crossed', label: 'Arms crossed' },
  { value: 'hands interacting with objects', label: 'Hands interacting with objects' },
  { value: 'custom', label: 'Custom pose' },
];

export const PORTRAIT_POSTURE_OPTIONS: OptionMeta[] = [
  { value: 'relaxed', label: 'Relaxed' },
  { value: 'confident', label: 'Confident' },
  { value: 'powerful', label: 'Powerful' },
  { value: 'elegant', label: 'Elegant' },
  { value: 'natural', label: 'Natural' },
  { value: 'vulnerable', label: 'Vulnerable' },
  { value: 'defiant', label: 'Defiant' },
  { value: 'athletic', label: 'Athletic' },
  { value: 'dramatic', label: 'Dramatic' },
];

export const EXPRESSION_OPTIONS: OptionMeta[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'subtle smile', label: 'Subtle smile' },
  { value: 'genuine smile', label: 'Genuine smile' },
  { value: 'serious', label: 'Serious' },
  { value: 'confident', label: 'Confident' },
  { value: 'intense', label: 'Intense' },
  { value: 'thoughtful', label: 'Thoughtful' },
  { value: 'melancholy', label: 'Melancholy' },
  { value: 'angry', label: 'Angry' },
  { value: 'playful', label: 'Playful' },
  { value: 'seductive', label: 'Seductive' },
  { value: 'mysterious', label: 'Mysterious' },
  { value: 'vulnerable', label: 'Vulnerable' },
  { value: 'custom', label: 'Custom expression' },
];

export const PORTRAIT_STYLE_OPTIONS: OptionMeta[] = [
  { value: 'professional headshot', label: 'Professional headshot' },
  { value: 'editorial portrait', label: 'Editorial portrait' },
  { value: 'fashion campaign', label: 'Fashion campaign' },
  { value: 'beauty photography', label: 'Beauty photography' },
  { value: 'commercial portrait', label: 'Commercial portrait' },
  { value: 'fine-art portrait', label: 'Fine-art portrait' },
  { value: 'cinematic character portrait', label: 'Cinematic character portrait' },
  { value: 'environmental portrait', label: 'Environmental portrait' },
  { value: 'vintage film portrait', label: 'Vintage film portrait' },
  { value: 'documentary portrait', label: 'Documentary portrait' },
  { value: 'glamour photography', label: 'Glamour photography' },
];

// Cinematic catalogs
export const LOCATION_CATEGORIES: {
  value: string;
  label: string;
  examples: string[];
}[] = [
  { value: 'urban', label: 'Urban', examples: ['Rain-slick alley', 'Subway platform', 'Neon storefront street', 'Concrete rooftop'] },
  { value: 'suburban', label: 'Suburban', examples: ['Quiet cul-de-sac at dusk', 'Corner gas station', 'Backyard porch'] },
  { value: 'rural', label: 'Rural', examples: ['Gravel country road', 'Timber barn interior', 'Fallow wheat field'] },
  { value: 'industrial', label: 'Industrial', examples: ['Steel foundry floor', 'Freight rail yard', 'Brick warehouse'] },
  { value: 'domestic', label: 'Domestic', examples: ['Sunlit kitchen table', 'Cluttered study', 'Dimly lit hallway'] },
  { value: 'commercial', label: 'Commercial', examples: ['Late-night diner booth', 'Smoky jazz bar', 'Motel lobby'] },
  { value: 'wilderness', label: 'Wilderness', examples: ['Alpine ridge', 'Misty river gorge', 'Tundra expanse'] },
  { value: 'coastal', label: 'Coastal', examples: ['Foggy basalt sea cliffs', 'Weathered wooden pier', 'Stormy shoreline'] },
  { value: 'desert', label: 'Desert', examples: ['Red rock canyon', 'Saline salt flats', 'Isolated desert highway'] },
  { value: 'forest', label: 'Forest', examples: ['Old-growth redwood grove', 'Birch woods in mist', 'Cypress bayou'] },
  { value: 'mountain', label: 'Mountain', examples: ['Snowy pass', 'Switchback overlook', 'Stone cabin'] },
  { value: 'roadside', label: 'Roadside', examples: ['Neon motel sign', 'Empty highway shoulder', 'Rest stop'] },
  { value: 'abandoned', label: 'Abandoned', examples: ['Overgrown theater', 'Peeling conservatory', 'Rusting factory'] },
  { value: 'historical', label: 'Historical', examples: ['1920s train station', '19th-century apothecary', 'Cobblestone square'] },
  { value: 'futuristic', label: 'Futuristic', examples: ['Orbital observation deck', 'Brutalist transit atrium', 'Clean research lab'] },
  { value: 'fantasy', label: 'Fantasy', examples: ['Candlelit stone archive', 'Mossy ruins', 'Mist-shrouded causeway'] },
  { value: 'surreal', label: 'Surreal', examples: ['Mirror-like flooded room', 'Floating staircase', 'Endless salt horizon'] },
  { value: 'other', label: 'Other', examples: ['Custom setting'] },
];

export const CINEMATIC_TIME_OPTIONS: OptionMeta[] = [
  { value: 'dawn', label: 'Dawn' },
  { value: 'morning', label: 'Morning' },
  { value: 'midday', label: 'Midday' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'golden hour', label: 'Golden hour' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'blue hour', label: 'Blue hour' },
  { value: 'twilight', label: 'Twilight' },
  { value: 'night', label: 'Night' },
  { value: 'deep night', label: 'Deep night' },
  { value: 'interior with no visible time', label: 'Interior with no visible time' },
];

export const CINEMATIC_WEATHER_OPTIONS: OptionMeta[] = [
  { value: 'clear', label: 'Clear' },
  { value: 'overcast', label: 'Overcast' },
  { value: 'light rain', label: 'Light rain' },
  { value: 'heavy rain', label: 'Heavy rain' },
  { value: 'thunderstorm', label: 'Thunderstorm' },
  { value: 'fog', label: 'Fog' },
  { value: 'mist', label: 'Mist' },
  { value: 'snow', label: 'Snow' },
  { value: 'wind', label: 'Wind' },
  { value: 'hazy sunlight', label: 'Hazy sunlight' },
  { value: 'dust storm', label: 'Dust storm' },
  { value: 'custom', label: 'Custom weather' },
];

export const CINEMATIC_SHOT_LANGUAGE_OPTIONS: OptionMeta[] = [
  { value: 'establishing shot', label: 'Establishing shot' },
  { value: 'master shot', label: 'Master shot' },
  { value: 'two-shot', label: 'Two-shot' },
  { value: 'three-shot', label: 'Three-shot' },
  { value: 'group composition', label: 'Group composition' },
  { value: 'over-the-shoulder dialogue frame', label: 'Over-the-shoulder dialogue frame' },
  { value: 'reverse-angle composition', label: 'Reverse-angle composition' },
  { value: 'point-of-view frame', label: 'Point-of-view frame' },
  { value: 'insert detail', label: 'Insert detail' },
  { value: 'reaction frame', label: 'Reaction frame' },
  { value: 'hero shot', label: 'Hero shot' },
  { value: 'environmental character shot', label: 'Environmental character shot' },
];

export const FOREGROUND_BLOCKING_ELEMENTS: OptionMeta[] = [
  { value: 'objects', label: 'Foreground objects' },
  { value: 'obstacles', label: 'Visual obstacles' },
  { value: 'silhouettes', label: 'Foreground silhouettes' },
  { value: 'out-of-focus elements', label: 'Out-of-focus elements' },
  { value: 'framing elements', label: 'Architectural/natural framing' },
];

export interface CinematicStylePresetDef {
  id: string;
  name: string;
  description: string;
  cinematicPatch: Partial<CinematicSceneSettings>;
  cameraPatch?: Partial<CameraSettings>;
  lightingPatch?: Partial<LightingSettings>;
  artPatch?: Partial<ArtDirectionSettings>;
}

export const CINEMATIC_STYLE_PRESETS: CinematicStylePresetDef[] = [
  {
    id: 'hollywood-realism',
    name: 'Hollywood dramatic realism',
    description: 'Clean anamorphic scope, motivated practicals, rich natural skin tones.',
    cinematicPatch: {
      atmosphereDescriptors: ['deep layered composition', 'environmental storytelling'],
      filmCharacteristics: ['anamorphic character', 'soft highlight roll-off'],
    },
    cameraPatch: { focalLength: '40mm', lensCharacter: 'anamorphic', aspectRatio: '2.39:1' },
    lightingPatch: { presetId: 'three-point-studio', ratio: '4:1' },
  },
  {
    id: 'neo-noir',
    name: 'Neo-noir',
    description: 'Wet reflections, sodium/neon contrast, deep shadows, tense framing.',
    cinematicPatch: {
      atmosphereDescriptors: ['rain-slick surfaces', 'dense shadows', 'reflections'],
      filmCharacteristics: ['anamorphic character', 'deep blacks'],
    },
    cameraPatch: { focalLength: '35mm', aperture: 'f/2', aspectRatio: '2.39:1' },
    lightingPatch: { presetId: 'neon-lit-environment', ratio: '8:1' },
    artPatch: { palettePreset: 'teal and orange', moods: ['mysterious', 'tense'] },
  },
  {
    id: 'classic-film-noir',
    name: 'Classic film noir',
    description: 'High-contrast silver monochrome, venetian shadow slashes, smoke.',
    cinematicPatch: {
      atmosphereDescriptors: ['strong silhouettes', 'dense shadows', 'smoke-filled space'],
      filmCharacteristics: ['fine film grain', 'deep blacks'],
    },
    artPatch: { palettePreset: 'monochrome', monochromeTreatment: 'high-contrast silver gelatin', moods: ['mysterious', 'threatening'] },
    lightingPatch: { presetId: 'dramatic-film-noir', ratio: '8:1' },
  },
  {
    id: 'southern-gothic',
    name: 'Southern Gothic',
    description: 'Humid haze, aged timber, brooding warm-to-shadow stillness.',
    cinematicPatch: {
      atmosphereDescriptors: ['hazy depth', 'dust-filled sunlight', 'environmental storytelling'],
      filmCharacteristics: ['vintage film texture', 'muted color'],
    },
    artPatch: { palettePreset: 'warm earth tones', moods: ['melancholy', 'mysterious'] },
  },
  {
    id: 'psychological-thriller',
    name: 'Psychological thriller',
    description: 'Isolated framing, glass reflections, clinical cool contrast.',
    cinematicPatch: {
      atmosphereDescriptors: ['isolated subject', 'glass or window framing', 'negative space'],
      filmCharacteristics: ['bleach-bypass-inspired contrast'],
    },
    artPatch: { palettePreset: 'desaturated cinematic', moods: ['tense', 'alienating'] },
  },
  {
    id: 'crime-drama',
    name: 'Crime drama',
    description: 'Grounded handheld documentary energy with harsh practical fixtures.',
    cinematicPatch: {
      atmosphereDescriptors: ['foreground framing', 'dense shadows'],
      filmCharacteristics: ['naturalistic film image', 'fine film grain'],
    },
    cameraPatch: { cameraMovementImpression: 'handheld energy', focalLength: '35mm' },
  },
  {
    id: 'romantic-drama',
    name: 'Romantic drama',
    description: 'Warm golden backlight, soft highlight roll-off, intimate close distance.',
    cinematicPatch: {
      atmosphereDescriptors: ['hazy depth', 'dust-filled sunlight'],
      filmCharacteristics: ['soft highlight roll-off', 'gentle bloom'],
    },
    artPatch: { palettePreset: 'warm earth tones', moods: ['romantic', 'intimate'] },
  },
  {
    id: 'horror',
    name: 'Horror',
    description: 'Oppressive negative space, unlit corners, unsettling architectural angles.',
    cinematicPatch: {
      atmosphereDescriptors: ['empty space and isolation', 'dense shadows', 'dutch angle'],
      filmCharacteristics: ['deep blacks', 'heavy film grain'],
    },
    artPatch: { moods: ['threatening', 'oppressive'] },
  },
  {
    id: 'sci-fi',
    name: 'Science fiction',
    description: 'Geometric brutalism, cool atmospheric beams, crisp anamorphic highlights.',
    cinematicPatch: {
      atmosphereDescriptors: ['deep layered composition', 'symmetry'],
      filmCharacteristics: ['anamorphic character', 'rich saturated color'],
    },
    artPatch: { palettePreset: 'cool blue', moods: ['alienating', 'mysterious'] },
  },
  {
    id: 'fantasy',
    name: 'Fantasy',
    description: 'Volumetric light shafts, mythic layered landscapes, rich painterly depth.',
    cinematicPatch: {
      atmosphereDescriptors: ['hazy depth', 'atmospheric perspective', 'deep layered composition'],
      filmCharacteristics: ['soft highlight roll-off'],
    },
    artPatch: { moods: ['dreamlike', 'triumphant'] },
  },
  {
    id: 'western',
    name: 'Western',
    description: 'Vast horizon negative space, harsh sun contrast, dust in backlight.',
    cinematicPatch: {
      atmosphereDescriptors: ['dust-filled sunlight', 'negative space', 'strong silhouettes'],
      filmCharacteristics: ['vintage film texture'],
    },
    cameraPatch: { focalLength: '24mm', aspectRatio: '2.39:1' },
  },
  {
    id: 'period-drama',
    name: 'Period drama',
    description: 'Candlelit & window-lit naturalism with painterly organic textures.',
    cinematicPatch: {
      atmosphereDescriptors: ['foreground framing', 'hazy depth'],
      filmCharacteristics: ['naturalistic film image', 'soft highlight roll-off'],
    },
    lightingPatch: { presetId: 'soft-window-light' },
  },
  {
    id: 'historical-epic',
    name: 'Historical epic',
    description: 'Grand wide-scale blocking, misty depth, monumental low-angle vantage.',
    cinematicPatch: {
      atmosphereDescriptors: ['deep layered composition', 'atmospheric perspective'],
      filmCharacteristics: ['anamorphic character'],
    },
  },
  {
    id: 'documentary-realism',
    name: 'Documentary realism',
    description: 'Unstaged available light, 35mm eye-level immediacy.',
    cinematicPatch: {
      atmosphereDescriptors: ['environmental storytelling'],
      filmCharacteristics: ['naturalistic film image'],
    },
    lightingPatch: { presetId: 'natural-documentary' },
  },
  {
    id: 'indie-film',
    name: 'Independent film',
    description: 'Intimate framing, natural grain, muted nostalgic color palette.',
    cinematicPatch: {
      atmosphereDescriptors: ['deliberate asymmetry', 'isolated subject'],
      filmCharacteristics: ['fine film grain', 'muted color'],
    },
    artPatch: { palettePreset: 'muted vintage' },
  },
  {
    id: 'music-video',
    name: 'Music video',
    description: 'Bold dual-tone concert/neon color contrast and dynamic angles.',
    cinematicPatch: {
      atmosphereDescriptors: ['strong silhouettes', 'reflections'],
      filmCharacteristics: ['halation', 'rich saturated color'],
    },
  },
  {
    id: 'dream-sequence',
    name: 'Dream sequence',
    description: 'Soft bloom, halation, pastel highlights, surreal spatial stillness.',
    cinematicPatch: {
      atmosphereDescriptors: ['hazy depth', 'reflections'],
      filmCharacteristics: ['halation', 'gentle bloom'],
    },
    artPatch: { moods: ['dreamlike', 'surreal'], palettePreset: 'faded pastel' },
  },
  {
    id: 'surreal-fantasy',
    name: 'Surreal fantasy',
    description: 'Impossible geometry, mirror horizons, symbolic visual contrast.',
    cinematicPatch: {
      atmosphereDescriptors: ['symmetry', 'empty space and isolation'],
      filmCharacteristics: ['rich saturated color'],
    },
    artPatch: { moods: ['surreal', 'mysterious'] },
  },
  {
    id: 'post-apocalyptic',
    name: 'Post-apocalyptic',
    description: 'Overcast dusty desolation, bleached contrast, weathered materials.',
    cinematicPatch: {
      atmosphereDescriptors: ['hazy depth', 'empty space and isolation'],
      filmCharacteristics: ['bleach-bypass-inspired contrast', 'heavy film grain'],
    },
    artPatch: { palettePreset: 'desaturated cinematic' },
  },
  {
    id: 'retro-futurism',
    name: 'Retro-futurism',
    description: '1970s analog sci-fi warmth, tungsten accents, halation.',
    cinematicPatch: {
      atmosphereDescriptors: ['strong leading lines', 'symmetry'],
      filmCharacteristics: ['vintage film texture', 'halation'],
    },
  },
  {
    id: 'pulp-cinema',
    name: 'Pulp cinema',
    description: 'Rich saturated Kodachrome hues, punchy tungsten-vs-cyan contrast.',
    cinematicPatch: {
      atmosphereDescriptors: ['dutch angle', 'dense shadows'],
      filmCharacteristics: ['rich saturated color', 'subtle vignette'],
    },
  },
];

export const CINEMATIC_ATMOSPHERE_OPTIONS: OptionMeta[] = [
  { value: 'deep layered composition', label: 'Deep layered composition' },
  { value: 'foreground framing', label: 'Foreground framing' },
  { value: 'strong silhouettes', label: 'Strong silhouettes' },
  { value: 'negative space', label: 'Negative space' },
  { value: 'isolated subject', label: 'Isolated subject' },
  { value: 'symmetry', label: 'Symmetry' },
  { value: 'deliberate asymmetry', label: 'Deliberate asymmetry' },
  { value: 'strong leading lines', label: 'Strong leading lines' },
  { value: 'dutch angle', label: 'Dutch angle' },
  { value: 'environmental storytelling', label: 'Environmental storytelling' },
  { value: 'hazy depth', label: 'Hazy depth' },
  { value: 'atmospheric perspective', label: 'Atmospheric perspective' },
  { value: 'reflections', label: 'Reflections' },
  { value: 'glass or window framing', label: 'Glass or window framing' },
  { value: 'rain-slick surfaces', label: 'Rain-slick surfaces' },
  { value: 'smoke-filled space', label: 'Smoke-filled space' },
  { value: 'dust-filled sunlight', label: 'Dust-filled sunlight' },
  { value: 'dense shadows', label: 'Dense shadows' },
  { value: 'empty space and isolation', label: 'Empty space and isolation' },
];

export const FILM_CHARACTERISTICS_OPTIONS: OptionMeta[] = [
  { value: 'anamorphic character', label: 'Anamorphic character', guideId: 'anamorphic-lenses' },
  { value: 'spherical lens character', label: 'Spherical lens character' },
  { value: 'naturalistic film image', label: 'Naturalistic film image' },
  { value: 'vintage film texture', label: 'Vintage film texture' },
  { value: 'fine film grain', label: 'Fine film grain', guideId: 'film-grain' },
  { value: 'heavy film grain', label: 'Heavy film grain', guideId: 'film-grain' },
  { value: 'halation', label: 'Halation', guideId: 'halation' },
  { value: 'gentle bloom', label: 'Gentle bloom', guideId: 'bloom' },
  { value: 'chromatic aberration', label: 'Chromatic aberration' },
  { value: 'subtle vignette', label: 'Subtle vignette' },
  { value: 'bleach-bypass-inspired contrast', label: 'Bleach-bypass-inspired contrast' },
  { value: 'soft highlight roll-off', label: 'Soft highlight roll-off' },
  { value: 'deep blacks', label: 'Deep blacks' },
  { value: 'muted color', label: 'Muted color' },
  { value: 'rich saturated color', label: 'Rich saturated color' },
];

// Cover Art catalogs
export const ARTWORK_PURPOSE_OPTIONS: OptionMeta[] = [
  { value: 'single cover', label: 'Single cover' },
  { value: 'EP cover', label: 'EP cover' },
  { value: 'album cover', label: 'Album cover' },
  { value: 'deluxe edition', label: 'Deluxe edition' },
  { value: 'compilation', label: 'Compilation' },
  { value: 'playlist artwork', label: 'Playlist artwork' },
  { value: 'promotional poster', label: 'Promotional poster' },
  { value: 'artist portrait', label: 'Artist portrait' },
  { value: 'character artwork', label: 'Character artwork' },
  { value: 'tour artwork', label: 'Tour artwork' },
  { value: 'music-video thumbnail', label: 'Music-video thumbnail' },
  { value: 'other', label: 'Other' },
];

export const COVER_ASPECT_RATIOS: {
  value: string;
  label: string;
  useCase: string;
  w: number;
  h: number;
}[] = [
  { value: '1:1', label: 'Square 1:1', useCase: 'Standard streaming single, EP & album artwork (3000×3000px).', w: 1, h: 1 },
  { value: '4:5', label: 'Portrait 4:5', useCase: 'Social promotional announcements & vertical editorial cards.', w: 4, h: 5 },
  { value: '2:3', label: 'Portrait 2:3', useCase: 'Tour posters, vinyl insert prints & vertical flyers.', w: 2, h: 3 },
  { value: '3:2', label: 'Landscape 3:2', useCase: 'Gatefold vinyl photography & press kits.', w: 3, h: 2 },
  { value: '16:9', label: 'Widescreen 16:9', useCase: 'Music-video thumbnails, YouTube & desktop headers.', w: 16, h: 9 },
  { value: '3:1', label: 'Wide banner 3:1', useCase: 'Streaming artist profile banners & stage backdrops.', w: 3, h: 1 },
  { value: 'custom', label: 'Custom aspect ratio', useCase: 'Enter your own custom ratio or pixel dimensions.', w: 1, h: 1 },
];

export const COVER_CONCEPT_APPROACHES: OptionMeta[] = [
  { value: 'literal interpretation', label: 'Literal interpretation' },
  { value: 'visual metaphor', label: 'Visual metaphor' },
  { value: 'narrative scene', label: 'Narrative scene' },
  { value: 'character-driven artwork', label: 'Character-driven artwork' },
  { value: 'symbolic composition', label: 'Symbolic composition' },
  { value: 'atmospheric imagery', label: 'Atmospheric imagery' },
  { value: 'abstract artwork', label: 'Abstract artwork' },
  { value: 'surreal imagery', label: 'Surreal imagery' },
  { value: 'collage', label: 'Collage' },
  { value: 'minimalist design', label: 'Minimalist design' },
  { value: 'illustrated cover', label: 'Illustrated cover' },
  { value: 'photographic cover', label: 'Photographic cover' },
  { value: 'typographic cover', label: 'Typographic cover' },
];

export const COVER_VISUAL_STYLES: OptionMeta[] = [
  { value: 'photorealistic album photography', label: 'Photorealistic album photography' },
  { value: 'cinematic album artwork', label: 'Cinematic album artwork' },
  { value: 'fine-art photography', label: 'Fine-art photography' },
  { value: 'vintage analog photography', label: 'Vintage analog photography' },
  { value: 'classic rock cover', label: 'Classic rock cover' },
  { value: 'blues album artwork', label: 'Blues album artwork' },
  { value: 'soul and R&B', label: 'Soul & R&B' },
  { value: 'funk and psychedelic', label: 'Funk & psychedelic' },
  { value: 'Southern Gothic', label: 'Southern Gothic' },
  { value: 'Americana', label: 'Americana' },
  { value: 'country and western', label: 'Country & western' },
  { value: 'jazz', label: 'Jazz' },
  { value: 'electronic', label: 'Electronic' },
  { value: 'hip-hop', label: 'Hip-hop' },
  { value: 'punk', label: 'Punk' },
  { value: 'metal', label: 'Metal' },
  { value: 'indie alternative', label: 'Indie alternative' },
  { value: 'graphic novel', label: 'Graphic novel' },
  { value: 'illustrated', label: 'Illustrated' },
  { value: 'collage', label: 'Collage' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'surrealist', label: 'Surrealist' },
  { value: 'retro-futurist', label: 'Retro-futurist' },
  { value: 'custom', label: 'Custom style' },
];

export const TYPOGRAPHY_STYLES: OptionMeta[] = [
  { value: 'serif', label: 'Serif' },
  { value: 'sans serif', label: 'Sans serif' },
  { value: 'slab serif', label: 'Slab serif' },
  { value: 'script', label: 'Script' },
  { value: 'handwritten', label: 'Handwritten' },
  { value: 'gothic', label: 'Gothic' },
  { value: 'Art Deco', label: 'Art Deco' },
  { value: 'psychedelic', label: 'Psychedelic' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'distressed', label: 'Distressed' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'retro', label: 'Retro' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'experimental', label: 'Experimental' },
  { value: 'custom', label: 'Custom' },
];

export const TYPOGRAPHY_PLACEMENTS: OptionMeta[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'center', label: 'Center' },
  { value: 'upper left', label: 'Upper left' },
  { value: 'upper right', label: 'Upper right' },
  { value: 'lower left', label: 'Lower left' },
  { value: 'lower right', label: 'Lower right' },
  { value: 'integrated into the environment', label: 'Integrated into environment' },
  { value: 'custom', label: 'Custom placement' },
];

export const TYPOGRAPHY_TREATMENTS: OptionMeta[] = [
  { value: 'clean', label: 'Clean' },
  { value: 'embossed', label: 'Embossed' },
  { value: 'metallic', label: 'Metallic' },
  { value: 'neon', label: 'Neon' },
  { value: 'distressed', label: 'Distressed' },
  { value: 'painted', label: 'Painted' },
  { value: 'engraved', label: 'Engraved' },
  { value: 'printed', label: 'Printed' },
  { value: 'handwritten', label: 'Handwritten' },
  { value: 'decorative', label: 'Decorative' },
  { value: 'minimal', label: 'Minimal' },
];

// Art Direction catalogs
export const MOOD_OPTIONS: OptionMeta[] = [
  { value: 'joyful', label: 'Joyful' },
  { value: 'romantic', label: 'Romantic' },
  { value: 'melancholy', label: 'Melancholy' },
  { value: 'nostalgic', label: 'Nostalgic' },
  { value: 'mysterious', label: 'Mysterious' },
  { value: 'threatening', label: 'Threatening' },
  { value: 'tense', label: 'Tense' },
  { value: 'dreamlike', label: 'Dreamlike' },
  { value: 'peaceful', label: 'Peaceful' },
  { value: 'lonely', label: 'Lonely' },
  { value: 'defiant', label: 'Defiant' },
  { value: 'triumphant', label: 'Triumphant' },
  { value: 'vulnerable', label: 'Vulnerable' },
  { value: 'intimate', label: 'Intimate' },
  { value: 'alienating', label: 'Alienating' },
  { value: 'oppressive', label: 'Oppressive' },
  { value: 'hopeful', label: 'Hopeful' },
  { value: 'tragic', label: 'Tragic' },
  { value: 'surreal', label: 'Surreal' },
  { value: 'other', label: 'Other' },
];

export const PALETTE_PRESETS: OptionMeta[] = [
  { value: 'warm earth tones', label: 'Warm earth tones' },
  { value: 'cool blue', label: 'Cool blue' },
  { value: 'teal and orange', label: 'Teal and orange' },
  { value: 'black and gold', label: 'Black and gold' },
  { value: 'burgundy and cream', label: 'Burgundy and cream' },
  { value: 'muted vintage', label: 'Muted vintage' },
  { value: 'faded pastel', label: 'Faded pastel' },
  { value: 'high saturation', label: 'High saturation' },
  { value: 'desaturated cinematic', label: 'Desaturated cinematic' },
  { value: 'neon', label: 'Neon' },
  { value: 'monochrome', label: 'Monochrome' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'custom', label: 'Custom palette' },
];

export const VISUAL_MEDIUM_OPTIONS: OptionMeta[] = [
  { value: 'photorealistic', label: 'Photorealistic' },
  { value: 'cinematic realism', label: 'Cinematic realism' },
  { value: 'editorial photography', label: 'Editorial photography' },
  { value: 'documentary photography', label: 'Documentary photography' },
  { value: 'fine-art photography', label: 'Fine-art photography' },
  { value: 'vintage analog', label: 'Vintage analog' },
  { value: 'painterly realism', label: 'Painterly realism' },
  { value: 'oil painting', label: 'Oil painting' },
  { value: 'watercolor', label: 'Watercolor' },
  { value: 'ink illustration', label: 'Ink illustration' },
  { value: 'graphic novel', label: 'Graphic novel' },
  { value: 'comic-book art', label: 'Comic-book art' },
  { value: 'digital illustration', label: 'Digital illustration' },
  { value: '3D-rendered', label: '3D-rendered' },
  { value: 'surrealist', label: 'Surrealist' },
  { value: 'expressionist', label: 'Expressionist' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'collage', label: 'Collage' },
  { value: 'mixed media', label: 'Mixed media' },
  { value: 'custom', label: 'Custom medium' },
];

export const TEXTURE_FINISH_OPTIONS: OptionMeta[] = [
  { value: 'smooth', label: 'Smooth' },
  { value: 'matte', label: 'Matte' },
  { value: 'glossy', label: 'Glossy' },
  { value: 'grainy', label: 'Grainy' },
  { value: 'weathered', label: 'Weathered' },
  { value: 'distressed', label: 'Distressed' },
  { value: 'filmic', label: 'Filmic' },
  { value: 'soft', label: 'Soft' },
  { value: 'crisp', label: 'Crisp' },
  { value: 'gritty', label: 'Gritty' },
  { value: 'organic', label: 'Organic' },
  { value: 'metallic', label: 'Metallic' },
  { value: 'reflective', label: 'Reflective' },
  { value: 'textured', label: 'Textured' },
  { value: 'vintage print', label: 'Vintage print' },
  { value: 'paper grain', label: 'Paper grain' },
  { value: 'canvas texture', label: 'Canvas texture' },
];

// Editing & Reference catalogs
export const EDITING_OPERATION_OPTIONS: OptionMeta[] = [
  { value: 'replace clothing', label: 'Replace clothing' },
  { value: 'change background', label: 'Change background' },
  { value: 'change environment', label: 'Change environment' },
  { value: 'change lighting', label: 'Change lighting' },
  { value: 'change camera angle', label: 'Change camera angle' },
  { value: 'change pose', label: 'Change pose' },
  { value: 'adjust color', label: 'Adjust color' },
  { value: 'improve image clarity', label: 'Improve image clarity' },
  { value: 'refine composition', label: 'Refine composition' },
  { value: 'add an object', label: 'Add an object' },
  { value: 'remove an object', label: 'Remove an object' },
  { value: 'change visual style', label: 'Change visual style' },
  { value: 'add typography', label: 'Add typography' },
  { value: 'other custom edit', label: 'Other custom edit' },
];

export const REFERENCE_CATEGORIES: { value: ReferenceCategory; label: string }[] = [
  { value: 'characters', label: 'Characters' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'camera-composition', label: 'Camera & Composition' },
  { value: 'locations', label: 'Locations' },
  { value: 'props', label: 'Props' },
  { value: 'color-palettes', label: 'Color Palettes' },
  { value: 'artwork', label: 'Artwork' },
  { value: 'general', label: 'General Inspiration' },
];

export const REFERENCE_PURPOSES: {
  value: ReferencePurpose;
  label: string;
  phrase: string;
}[] = [
  { value: 'identity', label: 'Identity reference', phrase: 'supplies subject facial identity and likeness' },
  { value: 'face', label: 'Face reference', phrase: 'supplies facial features and expression geometry' },
  { value: 'clothing', label: 'Clothing reference', phrase: 'supplies wardrobe, garments, and fabric styling' },
  { value: 'pose', label: 'Pose reference', phrase: 'supplies body posture and limb placement' },
  { value: 'composition', label: 'Composition reference', phrase: 'supplies framing layout and visual hierarchy' },
  { value: 'lighting', label: 'Lighting reference', phrase: 'supplies light direction, contrast, and shadow mood' },
  { value: 'environment', label: 'Environment reference', phrase: 'supplies location setting and background architecture' },
  { value: 'color', label: 'Color reference', phrase: 'supplies color palette and tonal grading' },
  { value: 'object', label: 'Object reference', phrase: 'supplies key prop or symbolic object appearance' },
  { value: 'general', label: 'General inspiration', phrase: 'provides general visual mood and inspiration' },
];
