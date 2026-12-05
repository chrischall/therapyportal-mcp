import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

// End-to-end boot guard: the npm bin and the .mcpb bundle (copied alone, with
// no node_modules) both answer initialize + tools/list. package.json `bin` is
// the bundle itself — the build is `tsc --noEmit` plus the bundler.
//
// The bridge path, with no credentials: the server lists the clients once at
// start (the context-group subject enum), and on the server path that would be
// a real sign-in to the live portal. On the bridge it relays to a browser that
// is not there and gives up within CLIENT_LIST_TIMEOUT_MS (5 s), touching no
// external network — the same environment the fleet confirm-gate lint boots in.
defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  bin: 'dist/bundle.js',
  minTools: 12, // a floor, never the exact count
  mustInclude: ['therapyportal_list_appointments', 'therapyportal_download_document', 'therapyportal_healthcheck'],
  blankEnv: ['THERAPYPORTAL_EMAIL', 'THERAPYPORTAL_PASSWORD'],
  env: {
    THERAPYPORTAL_PRACTICE: 'boottest00000',
    THERAPYPORTAL_TRANSPORT: 'fetchproxy',
    // Keep off the shared fleet concentrator port (37149).
    THERAPYPORTAL_WS_PORT: '39733',
  },
});
