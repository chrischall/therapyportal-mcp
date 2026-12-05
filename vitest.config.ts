import { defineFleetConfig } from '@chrischall/mcp-utils/test/vitest';

// Coverage-enforced: `npm run test:coverage` fails on any regression below
// 100%. Genuinely-unreachable defensive branches are excluded inline with
// `/* v8 ignore next */`. The bare `npm test` stays coverage-free for fast
// local iteration.
export default defineFleetConfig({
  // Nested checkouts of this same repo (agent worktrees); `.claude/**` is in
  // the preset already. The default `include` is recursive, so without this
  // every test runs twice.
  exclude: ['**/worktrees/**'],
  coverage100: true,
});
