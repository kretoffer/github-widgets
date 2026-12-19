# Production deployment

The workflow checks pull requests and pushes to main. Successful main builds publish
`ghcr.io/kretoffer/github-widgets:latest` and the full commit SHA. Production
deployment is serialized and only runs when the repository variable
`PRODUCTION_DEPLOY_ENABLED` is `true`.

GitHub Actions needs `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` and
`VPS_KNOWN_HOSTS` secrets. Use the server's previously verified host key.
The SSH identity must be restricted to the gateway command
`deploy github-widgets`.

An administrator must prepare the VPS before enabling deployment.

- Install the Compose file as `/opt/projects/github-widgets/compose.yaml`,
  owned by root. Check port 18080 is available and configure the existing
  reverse proxy to forward the intended hostname to `127.0.0.1:18080`.
- Create `/opt/secrets/github-widgets.env`, owned by root with mode 600,
  containing `GITHUB_TOKEN` for public GitHub data. Keep the token out of logs.
- Configure the existing restricted deployment gateway and its sudo policy to
  allow `deploy github-widgets` using only this project's Compose file. Preserve
  existing project rules. The server needs read access to the GHCR image.
- Validate Compose and gateway permissions, then set the repository variable
  `PRODUCTION_DEPLOY_ENABLED=true`.

The gateway uses the `latest` tag, matching the existing bot deployment.
The published SHA tag is retained for audit and manual rollback. If a different
process updates `latest` concurrently, the deployed image can differ from the
workflow SHA. Avoid other publishers for this tag.
