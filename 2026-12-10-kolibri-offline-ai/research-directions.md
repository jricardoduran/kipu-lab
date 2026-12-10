# Kipu: seven recent directions of inquiry
10 December 2026 · Independent research · Kipu × Kolibri

[Living communication](vivo.html) · [Conceptual foundations](conceptual-foundations.md) · [Experiments and their limitations](README.md) · [Kolibri's offline AI discussion](https://github.com/learningequality/kolibri-ecosystem/issues/51)

These notes connect several recent investigations (8–10 December) to the questions that motivated this correspondence. They are not a proposal to replace Kolibri's architecture. Their purpose is to expose the underlying distinctions so that other investigators can question them, reproduce the existing experiments, and identify useful contributions. Definitions, deductions conditional on assumptions, documented experiments and research hypotheses are distinguished throughout.

## 1. Identity and transformation

A fundamental distinction is that equality need not imply identity. Two different occurrences may have identical material, identical observed trajectories and identical observed relations. Identity can be constituted by a position in a scope that is logically prior to the occurrence.

A possible formalization is I(x)=(S,p), where S is a recognized constituting scope and p is a stable constituent position under its contract. The identity must be stable across the transformations considered permissible in that scope. An object's representation may change without losing its identity; two objects can share a representation without acquiring the same identity. Equality of hashes, even assuming no collisions in the relevant domain, does not establish sameness of occurrence or provenance.

This matters in educational resources, virtual pages and learner attempts. Two attempts with identical answers may constitute distinct occurrences; one exercise may evolve while retaining its longitudinal identity. A fixed archive position is not automatically a stable identity across archive versions. A content hash, an occurrence identifier, a current access route and a historical cut answer different questions.

Borges's Funes and the map that coincides with its territory inspire a distinction between reality and representation. Let Q be a family of total questions. Define x ~Q y when q(x)=q(y) for every q in Q. This is an observational equivalence relation, not constitutive identity. A representation may preserve only the distinctions pertinent to its purpose. If Q grows, its partition of the domain may become finer. Finite readers and finite resources make the choice of relevant distinctions essential. Cantor's work on correspondences provides intellectual context; neither literary references nor cardinality arguments constitute a proof of the runtime's correctness.

See [conceptual foundations](conceptual-foundations.md) and the [virtual-page experiment](02-virtual-pages.html).

## 2. Questions, acquisition and resolution

We began with a real geographical experiment: [Another Universe — Bucaramanga](../another-universe-bucaramanga/README.md). Its documented second edition represents approximately 8.97 km² with 272 sectors, 16,047 road segments, 841 buildings and 316 road names. The sector JSON bodies total 422,496 bytes; the largest is 8,048 bytes. Its reader selects nearby sectors, checks IndexedDB before requesting absent material and renders vector geometry locally. These are documented dataset sizes and design properties, not measured browser performance or total network traffic. The geographical sectors are JSON, not a K5B-recognized history.

The next question is more general: **can a locality ask for sufficient information for its current question, rather than for a predetermined entire sector?**

A player might request a corridor along its motion, only roads, visible buildings, or nearby places with a specific property. These questions cut across different layers and spatial partitions. A student might similarly explore triangle area, then perpendicular height, then rectangles or obtuse triangles, and acquire just the explanations, diagrams and exercises pertinent to those questions and their dependencies.

Let K be the state of a recognized domain at a specified cut. A representation M is sufficient for a question q if there exists a function h such that q(K)=h(M(K)) for every K in the stated domain. Equivalently, M(K1)=M(K2) implies q(K1)=q(K2). Sufficiency is relative to the question; it is not necessarily a minimum-size representation. Several incomparable sufficient representations may exist.

Let J be a discoverable topology or index and R(q,J) the resources needed by an access plan. With L the compatible resources already recognized locally, acquisition is Δ=R(q,J) minus L. Obtain and validate Δ, resolve necessary dependencies, and evaluate q using the available material. A complete answer requires that discovery be sound and complete for the question and cut; otherwise return a partial or unknown result explicitly.

The unit of constitution, storage, acquisition, interpretation and rendering need not coincide. A canonical trajectory could preserve history while derived indexes identify addressable blocks, resources or verifiable ranges. The same idea can be implemented in JSON; K5B alone does not guarantee selective acquisition. A query evaluated only after obtaining the entire trajectory does not solve the transfer problem.

For spatial addressing, each of four children of a known square can be designated with two bits. After d subdivisions, 2d bits identify one of 4^d cells and each cell has side length s/2^d. Domain, orientation, depth and boundary convention must be known. This is compact addressing, not a proof that arbitrary geometry compresses to those bits. Variable-depth quadtrees, spatial indexes and semantic references may be complementary.

Compare four access plans:

| Plan | Advantage | Limit |
|---|---|---|
| Existing JSON sectors | Simple cache and static hosting; good spatial locality | Overfetch for selective or cross-sector questions |
| Hierarchical or finer packed blocks | Better spatial selectivity | Index, fragmentation, request overhead |
| Canonical trajectory with derived spatial/semantic indexes | Historical cuts, identity, provenance, multiple query families | Must design access granularity, commitments and update costs |
| Optional remote question evaluator | Can return a small projection for an unanticipated question | Connectivity, latency, execution and trust constraints |

A hybrid can choose by cost and available capabilities. Define transfer cost as metadata + payload + protocol overhead; measure CPU, peak memory, latency, cache reuse and index maintenance separately. Arbitrary questions cannot universally be answered from small partial reads: a previously unindexed predicate may require inspecting every record. Range support and verification are transport properties, not implied by a trajectory.

Suggested comparative experiment: replay the same viewport, diagonal corridor, category filter, nearest-neighbour, historical and mixed query trace over the same fixed city data. Compare cold and warm caches, interrupted requests, actual bytes, time to first useful answer and correctness. Include an unindexed query and a full-acquisition baseline. For an educational collection, compare full-course download and dependency-aware acquisition with an option to download complete courses; assess educational usefulness with teachers and learners, not transfer size alone.

## 3. Sparse knowledge and derived representations

Constitute what cannot be derived from what is already recognized. Avoid turning a convenient view into another independent source of truth.

Represent a domain as a partial typed relation V:E×D ⇀ Values: an entity e may have a recognized value for a dimension d, but not necessarily for every dimension. Absence of an observation is not the same as a known negative or an explicit null; the contract can represent explicit deletion, negative evidence or uncertainty when appropriate. A new observation extends the history rather than silently rewriting it.

This distinction motivated experiments with directories and catalogs: external sources can contribute observations and references to a domain's own history, without automatically constituting its identity policy. Similar names or equal descriptions are insufficient to merge occurrences; uncertain associations should remain explicit. Preserve provenance, confidence and licensing. Derive categorizations, indexes, locality labels, HTML views and exports from compatible observations when sufficient. If a derived property depends on a reference dataset or a classification rule, pin or identify those inputs.

In education, different language, subject, accessibility or prerequisite views can be derived from shared recognized learning resources. Independent translations may themselves constitute new knowledge; they are not necessarily derived from an existing text without new interpretation. A missing language resource does not mean it cannot exist. See [language-channel experiment](03-language-channels.html) and [recursive runtime](../01-sintesis-recursiva/README.md).

The distinction between logical knowledge and physical storage also clarifies a minimal application: an interface formulates questions; the trajectory preserves admitted observations; an interpreter derives a view; a storage adapter preserves bytes. An adapter does not decide the domain's semantics. This is a separation of responsibilities, not an assertion that every application requires no new code.

## 4. Capabilities and locality

A capability is a transformation a locality can realize under a contract and stated constraints. One question may admit several realizations: local JavaScript, a local Python environment, a peer or a remote service. Their availability, latency, memory, permissions, cost and trust may differ.

For a desired transformation f, let A(f,c) be the available realizations in context c that satisfy its contract. A plan can choose a realization according to a cost function and constraints. This is a research model; the capability declaration alone does not establish actual availability or equivalence. If A is empty, the transformation cannot currently be realized. If the output requires several capabilities, the plan must also respect dependency and data-movement constraints.

An application can be conceived as a composition of questions and transformations instead of a fixed deployment stack. HTML and JavaScript provide a widely available starting point, while durable remote reception, shared canonical writing, particular models or external protocols may require additional infrastructure. For example, a mail reader can index and interpret locally, but internet mail delivery still depends on network protocols and reachable services. A learning resource should not be blocked merely because an optional inference capability is unavailable.

This motivates local-first operation: recognize the last available local material first, use compatible cached resources, then acquire or communicate only where necessary. Local operation does not imply knowledge of the newest remote state.

For Kolibri, a small local model, a shared inference service, a deterministic search function and a browser interface might be alternative or complementary capabilities. Investigate their contracts rather than treating a particular model as a prerequisite to all learning. See [offline discovery experiment](04-discovery.html), whose vectors are synthetic, not a production AI model.

## 5. Admission, authority and security

A distinction from recent authority research: ensuring who produced a request and ensuring what a request may produce are different problems.

A public interface identifier can select a logical operation, destination and treatment. A proposed relay can resolve that logical reference to an authority without disclosing its physical route or privileged credentials to the locality. The authority checks admissibility under a contract and constitutes an accepted occurrence; a storage service preserves the resulting material. This is a proposed routing/admission architecture, not a demonstration of secure anonymous writing.

A public HTML hash identifies material; it does not prove that a request came from execution of that HTML, nor authenticate a person. Anyone may reproduce a public identifier. Public submission is suitable only when the authorized effects are explicitly safe for untrusted callers, with validation, abuse limits, idempotency and resource constraints. Privileged operations still require suitable authentication and authorization. Origin restrictions or obscured URLs are not substitutes.

Formally, for state s and an admissible request r, a contract defines permitted transition T(s,r), or rejection. If a property P is an invariant, the proof obligation is P(s) implies P(T(s,r)) for every admitted r, with concurrency and external effects considered. If a public action can repeat, distinguish a duplicate occurrence identity from a new legitimate occurrence with identical content. Do not assume equal payloads should deduplicate.

A logical authority for a shared canonical order serializes admission and publishes conditionally against the expected cut. The authority is not necessarily a single physical server; distributed replicas need coordination. Request, decision and effect are distinct. A local intention can persist before network transmission, but its local persistence does not guarantee canonical acceptance.

For education this separation may allow publicly accessible read-only materials, bounded submissions where appropriate, and private learner histories subject to consent and access rules. No anonymous-write policy for learner records is proposed.

See [Sync 1.0](../2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md).

## 6. Composition, cuts and circularity

A trajectory preserves admitted events and their ordering under a contract. A traversal is an act of selecting or following relations; it need not be the trajectory of admission itself. Topology can express different traversal policies, and the topology can have its own history.

An exact material reference, a reference to an occurrence, a pinned historical cut, and a reference that follows a current target carry different semantics. A snapshot requires its transitive dependencies to be pinned or governed by a consistency policy. Independent histories can be composed for reading without sharing their authority. Recursive embedding and linking independent histories are distinct constructions; neither implies universal atomic cross-authority writing.

Existing [recursive synthesis](../01-sintesis-recursiva/README.md) documents nested histories and historical cuts. The [living communication](vivo.html) is itself a small example: the HTML follows a topology to independent publication histories. This page uses FOLLOW as a relative-path adapter policy; its child cuts are independent. It currently acquires whole binary files and checks the local in-memory prefix, not persistent offline or range-based reads.

The [Range Lab and Sync 1.0](../2026-11-29_Kipu_Sincronizacion_GitHub_1.0.md) report an extension of 21,473 local bytes by 321 transferred bytes, producing 21,794 bytes. A verified byte prefix makes suffix acquisition possible, reducing binary payload by 98.53% in that specific case. This is not proof of incremental arbitrary queries, incremental CPU computation or production integration.

Another question is whether circular relationships might have useful structural or security properties. A semantic graph cycle is not inherently a problem if traversal has a termination policy. A literal cryptographic circular commitment is a different construction: h_i=H(m_i || h_(i+1)) with indices modulo n would require a fixed point of the composed mapping. Existence, computational feasibility, binding and security properties cannot be inferred from the notation or from circularity. One can investigate alternative constructions, but no such security guarantee is claimed.

The broader method is to separate an intended property from a conventional realization. A different physical encoding can preserve the same constitutive principles; a change of representation need not constitute an incompatible history if its relation to the previous material is explicitly defined and verified.

## 7. Cooperation and education

Borges's *Averroes's Search* invites reflection on the difficulty of understanding something for which one's available concepts and experiences may be insufficient. The analogy motivates a question: can composing the capacities of different people or localities enable realizations that are unavailable to each independently? Literary inspiration is not a mathematical or empirical proof.

Let F_i(G,r) describe the feasible actions of person i under structure G and resources r. Cooperation can change G or r and thereby expand feasible joint outcomes, without making participants identical. A joint feasible set is not necessarily a Cartesian product: dependencies, coordination costs, externalities and consent constrain it. More feasible outcomes do not automatically mean greater welfare for every participant. A cooperative design needs explicit objectives and distributional constraints.

A related inquiry is how temporary support or optional commitments might lower the downside of attempting cooperation while preserving autonomy. The aim is to expand future possibilities for contribution, not to perpetuate dependence. Any such arrangement needs explicit costs, exit rights, risk allocation and fairness; it is not an established mechanism or a promise of results.

For learning, distinguish (a) the history of educational material, (b) the observable history of a learner's questions and attempts and (c) a model of understanding. Acquiring a resource does not prove that it has been understood; observations provide uncertain evidence. A learner's understanding evolves with time, context and forgetting. Richard Tibbles's [offline-first learning engineering](https://medium.com/learning-equality/learning-engineering-offline-abd12cf18e04) is pertinent to this distinction.

His [work on preserving teachers' discussions](https://medium.com/learning-equality/empowering-teachers-by-enabling-and-preserving-content-centric-discussion-40c2b2594fc5) suggests another possible meeting point: conversations and experiences can become knowledge histories linked to the materials that prompted them. Their organization may evolve as understanding deepens. Privacy, access, moderation, consent and pedagogical quality are essential constraints.

A learning infrastructure should enlarge the possibilities of exploration, not substitute a recommendation algorithm for a learner's autonomy. It should permit discovery outside the expected sequence, full offline acquisition when preferred, and teacher-guided paths. The educational applications described here remain hypotheses for collaboration and evaluation; they do not claim outcomes or integration into Kolibri.

## Evidence and independent evaluation

- [Conceptual foundations](conceptual-foundations.md): definitions, assumptions, distinctions and evaluation checklist.
- [Bucaramanga experiment](../another-universe-bucaramanga/README.md): source, documented dataset measurements, implementations and limitations.
- [Runtime](../01-sintesis-recursiva/README.md): recursive histories, contracts and cuts.
- [Range Lab](../2026-11-29_Kipu_Range_Lab.md): transport measurements and evidence.
- [Continuity extension evidence](evidence-research-20261210-directions.json): actual restoration and extension of the research trajectory through the public runtime; exact prefix and previous-cut preservation checked in an isolated ECMAScript host. Browser and deployment validation remain separate.
- [Kolibri experiments](README.md): synthetic cases with explicit limits and proposed next tests.

The question for an independent reader is not whether all these ideas are unique to Kipu. It is which distinctions enable simpler, more reliable and more accessible mechanisms under specific constraints. Compare alternatives under equivalent contracts and record counterexamples. Learning Equality's accumulated experience is especially valuable for evaluating what helps real learners and educators.
