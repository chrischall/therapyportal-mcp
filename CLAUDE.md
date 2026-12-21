# CLAUDE.md — therapyportal-mcp

MCP for TherapyPortal (the TherapyNotes client portal): reads and downloads, plus three
confirm-gated writes (send a message, reply, upload a file for a document). Two transports:
a server-side sign-in (`src/transport-server.ts`, the default when an email and
password are set) and the fetchproxy browser bridge (`src/transport-fetchproxy.ts`).

## Things that are true of this repo

- **Every data call needs `portalpractice` = the NUMERIC `PracticeID`**, not the URL's
  practice code. Without it the portal answers 404 "Page Not Found", which looks exactly
  like a wrong path. `tnrac` and `tnv` ride along too; `src/transport.ts` explains.
- **The anonymous practice page looks almost like the signed-in one.** Signed in means a
  `TNRAC` input AND a `userInfo` with an `"ID"`; `parsePageTokens` checks both.
- **Never retry a sign-in.** A rejected password or DOB is a `PermanentTransportError`,
  cached by the session manager. The DOB check locks after a few wrong dates.
- **The server-side sign-in is saved across restarts** (`src/session-cache.ts`): the jar's
  `Cookie` header and page tokens, 0600 under `MCP_DATA_DIR`/`HOME`, bound to a salted digest of
  email + password + practice. A restored TNRAC goes to the scrubber like a fresh one. A
  signed-out answer drops the file before the re-sign-in. `THERAPYPORTAL_SESSION_CACHE=false`
  keeps it in memory.
- **The client record is sensitive.** `document/getpatientsforportaluser` returns the full
  demographic file (address, SSN field, notes). Tools project an allowlist on every rung.
- **Fixtures are synthetic.** Nothing captured from the owner's account goes into
  `tests/` — `git grep` any real value before committing.
- **Message thread shapes are unverified** (the owner's inbox was empty), so the message
  tools pass the payload through. Project them once a real thread has been seen.
- **Writes go through `transport.send`, never `call`.** `call` is the read path and may
  replay (fetchproxy re-reads TNRAC and retries a 401; the server transport's
  `withSession` re-signs-in and replays). `send` posts once: fetchproxy re-reads the page
  first, the server uses `ensure()` and on a signed-out answer `invalidate()`s and returns it.
- **The write shapes are unverified on the wire** (derived from the portal JS; no send was
  ever made). The settings/topics/assigned-clinician lookups were verified live.
- **Uploads are three calls:** segments to `/app/common/files/FileSegmentReceiver.ashx`
  (`transport.uploadSegment`, cookies only, no page fields), then
  `document/stageduploadvalidation`, then the submit. Only the submit uses `sendOnce`. The
  guid and `DocumentDate` are minted in `execute`; the gate binds the file's SHA-256.
- **An upload has three sources, exactly one per call** (`file_path` | `inline` | `blob_key`),
  all vetted alike: `vetUploadName` + `vetUploadBytes` mirror what `vetUploadFile` does on
  disk (allowlist, no `.doc`, 25 MB, magic bytes). Hosted (mcp-utils' `isHostedEnv`: `MCP_DATA_DIR`
  or `MCP_BLOB_BASE_URL`), `file_path` is refused with `hostedPathRefusal`, never an ENOENT.
- **The upload slot is its own read-only tool** (`therapyportal_upload_slot`), not a mode of
  the upload: `defineWrite` sends every call of a write through the confirm gate, and minting
  a URL sends nothing. It mints with the extension's SENT MIME, so the blob's type always
  matches what the portal is told.
- **A `blob_key` is read twice and deleted once.** `plan` reads it with `store.get` (preview
  and confirmed call alike; the gate binds its SHA-256, so a re-PUT object is
  `DRAFT_CHANGED`); `execute` deletes it only after a confirmed submit. A throw keeps it, an
  `unknown` submit keeps it (`blobKept`), and a failed delete is `blobDeleteError`. Not
  `BlobStore.consume`: that reads and deletes in one call, and the read here belongs to `plan`.
- **Nothing that needs a signature.** `PatientSignatureRequired` is refused; signature
  endpoints, form filling and payments are deliberately not implemented.
- **`.doc` is refused**: mcp-utils' magic-byte check cannot verify OLE2, and `vetUploadFile`
  fails closed. `.docx` is vetted as `application/zip` and sent with its Office MIME type.
- **A result payload key named `note` collides with the untrusted envelope** (the payload gets
  nested under `data`). Use another key.
- **The clients are listed once at start** (`loadClientDirectory`, bounded 5 s, null on any
  failure) for the `client` subject enum on the two canonical reads. On the server path
  that is a sign-in at boot; on the bridge with no browser it delays `tools/list` by the
  bound. The boot test runs on the bridge so it never signs in to the live portal.
- **`therapyportal_list_appointments` takes a date range; `therapyportal_list_documents` does
  not.** Paperwork has only a sent date, no due date, so ranging it would hide open forms.
  The decisions are recorded in `tests/hints.test.ts`.
- **Writes take `_meta` straight through `defineWrite`** (`healthMeta` from `src/tools/hints.ts`,
  which is mcp-utils' `mintMeta('health')`). No `registerTool` patching.
- **The bridge port is left unset unless `THERAPYPORTAL_WS_PORT` overrides it**, so
  `@fetchproxy/server` applies `FETCHPROXY_WS_PORT ?? 37149`. Never pass 37149 explicitly
  (not in code, not in `.mcp.json`): an explicit port defeats the fleet-wide override.
- Logs go to stderr only (stdout is JSON-RPC).

Fleet-wide conventions (release flow, version-carrying files, registry limits) live in
`chrischall/workflows` `docs/fleet-conventions.md`; this file carries only what is true of this repo.
