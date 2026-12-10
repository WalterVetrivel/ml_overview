# Security

This is a static teaching website with no server, no accounts and no stored visitor data.

If you find a security problem, please do not open a public issue. Instead, use GitHub's [private vulnerability reporting](https://github.com/WalterVetrivel/ml_overview/security/advisories/new) for this repository. We will reply as soon as we can.

Protections in place:

- A Content Security Policy on every page (`default-src 'none'`, scripts and styles only from this site, with hashes for the few inline ones).
- Trusted Types (`require-trusted-types-for 'script'`): only Svelte's own policy and a policy that allows the playground's worker file can create HTML or script URLs.
- No raw HTML is rendered from strings; ESLint enforces this.
- No third-party scripts or requests.
- Dependencies are pinned and checked with `npm audit` in CI; Dependabot proposes updates weekly.
- GitHub Actions are pinned to commit SHAs with the smallest permissions they need.
