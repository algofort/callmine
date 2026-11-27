# Callora changes since first deployment

Base commit: 5f9c893. This update is source-only; it does not deploy to the VPS or copy local database settings.

- Rebranded the landing page and dashboards to Callora, with light/dark SVG logos and an updated color palette.
- Improved theme initialization to avoid hydration mismatch.
- Replaced unrelated POS plan fields with calling limits and capability switches; corrected plan validation/default values.
- Added browser agent testing with typed input, browser speech input and optional ElevenLabs audio. Text replies use OpenAI; no telephony account is required for this preview.
- Limited previews to five requests per user per ten minutes per server process and a 60-second UI session. Provider usage is billed separately; previews do not debit customer Callora credits. Limits reset on server restart and are not shared across multiple processes.
- Fixed voice synchronization to update/create by the existing non-unique external-ID index. Synced 21 voices locally. The user confirmed voice playback works.
- Added operations documentation, plan-field tests and a local-only fixture script. Fixture scripts must not be run against production.

Local provider keys, voices, demo data and other database settings are not included in Git. Keep production APP_KEY unchanged. After deployment, use the admin interface to configure providers and sync voices as needed.

Real telephone calls, payments and production rollout are not certified by these changes. Stopping a browser test does not guarantee cancellation of a provider request already in progress.
