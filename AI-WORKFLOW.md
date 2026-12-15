# Development evidence, 16 December 2026

Codex (GPT-6) assisted with the Kotlin UI, algorithm, procedural mesh generation, WebGL prototype, Gradle build, testing and documentation. PICO CLI was not used. This record is a summary, not a transcript. No claim of an emulator run.

User goal: expand the six-object prototype into a bilingual three-room trainer with 50 words, review scheduling, analytics, AI tutor infrastructure and robust tests.

1. Inspected the PICO SDK 6.3.4 API signatures and WelcomeSpace model view example. Replaced the emoji cards with SpatialModelView and locally packaged GLBs. Reused geometry in a web test harness.
2. Made each recall task require a location and a meaning. Stored progress by English key instead of array position. Used a fixed retry queue and a smoothed error ratio to rank words.
3. Exercised the Java scheduler with deterministic seed 16. Simulated 1,000,000 record updates and serialization cycles with assertions enabled. Ran browser rounds with controlled location and meaning errors. Checked packaged bytes and model validity.
4. Added an optional loopback-only model adapter and tested a simulated response and failure modes. Then ran Qwen2.5-0.5B-Instruct Q4_K_M via llama-cpp-python over 50 English prompts. Added length and token checks with an authored fallback after observing overly long responses. See model-results.json and evidence/tutor.txt.

For an agentic workflow submission, retain actual development prompts and tool outputs, document any additional models, record the coding workflow and the working app in the official emulator, and check the rules before submitting. Do not substitute browser screenshots for emulator footage.

5. Added movable anchor layouts and blind recall. Extended the browser test to catch hidden mesh leaks, wrong slot mapping and accidental early XP. Compared 50,000 seeded events against the same production JS functions. A Node failure reading piped data led to a file-based comparison that passed ten runs.
6. Built the ARM64 debug APK and verified its signature, resource bytes and mesh structure. The driver instructions are in README.md. Runtime and user learning studies are pending.
