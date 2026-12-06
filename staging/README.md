# UADS v1.4.9 source import

Upload the existing release archive to this folder with this exact filename:

`UADS_2026-12-06_OPENAI_BLUEPRINT_CONFIG_v1.4.9.zip`

Full repository path:

`staging/UADS_2026-12-06_OPENAI_BLUEPRINT_CONFIG_v1.4.9.zip`

After the ZIP is committed to branch `uads-v1.4.9-integration`, the guarded GitHub Actions workflow will:
1. Verify every file against the archive's `CHECKSUMS.sha256`.
2. Extract the `uads_work/` package into the repository root.
3. Commit the imported source to the integration branch only.

The workflow does not merge to `main` or deploy to Render. Do not upload environment files containing secrets, passwords, API keys, or payment credentials. The expected archive is the existing v1.4.9 release ZIP from the UADS Library.
