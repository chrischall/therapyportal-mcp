import {
  createEnvSessionCache,
  credentialBinding,
  reportCacheWriteFailure as cacheWriteReporter,
  type PersistedCookieSession,
  type SyncStatePersistence,
} from '@chrischall/mcp-utils/session';
import type { PageTokens } from './transport.js';

/**
 * What goes on disk. The live session holds a `CookieJar`, a class instance
 * that cannot be JSON round-tripped, so the stored form is the jar's rendered
 * `Cookie` header (`CookieJar.fromHeader` rebuilds it) plus the page tokens
 * every data call carries.
 */
export interface StoredSession {
  cookieHeader: string;
  tokens: PageTokens;
}

function isTokens(raw: unknown): raw is PageTokens {
  if (raw === null || typeof raw !== 'object') return false;
  const t = raw as Partial<PageTokens>;
  return (
    typeof t.tnrac === 'string' &&
    t.tnrac !== '' &&
    typeof t.tnv === 'string' &&
    typeof t.practiceId === 'string'
  );
}

/** Guard the stored envelope: a non-empty cookie header, the page tokens, and a login time. */
function isStored(raw: unknown): raw is PersistedCookieSession<StoredSession> {
  if (raw === null || typeof raw !== 'object') return false;
  const r = raw as Partial<PersistedCookieSession<StoredSession>>;
  if (typeof r.sessionAt !== 'number') return false;
  const s = r.session as Partial<StoredSession> | undefined;
  if (s === null || typeof s !== 'object') return false;
  // An empty header is not a session: restoring one would look signed in and
  // then fail every request until the expiry check caught it.
  return typeof s.cookieHeader === 'string' && s.cookieHeader !== '' && isTokens(s.tokens);
}

/** Options for {@link createSessionCache}. */
export interface SessionCacheOptions {
  /** The validated practice code: the same login at another practice is a different session. */
  practice: string;
  email: string | undefined;
  password: string | undefined;
  env?: NodeJS.ProcessEnv;
}

/**
 * The session cache, or `null` when it must not be used
 * (`THERAPYPORTAL_SESSION_CACHE=false`, or no email and password to bind to).
 * The file is `THERAPYPORTAL_SESSION_FILE`, else
 * `<MCP_DATA_DIR|HOME>/.therapyportal-mcp/session.json`, written 0600 in a 0700
 * directory.
 *
 * A sign-in is several requests, one of them a password post, so a server that
 * restarts often (an idle timeout, a scale-to-zero host) would otherwise sign in
 * on every start. With the cache, a restart reuses the saved session; an
 * expired one is caught on the first request (`isSignedOut`), which drops the
 * file, signs in again and saves the new session.
 *
 * The record is bound to the email, password and practice that minted it, so
 * changing any of them discards it. Only a salted digest of that binding is
 * written, never the email, the password or its hash. The session cookies and
 * page token ARE on disk in plaintext; set `THERAPYPORTAL_SESSION_CACHE=false`
 * on a shared or backed-up machine to keep the session in memory only.
 */
export function createSessionCache(
  opts: SessionCacheOptions,
): SyncStatePersistence<PersistedCookieSession<StoredSession>> | null {
  return createEnvSessionCache<PersistedCookieSession<StoredSession>>({
    envPrefix: 'THERAPYPORTAL',
    subdir: '.therapyportal-mcp',
    boundTo: credentialBinding('login', opts.email, opts.password, opts.practice),
    validate: (raw) => (isStored(raw) ? raw : null),
    ...(opts.env !== undefined ? { env: opts.env } : {}),
  });
}

/**
 * Report a cache write that failed (the manager's `onPersistError`). Not fatal:
 * the session can be signed in again from the credentials, so a lost write
 * costs the next start a sign-in rather than access. stderr only.
 */
export const reportCacheWriteFailure = cacheWriteReporter('therapyportal-mcp', { consequence: 'sign in again' });
