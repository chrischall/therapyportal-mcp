import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SecretScrubber } from '../src/secrets.js';
import { createSessionCache } from '../src/session-cache.js';
import { ServerTransport, hashPassword } from '../src/transport-server.js';
import { loginPage, signedInPage } from './_tools.js';

const PASSWORD = 'synthetic-pass 1';
const EMAIL = 'parent@example.com';
const PRACTICE = 'example777';

let dir: string;
let file: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'tp-session-'));
  file = join(dir, 'session.json');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** A fake portal that counts sign-ins; `expired` makes the next data call 401. */
function portal(opts: { reject?: boolean } = {}) {
  const state = { logins: 0, expireNext: false, dataCookies: [] as string[], dataTnrac: [] as string[] };
  let signedIn = false;
  const fetchImpl = (async (input: string | URL, init?: RequestInit) => {
    const u = new URL(String(input));
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body = new URLSearchParams(typeof init?.body === 'string' ? init.body : '');
    if (u.pathname.endsWith('/login/')) {
      return new Response(loginPage(), { headers: { 'set-cookie': 'ASP.NET_SessionId=s1; Path=/' } });
    }
    if (u.pathname === '/portal/practice/login/processlogin.aspx') {
      state.logins += 1;
      if (opts.reject) return new Response(JSON.stringify({ IsSuccessful: false }));
      signedIn = true;
      return new Response(JSON.stringify({ IsSuccessful: true }), {
        headers: { 'set-cookie': `access-token=a${state.logins}; Path=/` },
      });
    }
    if (/^\/p\/[^/]+\/$/.test(u.pathname)) return new Response(signedIn ? signedInPage() : loginPage());
    if (u.pathname.startsWith('/portal/practice/')) {
      state.dataCookies.push(String(headers.Cookie ?? ''));
      state.dataTnrac.push(body.get('tnrac') ?? '');
      if (state.expireNext) {
        state.expireNext = false;
        return new Response('<title>Error | TherapyPortal</title>', { status: 401 });
      }
      return new Response('[]');
    }
    return new Response('nope', { status: 404 });
  }) as typeof fetch;
  return { fetchImpl, state };
}

function cacheEnv(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  return { THERAPYPORTAL_SESSION_FILE: file, ...extra };
}

function server(p: ReturnType<typeof portal>, over: { password?: string; env?: NodeJS.ProcessEnv } = {}) {
  const password = over.password ?? PASSWORD;
  const scrubber = new SecretScrubber();
  const persistence = createSessionCache({
    practice: PRACTICE,
    email: EMAIL,
    password,
    env: over.env ?? cacheEnv(),
  });
  const t = new ServerTransport({
    practice: PRACTICE,
    email: EMAIL,
    password,
    dob: undefined,
    scrubber,
    fetchImpl: p.fetchImpl,
    persistence,
  });
  return { t, scrubber };
}

describe('the sign-in survives a restart', () => {
  it('a second transport reuses the saved session without signing in', async () => {
    const p = portal();
    await server(p).t.call('x');
    expect(p.state.logins).toBe(1);

    // A restart: a fresh transport over the same cache file.
    const { t, scrubber } = server(p);
    await t.call('y');
    expect(p.state.logins).toBe(1);
    expect(p.state.dataCookies.at(-1)).toContain('access-token=a1');
    expect(p.state.dataTnrac.at(-1)).toBe('tok-abc');
    // The restored anti-forgery token is scrubbed like a freshly minted one.
    expect(scrubber.has('tok-abc')).toBe(true);
  });

  it('writes the cache 0600 and never the password or its hash', async () => {
    const p = portal();
    await server(p).t.call('x');
    const raw = readFileSync(file, 'utf8');
    expect(raw).not.toContain(PASSWORD);
    expect(raw).not.toContain(hashPassword(PASSWORD));
    expect(raw).not.toContain(EMAIL);
    expect(statSync(file).mode & 0o777).toBe(0o600);
  });

  it('signs in again when the restored session has expired, and saves the new one', async () => {
    const p = portal();
    await server(p).t.call('x');
    p.state.expireNext = true;
    await server(p).t.call('y');
    expect(p.state.logins).toBe(2);
    // The replacement is what the next restart restores.
    await server(p).t.call('z');
    expect(p.state.logins).toBe(2);
    expect(p.state.dataCookies.at(-1)).toContain('access-token=a2');
  });

  it('never restores a session minted with a different password', async () => {
    const p = portal();
    await server(p).t.call('x');
    await server(p, { password: 'a different one' }).t.call('y');
    expect(p.state.logins).toBe(2);
  });

  it('clears the cache when the portal rejects the credentials', async () => {
    const ok = portal();
    await server(ok).t.call('x');
    ok.state.expireNext = true;
    const bad = portal({ reject: true });
    bad.state.expireNext = true;
    // The restored session is refused, and the re-sign-in is rejected.
    await server(bad).t.call('y').catch(() => undefined);
    expect(bad.state.logins).toBe(1);
    expect(() => readFileSync(file, 'utf8')).toThrow();
  });

  it('is off with THERAPYPORTAL_SESSION_CACHE=false, and without credentials', () => {
    expect(
      createSessionCache({ practice: PRACTICE, email: EMAIL, password: PASSWORD, env: cacheEnv({ THERAPYPORTAL_SESSION_CACHE: 'false' }) }),
    ).toBeNull();
    expect(createSessionCache({ practice: PRACTICE, email: EMAIL, password: undefined, env: cacheEnv() })).toBeNull();
  });
});
