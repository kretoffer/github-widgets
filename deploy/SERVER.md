# Server deployment guide

This file describes the deployment setup on Server1 (188.227.58.3). Review the
actual configuration before changing it. Keep passwords, private keys, API
tokens, and secret values out of this file, Git, chat logs, and shell history.

## Existing services

- `ndtp-assistant-bot` runs from
  `/opt/projects/ndtp_assistant_bot/compose.yaml`. Its SQLite database is in
  the external Docker volume `ndtp-assistant-bot-sqlite-data`. Never remove
  or modify that volume during another project's deployment.
- `caddy` is a separate Compose project at
  `/opt/infrastructure/caddy/compose.yaml`. It uses host networking, listens
  on 80/443, and stores certificates in the `caddy_data` Docker volume.
  Its Caddyfile is `/opt/infrastructure/caddy/conf/Caddyfile`.
- `github-widgets` is prepared at
  `/opt/projects/github-widgets/compose.yaml`. It uses
  `/opt/secrets/github-widgets.env` and binds its container port 8000 to
  `127.0.0.1:18080`. Caddy routes `github-widgets.kretoffer.com` to that
  port. DNS is proxied through Cloudflare. The container may not yet exist.
- The VPS has approximately 1 GiB RAM and 2 GiB swap. Review `free -h` and
  `sudo docker stats --no-stream` before adding workloads.

## Access and deployment gateway

Use the administrative `admin` account and its SSH key for server
maintenance. GitHub Actions uses the separate `deploy` account. Its
`authorized_keys` forces `/usr/local/sbin/deploy-gateway` with `restrict`.
The gateway accepts only `deploy <project>` and invokes
`/usr/local/sbin/deploy-project` with sudo. The latter enforces valid project
names, `/etc/deploy/allowed-projects`, root-owned and non-writable project
files, then runs Compose pull and up for that project only.

Inspect the gateway, sudoers rule and allowlist before changing them. Do not
replace the gateway, loosen deploy-user permissions, add deploy to the Docker
group, or alter another project's allowlist entry.

## Preparing another project

1. Select an unused project name, port and resource limits. For web services,
   bind only to loopback and choose a hostname whose DNS points here. Check
   `sudo ss -ltnp`, existing Compose files and Caddy routes first.
2. Create `/opt/projects/<project>/compose.yaml`, owned by root. Keep the
   directory and files non-writable by group and others. Use a distinct Compose
   project, container names, networks and volumes. Validate with
   `sudo docker compose -f /opt/projects/<project>/compose.yaml config --quiet`.
3. Store application secrets in a separate root-owned file under `/opt/secrets`
   with mode 600. Reference it with Compose `env_file`. Never commit it or
   print the resolved Compose config. Confirm GHCR pull access for the runtime
   image without displaying registry credentials.
4. For an HTTP service add a site block to the existing Caddyfile without
   removing other routes. Validate it with the installed Caddy image before
   applying it, then reload the running proxy. Preserve both Caddy volumes.
   Verify DNS, Cloudflare routing and certificate issuance. Ports 80 and 443
   are already allowed by UFW.
5. Once the project configuration has been reviewed, add the exact project name
   on its own line in the root-owned `/etc/deploy/allowed-projects`. Preserve
   existing lines and permissions. The deploy user must remain restricted to
   the existing gateway.
6. Configure GitHub Actions to run checks, build on GitHub-hosted runners,
   publish immutable SHA and latest GHCR tags, and serialize production
   deployments. Configure `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` and the
   verified `VPS_KNOWN_HOSTS` as Actions secrets. Enable the deployment gate
   only after validating the server setup.
7. When an actual deploy is authorized, use
   `ssh deploy@188.227.58.3 deploy <project>` with the restricted deploy key.
   The gateway pulls `latest`, so serialize publishers and retain the SHA tag
   for audit or rollback. Verify the new container, its health and existing
   services after deployment. Do not run a deployment as a read-only check.

## Useful checks

```sh
sudo docker ps
sudo docker stats --no-stream
sudo docker compose -f /opt/projects/github-widgets/compose.yaml config --quiet
sudo docker logs --tail 50 caddy
sudo docker logs --tail 50 github-widgets
sudo cat /etc/deploy/allowed-projects
curl -I https://github-widgets.kretoffer.com/
```

A proxy 502 means Caddy is reachable but its upstream is unavailable. Check
that the application container is running and bound to the configured loopback
port. Check logs without exposing request headers or secrets. Do not change
Cloudflare DNS or restart unrelated services merely to debug another project.
