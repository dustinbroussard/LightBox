import assert from 'node:assert/strict';
import test from 'node:test';
import { createNewProject } from '../../data/defaults';
import { parseImportedJson } from '../import/importUtils';
import { composePrompt } from '../prompt-engine/promptEngine';
import {
  exportFullLibraryBackup,
  exportProjectAsJson,
  exportPromptAsTxt,
} from './exportUtils';

test('single project JSON export and import round-trip preserves settings', () => {
  const proj = createNewProject('Rainy Diner', 'cinematic');
  proj.data.cinematic.locationExample = 'Late-night diner booth';
  proj.data.camera.focalLength = '35mm';

  const json = exportProjectAsJson(proj);
  const parsed = parseImportedJson(json);
  assert.equal(parsed.kind, 'project');
  if (parsed.kind === 'project') {
    assert.equal(parsed.project.name, 'Rainy Diner');
    assert.equal(parsed.project.workspace, 'cinematic');
    assert.equal(parsed.project.data.cinematic.locationExample, 'Late-night diner booth');
    assert.equal(parsed.project.data.camera.focalLength, '35mm');
  }
});

test('full library backup export and import round-trip restores all collections', () => {
  const proj = createNewProject('Album Sleeve', 'cover-art');
  const json = exportFullLibraryBackup({
    projects: [proj],
    characters: [],
    references: [],
    customPresets: [],
    history: [],
  });
  const parsed = parseImportedJson(json);
  assert.equal(parsed.kind, 'library-backup');
  if (parsed.kind === 'library-backup') {
    assert.equal(parsed.projects.length, 1);
    assert.equal(parsed.projects[0].name, 'Album Sleeve');
  }
});

test('TXT export includes prompt and negative instructions cleanly', () => {
  const proj = createNewProject('Editorial Study', 'portrait');
  proj.data.portrait.subjectName = 'Maya';
  proj.data.outputSettings.negativeInstructions = 'blurry hands, harsh flash';
  const output = composePrompt(proj.data);
  const txt = exportPromptAsTxt(proj, output);
  assert.match(txt, /Project: Editorial Study/);
  assert.match(txt, /Maya/);
  assert.match(txt, /NEGATIVE INSTRUCTIONS/);
  assert.match(txt, /blurry hands, harsh flash/);
});

test('rejects invalid JSON and unknown schema safely', () => {
  assert.throws(() => parseImportedJson('{not-json'), /not valid JSON/);
  assert.throws(() => parseImportedJson('{"foo": 123}'), /not a valid LIGHTBOX/);
});
