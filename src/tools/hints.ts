// Context-group hints, published on each tool as `_meta.mint` (the mcp-host
// context-groups contract). The vocabulary and shape come from mcp-utils'
// `/mint`; every TherapyPortal tool is in the `health` group.

import { mintMeta } from '@chrischall/mcp-utils/mint';

/** `_meta` for a TherapyPortal tool, e.g. `healthMeta('whats-due', { canonical: true })`. */
export const healthMeta = mintMeta('health');
