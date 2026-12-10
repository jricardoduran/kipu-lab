# Kipu: conceptual and mathematical foundations
**10 December 2026 · Independent research · Reading guide for people and AI systems**

[Research space](vivo.html) · [Experiments and limits](README.md) · [Architecture explainer](../explicador-arquitectura/index.html) · [Public research papers](https://github.com/jricardoduran/kobalt-research) · [Kolibri's motivating discussion](https://github.com/learningequality/kolibri-ecosystem/issues/51)

This document is an interpretive synthesis of Kipu's research, not a specification of every released runtime. It distinguishes definitions, deductions conditional on assumptions, reported experiments, and open hypotheses. It is not a claim of endorsement by Learning Equality. The synthesis remains open to review and independent verification.

## 0. How to read this document

Kipu is an inquiry into what a small family of constitutive structures can make possible, rather than a proposal to eliminate every application-specific mechanism. Read sections 1–8 for the conceptual grammar, 9–12 for operational consequences, 13–15 for educational and cooperative implications, and 16–17 for evidence and independent evaluation.

For an AI reviewer: do not silently translate "trajectory" into an event log, "authority" into a particular server, "topology" into a folder tree, or "identity" into a hash. Such analogies are useful but not definitions. Distinguish historical trajectory from the path selected by a query. For each claim identify its premises, scope, operational contract, counterexamples, and evidence. Cite a specific source when possible. Treat literary references as inspiration, not mathematical proof. Do not infer an individual's private motives or claim production integration from a demonstration.

## 1. The motivating question: what is actually necessary?

Our initial question, around 2023, was how software could be constituted and used without requiring a dedicated server for every application. Constraints experienced in Colombia motivated research into distribution, representation, finite resolution, compression, and later trajectories. The chronology is the author's recollection, not a priority claim. "Without servers" is a research direction: local computation and independently deployable capabilities should remove unnecessary remote dependencies, not deny that storage, communication, authorization, or physical infrastructure may be necessary.

The method is to distinguish a desired property from its customary implementation. Ask which primitives are sufficient under explicit conditions, which mechanisms can be shared, and which guarantees still need an independent mechanism.

## 2. Distinction, equivalence and identity

Consider occurrences x and y and a representation R. R(x)=R(y) states equality under R, not necessarily x=y. Distinguish:

- Equality of encoded content: b(x)=b(y).
- Equality of observed histories: H(x)=H(y), for an agreed observation and interval.
- Observational equivalence: for a specified family of questions Q, q(x)=q(y) for every q in Q.
- Constitutive identity: the same occurrence in a recognized constituting scope.

These are different relations, not a universal chain of implications. Equal bytes can represent two different occurrences; mutable values can change while an occurrence remains the same. Even indistinguishable observed relations need not identify occurrences. A useful identity model is I(x)=(S,p), where S is a constituting scope with recognized identity and p is a stable constituent position under its contract. This model assumes a well-defined allocation and persistence policy; it does not prove the existence or uniqueness of metaphysical identities.

Example: two catalog entries with identical descriptions and images may be distinct commercial occurrences. A corrected price need not constitute a new product identity. Conversely, two identical requests from separate legitimate positions can represent different intentions. Deduplicate immutable resources by content hash when appropriate; do not deduplicate commercial acts by payload equality alone.

The scope is logically prior to identifying a position within it; "prior" here concerns dependence of definition, not necessarily wall-clock time. In nested scopes use an unambiguous chain of constitutive references. An address, display index, file name, Git OID, and longitudinal identity are not interchangeable.

## 3. Borges, Cantor and the purpose of representation

Borges's Funes and his fable of a map coextensive with its territory motivate a tension between preservation of distinctions and selective abstraction. A representation need not preserve all distinctions to be useful. It must preserve those relevant to the question. Borges's literary intuitions are not proofs; Cantor's investigations of correspondence and cardinality likewise inspire a rigorous attention to what distinctions and mappings actually mean. They do not establish Kipu's correctness or compression guarantees.

Let X be a domain and Q a family of questions. Define x ~Q y iff every q in Q gives the same answer on x and y. This is an equivalence relation for total deterministic q with defined equality. A representation through the quotient X/~Q loses distinctions outside that family, while preserving those questions. If Q1 is a subset of Q2, then the Q2 partition refines (or equals) the Q1 partition.

A finite reader or finite representation cannot distinguish arbitrarily many states with fixed finite capacity. Information loss is relative to the distinctions of interest. No general lossless compression of arbitrary inputs to strictly fewer bits is possible. Compression and abstraction should therefore state what is retained, what is omitted, what can be reconstructed, and under which conditions.

Example: a geographical map for navigation may omit building interiors. At a different purpose or resolution those interiors may matter. A geographic quadtree addresses each of four children with two bits per level, assuming a fixed domain and child ordering; this is spatial addressing, not proof of compression of all geometry.

## 4. Historical trajectory, traversal and continuity

A historical trajectory is modeled here as (I, Γ, C): stable longitudinal identity I, an ordered admitted sequence Γ=(r1,...,rn), and a contract C giving admissibility and interpretation. A concrete format also needs encoding and boundary rules. A record is not necessarily a complete world state.

A traversal is a question selecting and ordering occurrences, potentially across independent histories; it is not necessarily an admitted history itself. Do not equate a graph path, an append-only history, and a query result.

For compatible cuts k <= n, Γ[1:k] is a prefix of Γ[1:n]. An extension Γ' = Γ || δ preserves the preceding sequence. Byte-prefix preservation requires an encoding that supports append without rewriting previous bytes; this is a stronger implementation condition than merely preserving logical event history.

Continuity is the preservation of recognized material and sufficient interpretation context to continue recognition. If a historical contract changes, preserve or identify the contract needed to interpret earlier cuts. If history is replaced or compacted incompatibly, do not call the result an extension without a separately specified relation.

## 5. Constitution, recognition and interpretation

These are distinct operations:

- Constitution: admit an occurrence into a scope and establish its place, according to the applicable contract.
- Recognition: acquire material, validate it and identify its scope, references and cut; local recognition is not canonical admission.
- Interpretation: compute a question or state from recognized material.

A local intention, its transport, its canonical admission and its eventual effect may differ. A read does not constitute the fact it reads. A computation can generate a candidate statement without having authority to admit that statement.

This separation matters for AI: a model can suggest a candidate, a deterministic evaluator can derive an answer under a stated contract, and an authority can admit an event. None of these roles automatically confers the others.

## 6. Historical states, derived views and versioning

With an initial state s0 and deterministic interpreter F_C, define S_k=F_C(s0,Γ[1:k]). Then a historical view V(q,k)=q(S_k) is reproducible if the interpretation, input dependencies, reference versions and required material are available. The order of records supports historical cuts; a useful version name, migration, rollback policy or reproducible external dependency is not supplied by order alone.

A derived object D=q(Γ,C) does not become a second source of truth merely because it is stored for efficiency. It can be cached, indexed or materialized. If D is incomplete, stochastic, externally dependent or expensive to rebuild, document its validity and inputs; do not claim it is freely reconstructible.

"Rollback" can mean recognizing an earlier cut or appending an authorized compensating action. Reading an earlier cut does not undo an external payment, shipment or canonical event. Physical erasure, retention and privacy require their own policies.

The design principle is to constitute new knowledge where necessary; derive alternative representations from it when possible. Distinguish the logical source from the physical representation.

## 7. Topology, references and recursive composition

Let histories or occurrences form nodes V and typed references form edges E. A topology G=(V,E) can describe relationships, routes, organization and dependencies. The organization can itself have a history and be queried at a cut. A UI can follow that topology instead of hardcoding each resource.

Distinguish a reference to immutable content (exact bytes), a reference to an occurrence (stable identity), a reference pinned to a historical cut, and a reference following a changing target. A pinned parent with a live child reference is not a globally pinned snapshot. A composed snapshot requires pinned dependencies or an explicit consistency model.

Recursion allows scopes to contain or reference other scopes under a contract. Two independent histories can be composed for reading without sharing a writer. A query over them need not imply atomic cross-scope updates. Cycles are allowed as a research question, but traversal needs termination rules, and content-hash cycles need a well-defined construction; no security property follows from circularity alone.

See [recursive synthesis](../01-sintesis-recursiva/README.md). In the [living page](vivo.html), FOLLOW is a relative-path adapter policy, not an implementation of the later Kernel 10 opcode; see [continuity notes](continuidad.md).

## 8. Derivation is not absence of computation

A property is derived when its necessary information and interpretation already exist in the constitutive structures, rather than requiring another independent authoritative history of that property. Derivation may still require algorithms, CPU, memory, index maintenance, permissions or transport. Deterministic replay may be expensive; incremental computation is possible only under suitable algebraic or operational conditions.

For example, count of accepted sales is a fold over appropriate admitted events. An inventory projection needs a contract distinguishing requests from confirmed effects; a physical stock count is new observation, not merely an alternative view of past records. An index can be rebuilt if inputs and algorithm are available, but updating it incrementally may require a data structure and checkpoint.

Kipu's hypothesis is that fewer independently authoritative mechanisms can suffice for many applications. It is not that no mechanisms exist beyond an ordered list, nor a theorem that every application becomes simpler.

## 9. Selective acquisition and locality

Let K denote a versioned universe of accessible material, Q(p,c,K) a query for a purpose p and context c, and L the material already recognized locally. Let R be the required resource identities, including dependencies resolved under a stated policy. Acquire Δ=R minus L, and recognize L'=L union Δ only after validation. Here sets refer to compatible resource identities or ranges, not arbitrary bytes from different versions. Completeness, authorization, integrity and availability constrain the result.

Examples: geographical sectors needed near a player; catalog descriptions and images needed for a selected product; educational content and its prerequisites needed for a learner. They share a selection/acquisition pattern without being the same domain. Predictive prefetch, cache eviction, licensing, resource budgets and dependency closure are additional choices. A learner must not lose access merely because an algorithm predicts irrelevance.

A locality may acquire, store, recognize and interpret material without an active canonical writer. Offline operation does not imply knowledge of the latest remote state or authorization to commit a shared effect.

## 10. Prefix synchronization

Use C for the canonical byte trajectory in this section only, C_j for its recognized local prefix, and L_j for the local intention history. For observed compatible versions, C_j is a prefix of C. Let N=length(C_j), M=length(C). If M>N, fetch the suffix δ covering offsets N through M-1, pinned to the observed remote version. Verify length, prefix continuity, expected digest obtained through a trusted channel, and the trajectory's contract before promoting C_j||δ. A digest identifies content; it does not establish semantic truth or permission.

If the source diverged, is truncated, lacks range support, or changes during transfer, handle explicitly. Byte transfer savings do not imply incremental CPU processing, write bandwidth savings, a general delta algorithm, or production offline guarantees. Transport, local atomic promotion and replay are distinct.

Reported experiment: 21,473 local bytes + 321 transferred bytes = 21,794 bytes. Relative to downloading the final full binary, the binary payload reduction is 98.53%, excluding protocol overhead. See [sync design and workflow evidence](../2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md) and [Range Lab](../2026-11-29_Kipu_Range_Lab.md). This is one case, not a general performance benchmark. The living research page currently downloads complete files and compares prefixes in memory; it is not itself the range-sync demonstration.

## 11. Authority and concurrent writing

For a scope with a single canonical order, the current preferred design uses a logical authority that recognizes the request identity, authenticates and authorizes it, validates the contract against the current state, serializes admission and publishes with a conditional comparison (CAS). A logical role is not necessarily a particular physical server. Multiple replicas of that role require a proven coordination protocol. CAS failure requires reevaluation or retry, not blind overwrite.

Let Q(L_j) be identities of pending-capable local requests and D(C_j) identities with recognized final canonical decisions. Then P_j=Q(L_j) minus D(C_j) is the pending view. An unacknowledged request may already be committed remotely; replay the same identity and check the canonical decision. Distinct legitimate requests must retain distinct identities.

An authority is an explicit constitutive mechanism, not a property that emerges from byte append alone. Ordering requests does not automatically provide all business invariants, access control, liveness or multi-scope atomicity. Local autonomy and canonical admission are separate. CRDTs, consensus, event sourcing and other architectures may solve overlapping problems under different assumptions. Compare contracts and guarantees, not terminology.

## 12. Capabilities and browser-first software

A capability is an operation a locality can access under particular conditions: executing JavaScript, storing data, calling a model, using Python, reading a resource or requesting admission. A program can discover or acquire some capabilities when needed instead of requiring the entire stack at startup. Browser-native HTML/JS is an accessible starting point; IndexedDB, Web Crypto, workers, remote peers or servers may be needed depending on requirements.

Do not confuse a capability declaration with proof of availability, safety or correctness. Authentication, origin security, resource isolation and execution trust are essential in appropriate domains. Public HTML identifiers and hashes are not secrets or proof of caller authorization.

## 13. Education: the material and the learner

Distinguish the trajectory of educational material from a learner's history of interactions. The latter is evidence about understanding, not understanding itself. A learner's competence is partly latent, may change or decay, and can be inferred only with uncertainty. A model should explicitly represent uncertainty, context and consent. Richard Tibbles's work on forgetting and low-resource learning offers a valuable independent perspective; see [doctoral thesis record](https://escholarship.org/uc/item/1bk6p9t6) and [offline-first learning engineering article](https://medium.com/learning-equality/learning-engineering-offline-abd12cf18e04).

Questions for collaboration: can a material's dependencies and versions be recognized selectively? Can teachers preserve discussions linked to learning materials? Can educational observations be preserved without constructing a separate authoritative history for every report? Can a learner decide what to retain or share? These are hypotheses, not established outcomes. Protect minors and sensitive educational information, and validate with educators.

## 14. Cooperation, possibilities and persistence

Let A_i(G,r) be the feasible actions of person i under structure G and resources r. Changing G can expand or restrict their possibilities without altering individual preferences or skills. Cooperation is not identical to similarity, altruism or centralized control; complementary capabilities may expand feasible joint outcomes. Expanding one person's feasible set need not improve everyone's welfare; distribution, externalities, consent and constraints matter.

The research investigates structures that facilitate contributions without requiring dependence to persist. A record of questions, experiments and results can help others continue an investigation when one contributor must stop. That is a hypothesis about collective persistence, not a guarantee of human cooperation. Kipu's openness is a methodological commitment; actual license terms and permissions must be checked for each material.

## 15. Convergence with Kolibri without architectural replacement

Kolibri and Kipu have independently explored overlapping constraints: unreliable connectivity, selective access, incremental transfer, resource discovery and local capabilities. Learning Equality has extensive practical experience; Kipu's generalizations need to be evaluated against real requirements.

Potential contribution surfaces: version-pinned partial artifact acquisition, stable identities for virtual pages, derived language/resource views, offline retrieval. None requires wholesale migration to Kipu. Use the upstream contracts and acceptance criteria as authoritative for Kolibri. No upstream contribution, production compatibility or endorsement is claimed. Compare specific mechanisms with existing alternatives and measure benefits and costs.

## 16. Evidence map

| Claim or topic | Public source | Status and limit |
|---|---|---|
| Historical cuts and recursive structures | [Runtime and fixture](../01-sintesis-recursiva/README.md) | Public code and historical fixture; original test rerun/browser validation not established by this document. |
| Range acquisition | [Range Lab](../2026-11-29_Kipu_Range_Lab.md), [Sync 1.0](../2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md) | Reported workflow and hash checks. Not a production node-authority integration. |
| Dynamic presentation from topology | [Living page](vivo.html), [continuity notes](continuidad.md), [evidence](evidencia-continuidad.json) | Actual runtime fixture tests in adapted JS host; full browser verification pending per documentation. |
| Kolibri-related acquisition, virtual pages, language views and discovery | [Experiment README](README.md), [results](results.json) | Synthetic fixtures; 29 reported checks across four demos, no real Kolibri integration. |
| Philosophical and mathematical research | [Kobalt Research](https://github.com/jricardoduran/kobalt-research), [Kobalt Software](https://kobaltsoftware.co) | Conceptual research; individual claims require individual review. |

No new code tests were executed in preparing this guide. The evidence is referenced, not independently reproduced. Dates, source versions and review status matter.

## 17. Independent evaluation checklist

1. Identify the constitutive source, identity scope, contract and exact cut.
2. Check which data are new observations and which are derived.
3. State which distinctions a representation loses and whether those distinctions are relevant.
4. Test identical content at distinct positions, reassertion at the same position, and historical queries with changing dependencies.
5. Test offline local recognition, duplicate requests, concurrent admission, network loss after publication, divergence and interrupted download.
6. Compare full-transfer vs suffix-transfer payload and total traffic; separately measure storage, CPU, latency and recovery.
7. Test real Kolibri resources on representative low-resource devices with maintainers' agreement; preserve privacy and accessibility.
8. Record counterexamples and limitations alongside results. Compare with conventional event sourcing, content-addressed storage, CRDTs and local-first approaches without unsupported novelty claims.
9. For AI reviewers, report what is observed in code, what is stated in documentation, what is inferred, what was actually executed, and what remains unknown.

## Resumen en español

Kipu explora qué propiedades pueden derivarse de pocas estructuras constitutivas. Su gramática distingue identidad de igualdad de contenido, representación de realidad, trayectoria histórica de recorrido, constitución de reconocimiento e interpretación, fuente de verdad de derivados, y lectura autónoma de escritura canónica. Borges y Cantor motivan preguntas sobre distinciones y abstracción; las definiciones y las pruebas son independientes de esas referencias literarias. La finalidad es ampliar posibilidades humanas bajo restricciones reales, no imponer una arquitectura ni demostrar que todos los mecanismos son prescindibles.

El documento es una consolidación abierta a revisión, orientada a Richard, otros investigadores y agentes de IA. Las realizaciones existentes y las hipótesis nuevas se distinguen explícitamente. Las notas personales y financieras de las conversaciones no forman parte de esta publicación.
