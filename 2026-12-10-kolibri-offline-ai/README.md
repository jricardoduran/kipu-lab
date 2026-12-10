# Kipu — independent research in response to Kolibri offline AI

10 December 2026. These independent experiments explore overlap between Kipu's existing trajectory architecture and the publicly documented needs in [Kolibri ecosystem #51](https://github.com/learningequality/kolibri-ecosystem/issues/51). Not official Learning Equality work, no claim of endorsement or resolution of their production issues. We respect their existing mechanisms and contribution guidelines; no upstream issue or PR was opened.

Four self-contained HTML files use the already-public Kipu Síntesis 1.0.0 runtime in `../01-sintesis-recursiva`. Each uses its real API, not a simulated binary. Fixtures are synthetic. Browser-native Web Crypto requires a secure context; no network calls by the demos, no persistence beyond the run. Download an HTML or open on GitHub Pages if deployed. Test logic was executed in an isolated ECMAScript host using UTF-8, clone and SHA-256 adapters (SHA-256 known-vector test); browser rendering and actual Web Crypto execution were not independently verified in that host.

| Demo | Relevant issue | Checks | Limit |
|---|---|---:|---|
| [Incremental artifact acquisition](01-transfer.html) | [#53](https://github.com/learningequality/kolibri-ecosystem/issues/53) | 9 | Real bytes, hashes and Kipu cuts; in-memory transport fixture, not GCS or a multi-GB upload. Large offsets are tested arithmetically. |
| [Virtual page identity and continuity](02-virtual-pages.html) | [#14859](https://github.com/learningequality/kolibri/issues/14859) | 8 | Synthetic immutable archive adapter, not a ZIM parser or Kolibri integration. Page positions are valid within the fixed archive version. |
| [Language channels as derived views](03-language-channels.html) | [#31](https://github.com/learningequality/kolibri-library/issues/31) | 6 | Normalized synthetic catalog and optional JSON input. No upload to Studio, no ricecooker ZIM adapter; project and language mapping are explicit experimental policy. |
| [Selective offline resource discovery](04-discovery.html) | [#14023](https://github.com/learningequality/kolibri/issues/14023) | 6 | Synthetic 3D vectors and explicit query fixture, not trained embeddings, a language model, RAG, or a production ANN index. Demonstrates exact small-set retrieval, version pinning and incremental projection. |

Issue [#15338](https://github.com/learningequality/kolibri/issues/15338) is a release-specific plugin migration, explicitly not open for contribution. It needs upstream coordination and real upgrade tests; no HTML is represented as its solution. Issue #14023 is likewise not open for contribution. These are external exploratory labs, not unsolicited patches.

## Conceptual and mathematical reading guide

Start with [Kipu: conceptual and mathematical foundations](conceptual-foundations.md) for definitions, identity, representation, trajectories, authority, conditions for derived properties, educational implications, evidence and an independent review checklist for people and AI systems. This is a synthesis under review, not new experimental evidence.

## Practical atlas of examples

[Explore the atlas](example-atlas.html) · [Text guide](example-atlas.md) · [Continuity evidence](evidence-research-20261210-atlas.json). A curated map of public demonstrations, specifications, source code, experiment results and limitations, organized by question.

## Recent research directions

[Seven recent directions of inquiry](research-directions.md) relates identity, interrogative acquisition, sparse knowledge, capabilities, admission, recursive composition and cooperation to educational questions. The living page discovers these publications from its research trajectory. [Continuity evidence](evidence-research-20261210-directions.json).

## Existing public precedents
- [Kipu Range Lab, 29 Nov 2026](../2026-11-29_Kipu_Range_Lab.md): real HTTP range and prefix reconstruction experiments, not browser or GCS uploads.
- [Kipu Síntesis 1.0.0](../01-sintesis-recursiva/README.md): public native runtime, historical cuts and recursive structures.
- [Kipu Bulk](../2026-11-28_2334_Kipu_Bulk.md).

## Next validation
Real multi-GB HTTP/GCS upload and interrupted resume, native ZIM adapter and Kolibri identity mapping, real Kiwix catalog and ricecooker dry run / Studio upload, real pinned embedding model and hardware benchmarks; integration only by agreement with maintainers. The existing issues' acceptance criteria remain authoritative. No private data or credentials are included.

The experiments use the public Kipu runtime. The reported fixture checks are preliminary; independent reproduction and browser validation remain pending.
