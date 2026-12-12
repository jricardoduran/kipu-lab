# Kipu Assist — Adaptive interaction through explicit trajectories

**Research proposal / propuesta de investigación — 2026-12-11.** Part of Kipu Lab and Kobalt Research. This document is public by authorization. It contains no participant data, credentials or private research material.

## Purpose / propósito
Technology should adapt to the person rather than require the person to adapt to a predetermined interface. Investigate whether an ordinary phone camera and locally executed open visual models can support comfortable, reliable interaction and communication for people with diverse motor capabilities. No additional hardware is a design goal, not a universal guarantee. Co-design with disabled people, compensate their participation when possible, and preserve user control.

## Architecture
Separate perception (e.g. MediaPipe Face Landmarker, or a licensed gaze estimator) from interpretation. The visual model produces features; a personal explicit trajectory supplies the evidence from which calibration and interface behavior are derived. A prototype using IndexedDB and regularized regression exists in experimental form; native Kipu integration, real-camera validation and offline asset verification remain pending. Do not equate ordinary append-only records with a verified Kipu implementation. Follow the lab PROTOCOLO.md and validate real synthesis/admission contracts.

## Constitutive observations
For each episode retain ordered observations x(t), monotonic time, feature schema/model version, device/orientation/context, prompted intention, separately recorded confirmation or correction, quality and prediction made before training. No camera frames by default. A prompt is weak evidence, not verified intent. Store references to earlier episodes; corrections append a reference, not a silent overwrite. Derived statistics, indices and parameters are materializations that can be reconstructed, not substitutes for the evidence. User-requested permanent deletion takes precedence over append-only history. No sharing by default; numerical features may still be sensitive.

## Mathematical mechanisms to compare
1. Frozen calibration baseline.
2. Robust personal ranges: quantiles of reliable, comfortable observations by axis and context; normalize asymmetrically around a personal rest center. Noise estimated from stable intervals (MAD or covariance); avoid division by small ranges, bound gain, abstain if signal-to-noise is poor.
3. Intention distributions: estimate class centers and regularized covariance. Compare Mahalanobis distances, use calibrated confidence and rejection. Separate overlap from insufficient evidence.
4. Local weighted retrieval: compare current features with historical confirmed episodes; weighted voting or regression, with references and effective sample size. Regularize, restrict context and do not count correlated frames as independent evidence.
5. Temporal inference: compare short sequences or dwell patterns, distinguish voluntary action from passing gaze and cancellation. No mandatory blink or movement that the person cannot perform.
6. Regularized regression: W(T)=argmin_W sum_i q_i ||W x_i-y_i||² + lambda ||W||². Derive from accepted episodes; preserve snapshot reference, algorithm version and configuration.

## Adaptive interface
Do not maximize sensitivity in isolation: amplification increases uncertainty. Learn discriminable regions, axis-specific gain, rest/dead zone, smoothing, dwell and cancellation. Let the user choose or override configuration. Compare candidate layouts by correct information per time and user-reported effort, with explicit penalty for false activation. Two distinguishable choices can form longer binary paths, but errors and fatigue compound; always allow undo and alternative access. No automatic expansion of required motion beyond comfort. A calibration game may choose informative targets only within a user-approved comfort envelope.

## Evaluation
Predict, evaluate, then update (prequential); hold out complete episodes and sessions to avoid temporal leakage. Compare identical input streams across motors. Measure accuracy, error, rejection/false activation, time, latency, memory, download size, offline behavior, and user-reported comfort. Compare with standard regression and nearest-neighbor baselines, not only a deliberately weak model. Record uncertainty; rollback if held-out performance deteriorates. Synthetic experiments test math, not efficacy. No clinical claims without evidence.

## Experimental milestones
- M1: playable camera/simulator lab, local episode persistence, explicit export/delete, separate evaluation; verify on real devices.
- M2: personal ranges, uncertainty and distribution inspection; simultaneous baseline comparisons.
- M3: adaptive regions and optional communication board, co-design and usability testing.
- M4: native Kipu generator/admission/synthesis experiment, reproducible benchmarks and independently rebuildable derived views.
- M5: open reusable adapters, documentation, licensing audit for code/model weights, offline packaging and public demo using synthetic or explicitly public data.

## Why this matters for Kipu
A trajectory is not only a record or an efficient database. It can supply evidence that participates in inference, supports alternative interpretations and allows a model to be rebuilt, inspected and corrected. Explicit evidence does not by itself prevent overfitting or guarantee superior accuracy; these are testable architectural hypotheses. Position and references, continuity, derived materializations and local autonomy are common research themes across Store, Education, Stories, directory and Assist.

## Cooperation
Individual learning remains local. Optional collective research should share only consented, minimized and reviewed material; avoid raw personal eye records, and do not imply that aggregation guarantees anonymity. Contributions can improve a shared starting model or reusable algorithms without making participation a condition of access.

## Español
La hipótesis es que una trayectoria explícita de experiencias pueda constituir una parte operativa del aprendizaje. El sistema debe descubrir qué movimientos son distinguibles y cómodos para cada persona, no imponer una resolución fija. Los registros conservan observaciones, intenciones, predicciones y correcciones; las calibraciones son interpretaciones reconstruibles. La utilidad se demuestra mediante experimentos reproducibles y participación de usuarios, no por afirmar superioridad matemática sin evidencia. Este documento es una especificación de investigación, no una implementación clínica ni una integración nativa de Kipu ya validada.
