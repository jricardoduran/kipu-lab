# Kobalt Education · Local-first architecture demonstrator

[Open the demo](https://jricardoduran.github.io/kipu-lab/education-local/)

This is a browser-local architectural experiment, not a pedagogical effectiveness evaluation or a deployed student information system. The single HTML file includes the seven unmodified runtime modules from commit `ae624926beaa8e9f1ab6a65500fbb6bc9ac856cd`. The browser requires Web Crypto and IndexedDB, normally available under HTTPS or localhost. A downloaded standalone file has no external runtime dependency, although browser support for persistent storage under file:// varies. A service worker scoped to this directory is intended to cache the entry page for offline reopening after the initial online load; verify the cache status and test offline in your browser.

## Explore
1. Register a pseudonymous local profile. This is a local entity, not authenticated identity.
2. Write an observation and revise it. Both operations use native append-only binary trajectories.
3. Select a historical root cut. The child observations and topology are reconstructed at that exact cut; no historical data is rewritten.
4. Inspect the mounted trajectories (root, profiles, notebook, notes), native head and tables. The tree is derived from the actual trajectory using `consultaRuta`.
5. Export the latest binary K5B history or reopen the browser's IndexedDB store. The export is the whole latest root, even while viewing a historic cut.
6. Run all tests in an independent memory store.

## Architecture

The root is initialized by `transaccion` with two mounts, `perfiles` and `cuaderno`; the latter mounts `notas`. Native `api.asignar` creates profile and observation dimensions. A revision reuses its entity identity and appends an effect; historical reads are pinned by count and cutHash. The real `Nucleo.abrir` store uses IndexedDB and serializes appends via native compare-and-swap. No extra database stores a parallel copy of the current state. UI state (selected profile, selected note and view cut) is ephemeral. The byte counter is the root's native head size; the last write delta measures the increase in that root, not network payload.

The app makes no network requests to record or read user data. The initial web load and the service worker's page retrieval may use the network. Browser storage can be cleared or evicted; export before relying on it. Profiles are local aliases; they are not a security boundary. Use fictional information.

## Optional online cooperation (not implemented here)

A future Watchman relay can discover and route a declared public application contract to an authority without distributing server secrets to the client. A public HTML URL or hash identifies material but does not authenticate a request's sender: it is reproducible by another client. A publicly writable operation must therefore be intentionally public, bounded, validated, rate-limited and idempotent, with authority-side expected-head/CAS and explicit receipts. Protected writes require an independent authentication/authorization mechanism. Do not treat CORS or Referer as authentication. Offline requests must remain local until explicitly admitted; local history and remote admission are separate facts.

No Watchman endpoint, remote authority, PAO backend, real user registration, or online synchronization is connected to this demo.

## Verification
See [evidence.json](evidence.json) for the ten native core checks executed in an isolated ECMAScript environment with a memory store. The browser UI provides the same test suite; browser persistence, service worker behavior, and end-to-end deployment require separate browser verification. The fixture changed from 1,191 to 1,630 bytes after revising a note, with the previous bytes preserved exactly. These are fixture results, not general compression claims.
