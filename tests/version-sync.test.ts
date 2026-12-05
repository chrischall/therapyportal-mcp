import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkReleaseFiles, versionSyncTest } from '@chrischall/mcp-utils/test';
import { VERSION } from '../src/version.js';

const ROOT = join(import.meta.dirname, '..');
const readJson = (p: string) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

describe('version sync', () => {
  it('the VERSION the server reports matches package.json', () => {
    expect(VERSION).toBe(readJson('package.json').version);
  });

  it('every x-release-please-version marker in src matches package.json', () => {
    expect(versionSyncTest({ srcDir: join(ROOT, 'src'), pkgPath: join(ROOT, 'package.json') })).toEqual([]);
  });

  // Every version-bearing manifest equals package.json and is registered in
  // release-please's extra-files (else it drifts silently at the next release);
  // initial-version, when set, is 0.1.0.
  it('release-please registers and agrees with every file that carries the version', () => {
    expect(checkReleaseFiles({ root: ROOT, versionFiles: ['src/version.ts'] })).toEqual([]);
  });

  it('bumps the minor, not 1.0.0, on a breaking change before 1.0', () => {
    expect(readJson('release-please-config.json').packages['.']['bump-minor-pre-major']).toBe(true);
  });
});
