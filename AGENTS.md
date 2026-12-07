# Maintenance instructions

- Keep this project a fixed, server-side shortcut to the Hanbom High School website.
- Read README.md, SECURITY.md, docs/domains.md, and DEVELOPMENT.md before changing behavior.
- Preserve the fixed HTTPS destination. Never accept a redirect target from a URL, query, header, body, cookie, or external API.
- Only GET and HEAD may return 308. Other methods must return 405 without Location. Do not forward request bodies or proxy the school website.
- Keep the intentional empty fragment at the end of Location unless browser fragment inheritance has been reviewed.
- Keep the runtime dependency-free. Do not introduce client JavaScript, trackers, cookies, databases, or secrets for a redirect.
- Preserve GPL-3.0-or-later notices. The GNU license text itself must remain unmodified. School trademarks and website content are separate third-party rights.
- Use the Cloudflare CLI (`cf`) and the checked-in Build Output generator. Do not add GitHub Actions or a second deployment system.
- Production deploys only from main through Cloudflare Workers Builds. Do not enable pull request deployments with production credentials.
- Store credentials only in Cloudflare's managed build credentials. Never print or commit token values.
- Run npm run check, npm run audit, and npm run build before changing production. Run npm run smoke after deployment, and verify changed custom domains over HTTPS.
- Record implementation decisions, actual verification results, deployment limitations, and source references in docs/development/. Never report a planned or blocked action as completed.
