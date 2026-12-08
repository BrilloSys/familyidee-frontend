# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## VPS deployment

FamilyIdee runs the Nuxt container under `/opt/brillosys/familyidee-frontend`. The [Family-Idee API stack](https://github.com/BrilloSys/Family-Idee) owns Caddy and the shared `family-idee_edge` Docker network. Caddy serves both applications from the same HTTPS origin for authentication and uploads. The temporary public URL is `https://102.68.97.226`.

1. Allow inbound TCP 80 and 443 for Caddy and TCP 22 for deployment SSH. Nuxt listens on port 3000 on the Docker network. To use `vm193kmwi-docker.hcloud.app`, point its DNS A record at `102.68.97.226` and follow the hostname switch steps in the [API deployment runbook](https://github.com/BrilloSys/Family-Idee/blob/master/deploy/README.md).
2. Bootstrap and deploy the API stack with the shared Caddy routes. Check that `/healthz` returns HTTP 200 over HTTPS.
3. Create the frontend release directory over verified SSH and add a dedicated automation public key to the `brillosys` account's `authorized_keys` using the `restrict` option.

   ```bash
   ssh brillosys@102.68.97.226 'install -d -m 700 /opt/brillosys/familyidee-frontend /opt/brillosys/familyidee-frontend/releases'
   ```

4. Configure the GitHub `production` environment and its settings.

   | Name | Where | Value |
   | --- | --- | --- |
   | `DEPLOY_USER` | Production variable | `brillosys` |
   | `DEPLOY_HOSTNAME` | Production variable | Public HTTPS hostname or IP |
   | `DEPLOY_SSH_KNOWN_HOSTS` | Production variable | Verified OpenSSH known-hosts entry for the VPS IP |
   | `DEPLOY_SSH_KEY` | Production secret | Dedicated automation private key |
   | `DEPLOY_HOST` | Repository variable | `102.68.97.226` |

5. Set `DEPLOY_HOST` when the server and environment are ready. Run **Build and deploy FamilyIdee frontend** from `master` for the initial release. Subsequent pushes to `master` build, test, publish, and deploy the image automatically.

The workflow keeps the last healthy release at `/opt/brillosys/familyidee-frontend/current` and restores it if a new container fails health checks during rollout. After activation the workflow checks the frontend, the API, and the HTTP redirect from a GitHub-hosted runner.

During local development, Nuxt forwards `/api` and `/uploads` to the ASP.NET development endpoint at `https://localhost:44329`.
