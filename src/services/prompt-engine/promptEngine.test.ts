import assert from 'node:assert/strict';
import test from 'node:test';
import { createDefaultSnapshot } from '../../data/defaults';
import type { CharacterProfile, PromptVersion, ReferenceAsset } from '../../types/lightbox';
import { detectPromptConflicts } from './conflictDetector';
import { comparePromptVersions, composePrompt } from './promptEngine';

test('never invents unselected camera or lighting attributes when snapshot is blank', () => {
  const snap = createDefaultSnapshot('portrait');
  const out = composePrompt(snap);
  assert.equal(out.sections.length, 0);
  assert.equal(out.promptText, '');
  assert.equal(out.negativeText, '');
});

test('portrait prompt preserves identity locks, wardrobe, and numbered reference attribution', () => {
  const snap = createDefaultSnapshot('portrait');
  snap.portrait.subjectName = 'Elena';
  snap.portrait.hairColor = 'auburn';
  snap.portrait.preserveIdentity = true;
  snap.portrait.preserveControls.face = true;
  snap.portrait.preserveControls.tattoos = true;
  snap.portrait.garments.jacketOrCoat = 'tailored charcoal wool coat';
  snap.portrait.expression = 'confident';

  const char: CharacterProfile = {
    id: 'char-1',
    name: 'Elena Vance',
    shortDescription: 'Architectural photographer in her thirties',
    facialCharacteristics: 'sharp jawline',
    hair: 'auburn bob',
    eyes: 'hazel',
    complexion: 'freckled warm olive',
    buildAndProportions: '',
    distinctiveFeatures: 'small scar near left brow',
    tattoosAndMarks: '',
    typicalClothing: 'black turtleneck',
    accessories: '',
    personality: '',
    typicalExpression: 'calm',
    postureAndDemeanor: '',
    visualStyle: '',
    preferredPalette: '',
    continuityNotes: 'keep brow scar consistent',
    essentialTraits: ['hazel eyes', 'brow scar'],
    referenceIds: [],
    createdAt: 1,
    updatedAt: 1,
  };
  snap.characterAttachments = [
    {
      characterId: 'char-1',
      overrideClothing: 'tailored emerald blazer',
      overrideExpression: '',
      overridePose: '',
      overrideNotes: '',
    },
  ];

  const ref: ReferenceAsset = {
    id: 'ref-1',
    title: 'Elena Headshot',
    description: '',
    tags: [],
    projectId: null,
    category: 'characters',
    notes: '',
    fileName: 'elena.png',
    mimeType: 'image/png',
    dataUrl: 'data:image/png;base64,AA==',
    createdAt: 1,
  };
  snap.referenceAttachments = [
    { referenceId: 'ref-1', purpose: 'identity', customNotes: 'match nose bridge' },
  ];

  const out = composePrompt(snap, { characters: [char], references: [ref] });
  assert.match(out.promptText, /Elena Vance/);
  assert.match(out.promptText, /tailored emerald blazer/);
  assert.match(out.promptText, /Strictly preserve exact facial identity and tattoos and exact placement/);
  assert.match(out.promptText, /Reference 1 \("Elena Headshot"\) supplies subject facial identity and likeness — match nose bridge/);
});

test('cover art typography toggles between exact quoted text and clean negative space reservation', () => {
  const snap = createDefaultSnapshot('cover-art');
  snap.coverArt.artworkPurpose = 'album cover';
  snap.coverArt.typography.artistName = 'Midnight Choir';
  snap.coverArt.typography.releaseTitle = 'Glass Harbor';
  snap.coverArt.typography.placement = 'top';
  snap.coverArt.typography.style = 'serif';
  snap.coverArt.typography.exactTextRenderingRequired = false;

  const noTextOut = composePrompt(snap);
  assert.match(noTextOut.promptText, /reserved for later external typography layout/);
  assert.doesNotMatch(noTextOut.promptText, /Render exact legible typography/);

  snap.coverArt.typography.exactTextRenderingRequired = true;
  const exactTextOut = composePrompt(snap);
  assert.match(exactTextOut.promptText, /Render exact legible typography featuring artist name "Midnight Choir" and release title "Glass Harbor"/);
});

test('cinematic scene includes spatial blocking planes and conflict detector resolves conflicts', () => {
  const snap = createDefaultSnapshot('cinematic');
  snap.cinematic.locationCategory = 'urban';
  snap.cinematic.locationExample = 'Rain-slick neon alley';
  snap.cinematic.blocking.foregroundElements = ['silhouettes'];
  snap.cinematic.blocking.midgroundPrimary = 'lone detective';
  snap.cinematic.blocking.backgroundArchitecture = 'elevated steel train trestle';
  snap.camera.aperture = 'f/1.4';
  snap.camera.depthOfField = 'everything in focus';

  const out = composePrompt(snap);
  assert.match(out.promptText, /Foreground: silhouettes/);
  assert.match(out.promptText, /Midground: primary subject \(lone detective\)/);
  assert.match(out.promptText, /Background: elevated steel train trestle/);

  const conflicts = detectPromptConflicts(snap);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].id, 'wide-aperture-vs-deep-dof');
  const resolved = conflicts[0].resolve(snap);
  assert.equal(detectPromptConflicts(resolved).length, 0);
});

test('comparePromptVersions surfaces changed settings and prompt diff lines', () => {
  const snapA = createDefaultSnapshot('portrait');
  snapA.camera.focalLength = '50mm';
  const outA = composePrompt(snapA);

  const snapB = createDefaultSnapshot('portrait');
  snapB.camera.focalLength = '85mm';
  const outB = composePrompt(snapB);

  const vA: PromptVersion = {
    id: 'v1',
    label: '50mm Test',
    createdAt: 1,
    renderedPrompt: outA.promptText,
    renderedNegative: '',
    snapshot: snapA,
  };
  const vB: PromptVersion = {
    id: 'v2',
    label: '85mm Test',
    createdAt: 2,
    renderedPrompt: outB.promptText,
    renderedNegative: '',
    snapshot: snapB,
  };

  const diff = comparePromptVersions(vA, vB);
  assert.equal(diff.changedSettings[0].area, 'Focal Length');
  assert.equal(diff.changedSettings[0].from, '50mm');
  assert.equal(diff.changedSettings[0].to, '85mm');
  assert.ok(diff.promptDiff.some((d) => d.type === 'removed' && d.text.includes('50mm')));
  assert.ok(diff.promptDiff.some((d) => d.type === 'added' && d.text.includes('85mm')));
});
