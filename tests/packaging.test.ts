import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkPackaging } from '@chrischall/mcp-utils/test';

const ROOT = join(import.meta.dirname, '..');
const read = (p: string) => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as Record<string, unknown>;

describe('packaging', () => {
  // repository.url (provenance), public access, `files` (an npm-sourced
  // mcp-host registration reads the published tarball, so a missing mint.yaml
  // or skills/ is silently absent), the plugin's mcpServers, the server.json
  // 100-char description, and the manifest schema.
  it('meets the fleet publish-time invariants', () => {
    expect(checkPackaging({ root: ROOT, requireFiles: ['server.json', '.claude-plugin'] })).toEqual([]);
  });

  it('publishes the scoped name', () => {
    expect(read('package.json').name).toBe('@chrischall/therapyportal-mcp');
  });

  it('points the plugin at the skills directory', () => {
    expect(read('.claude-plugin/plugin.json').skills).toBe('./skills/');
  });
});
