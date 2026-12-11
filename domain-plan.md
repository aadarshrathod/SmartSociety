# Domain Plan

- Project: SmartSociety — AI-powered Society Management System
- First working flow: Complaint Management
- Domain preference: `.com`
- Domain ownership: Not purchased or supplied in this chat
- Budget: Not decided
- Registrar options: Cloudflare, BigRock
- Domain availability: Not checked
- Purchase and renewal price: Pending
- DNS setup: Pending
- Current application: `http://localhost:5173`
- Live/public status: No public deployment verified

## Planned URL list on one owned domain

Replace `your-domain.com` after the user supplies and purchases the actual domain. These are planned routes, not live links yet.

| Purpose | Planned URL | Status |
|---|---|---|
| Startup home | `https://your-domain.com/` | Planned |
| Product/demo app | `https://your-domain.com/app` | Planned |
| Complete portfolio | `https://your-domain.com/portfolio` | Planned |
| SmartSociety case study | `https://your-domain.com/portfolio/smartsociety` | Planned |
| About/founder | `https://your-domain.com/about` | Planned |
| Contact | `https://your-domain.com/contact` | Planned |
| Canonical `www` redirect | `https://www.your-domain.com/` → canonical root | Planned |

## DNS/deployment intent

- Point the root and `www` host to the chosen frontend/static host.
- Keep `/app` and API routing behind HTTPS and configure the frontend API origin explicitly.
- Do not publish a URL or claim the domain is configured until ownership, DNS, HTTPS, and a smoke test are verified.
