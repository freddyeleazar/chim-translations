# CHIM translations

Build pipeline for Spanish translations of the Skyrim 2026 survival stack.
Source mods are checked out at pinned tags; translations are applied before build.

| Job | Upstream | Tag |
|---|---|---|
| lastseed | CageTV/Last-Seed-2026 | v1.4.4 |
| frostfall | CageTV/Frostfall-2026 | v4.5.0 |
| campfire | CageTV/Campfire-2026 | v1.2.1 |
| diseasewidget | CageTV/Disease-Widget | v1.1.1 |
| nff | Nether's Follower Framework (Nexus) | 2.8.6b |

Artifacts are the translated DLLs, ESP/ESM overrides, SkyUI MCM text files and PEX
overrides. Install them as Mod Organizer 2 overrides above the original mods.

The NFF translation is a manual pipeline (text + ESP patch + PEX strings) built from the
installed mod; it does not run in GitHub Actions.
