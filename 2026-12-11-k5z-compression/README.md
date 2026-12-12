# K5Z-1 — independent compression experiment inspired by openZIM

An experimental physical wrapper for complete K5B records, not a replacement for ZIM or a change to the K5B logical protocol. We appreciate openZIM's work on independently compressed clusters, selective access and hierarchical compression. References: https://github.com/openzim/libzim/blob/main/src/cluster.cpp ; https://github.com/openzim/libzim/issues/675 ; https://github.com/openzim/libzim/issues/1122 ; https://github.com/kiwix/overview/issues/12 .

## What we learned
ZIM maps directory entries to cluster/blob locations; the compression unit is a cluster, not the entire archive. Its pointer tables and indexes are part of the snapshot. Recreating a ZIM can change compressed bytes and offsets even when many articles are unchanged. In issue #12 the 2018 zsync test reported 706,150,400 local bytes reused and 519,752,649 fetched for a target of 1,225,768,642 bytes. This is a meaningful baseline, not a result we have beaten.

## Experimental K5Z-1
A frame contains 4-byte magic K5Z1, one codec byte (0 raw, 1 gzip), 4-byte stored length, 4-byte decoded length, 2-byte record count (big endian), and payload. Payload is one or more original complete K5B records (including their original SHA-256). Use raw when gzip expands. Bound decoded frame size to 8 MiB. Index frame physical offsets and cumulative record count; keep logical record identity/byte prefix separate from physical representation. Do not re-open completed frames to improve compression when append-only physical prefixes are required. A logical historical cut inside a frame can require reading the frame and replaying preceding dependencies. Existing K5B cut recognition still must be applied to restored bytes; individual hashes do not authenticate the whole sequence or index. Outer metadata needs authenticated manifest before untrusted random-access deployment. The initial prototype uses browser-native CompressionStream/DecompressionStream gzip, not Zstandard.

## Measured results
Node 22.16.0 CPU, 256 synthetic K5B-framed records per corpus, no real ZIM test. One actual first K5B record from public cooperation-capabilities trajectory was hash-verified and round-tripped (389 -> 404 B, raw fallback plus header). Synthetic payloads are not full Kipu application-level events. Bytes include 15-byte frame headers, exclude separate index. No measured RAM or browser runtime.

| Corpus | Original | Whole gzip | 1 record/frame | 4 | 16 | 64 |
|---|---:|---:|---:|---:|---:|---:|
| Short repeated JSON | 21522 | 9520 | 25362 | 16224 | 11668 | 10035 |
| Repetitive HTML | 272676 | 12672 | 57365 | 24892 | 16245 | 13403 |
| Pseudorandom high-entropy bytes | 271616 | 271652 | 275456 | 272576 | 271856 | 271676 |

HTML read example: one record/frame 221 stored bytes, 1066 decoded; 16/frame 1020 stored and 17056 decoded. Appending a tiny K5B record as independent frame took 61 bytes and preserved prior bytes. Roundtrip, individual selective reads (including after append), byte-prefix preservation, corruption and truncation rejection passed. This is not a comparison against libzim compression and not a production Kipu extension.

## Possible Kiwix experiment — no adoption required
A: baseline byte-level delta (zsync/rsync, with metadata cost). B: immutable base ZIM plus separately versioned overlay containing changed/new logical paths, deletion tombstones, redirects, resource blobs and versioned index changes; keep archive compatibility, separate base identity from overlay. C: compare reproducible writer ordering/cluster reuse for building standard ZIMs. Measure transferred bytes including manifests, temporary disk usage, peak memory, CPU, random read latency, consistency of path/redirect/search, recovery after interrupted acquisition, and full target reconstruction when required. An overlay is not byte-identical reconstruction of a target ZIM. Existing indexes (including Xapian), compression grouping and redirects require careful handling. Verify base UUID and hash, signed publication/authorization and final cut, and evaluate against real archive pairs before claiming savings. No request to change upstream format; independent proposal, freely usable ideas.

## Status
First local experimental implementation and report exist; browser execution, large archives, authenticated manifests, real ZIM parsing, zsync comparison and integration with Kipu synthesis remain unverified. This note is shared for feedback, not a claim of endorsement or an offer requiring commitment.

## Continuity-first refinement (12 December 2026)
The logical trajectory, not the optimized current view, is the retained constitutive material. Each admitted record is itself a longitudinal increment; a topology can itself be a trajectory of references and recognized cuts, so topological and longitudinal acquisition share the same principle. Compression frames are physical representations and must not redefine logical identity. See [conceptual note in Spanish](../2026-12-12-continuidad-constitutiva.md). This is a research clarification, not a new implemented protocol or a verified ZIM integration.
