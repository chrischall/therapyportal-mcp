import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { CONFIRM_INJECTION_RULE } from '@chrischall/mcp-utils';
import { annotationProblems, checkManifestRoster, listRegisteredTools } from '@chrischall/mcp-utils/test';
import { TherapyPortalClient } from '../src/client.js';
import { registerHealthcheckTool } from '../src/tools/healthcheck.js';
import { registerAll, stubTransport } from './_tools.js';

const ROOT = join(import.meta.dirname, '..');

// The whole served surface, through a real MCP client — so this sees exactly
// what a host sees, including tools a registrar adds that a name scan would miss.
async function servedTools() {
  const client = new TherapyPortalClient({ transport: stubTransport });
  return listRegisteredTools((server) => {
    registerAll(server as never, client);
    registerHealthcheckTool(server, client, 'www.therapyportal.com/p/example777', {
      bridge: undefined,
      credentialsConfigured: true,
    });
  });
}

// The confirm-gated writes. Everything else is a read.
const WRITES = ['therapyportal_send_message', 'therapyportal_reply_message', 'therapyportal_upload_document'];

describe('tool annotations', () => {
  it('serves exactly the manifest.json roster, in both directions', async () => {
    expect(checkManifestRoster({ root: ROOT, registered: await servedTools() })).toEqual([]);
  });

  it('meets the fleet annotation contract (explicit read-only, open-world, destructive on writes)', async () => {
    expect(annotationProblems(await servedTools())).toEqual([]);
  });

  it('marks exactly the confirm-gated tools as writes', async () => {
    const writes = (await servedTools()).filter((t) => t.annotations?.readOnlyHint !== true).map((t) => t.name);
    expect(writes.sort()).toEqual([...WRITES].sort());
  });

  it('marks every write destructive, confirm-gated by token, with the injection rule', async () => {
    const tools = await servedTools();
    for (const name of WRITES) {
      const t = tools.find((x) => x.name === name);
      expect(t, name).toBeDefined();
      expect(t!.annotations?.destructiveHint, name).toBe(true);
      expect(Object.keys(t!.inputSchema?.properties ?? {}), name).toContain('confirmToken');
      expect(t!.description, name).toContain(CONFIRM_INJECTION_RULE);
    }
  });

  it('describes every tool and takes no boolean confirm input', async () => {
    for (const t of await servedTools()) {
      expect(t.description?.length ?? 0, t.name).toBeGreaterThan(40);
      expect(Object.keys(t.inputSchema?.properties ?? {}), t.name).not.toContain('confirm');
    }
  });
});
