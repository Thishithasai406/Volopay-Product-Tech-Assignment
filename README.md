# Handshake — Proposals That Stay Live After Claude Closes the Chat 

**Claude writes the proposal. Handshake closes the deal.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Try%20it-0f766e)](https://varied-filed-reef-travelling.trycloudflare.com)

Handshake is a proposal workspace for studios and agencies that already pay for Claude. Claude connects over MCP and drafts complete commercial offers — summary, scope, timeline, deliverables, pricing, payment schedule, team, and terms — directly into your workspace. You review and publish a live client link, watch opens in real time, and collect a signature without ever leaving the chat workflow.

There is no AI inside Handshake: zero model keys, zero token costs, zero markup on inference. The expensive part — the writing — happens on the customer's own Claude plan. Handshake only stores, serves, tracks, and signs.

## Table of Contents

- [ What Handshake Does](#-what-handshake-does)
- [ Core Features](#-core-features)
- [ Project Structure](#️-project-structure)
- [ Technology Stack](#️-technology-stack)
- [ Accounts & Security](#-accounts--security)
- [ API Endpoints](#-api-endpoints)
- [ Proposal Lifecycle](#-proposal-lifecycle)
- [ Client Signing Flow](#️-client-signing-flow)
- [ MCP Integration](#-mcp-integration)
- [ Dashboard Analytics](#-dashboard-analytics)
- [ System Architecture](#️-system-architecture)
- [ Deploy & Public URL](#️-deploy--public-url)
- [ Verification Status](#-verification-status)
- [ Current Limitations](#️-current-limitations)
- [ Key Differentiator](#-key-differentiator)
- [ Claude Integration Setup](#-claude-integration-setup)
- [ Contributing](#-contributing)
- [ Acknowledgments](#-acknowledgments)


(⬆ Back to top)

##  What Handshake Does

Handshake is for freelancers, agencies, and consultants who send five to thirty proposals a month. The problem is that proposals live in docs, PDFs, and chat scrollback — nobody knows if the client opened it, edits get lost in email, and signatures are a whole separate tool.

Now, why not just use Claude? Because Claude can *write* a proposal — but a chat can't keep a live link, can't track who opened it, can't collect a signature, and can't remember where the deal stands next week. **Handshake is the part Claude can't be.**

And here's the part that matters for the business: there is zero AI cost to us. The customer's own Claude plan does the writing over MCP. We only sell the live, trackable, signable page — our entire cost is a JSON file and a static page.

For every deal, Handshake answers four questions:

1. **Where is the proposal?** — a stable live link, not a scrollback message.
2. **Is the client reading it?** — every open is recorded with a timestamp.
3. **Did they say yes?** — a signature with name and time, stored on the proposal.
4. **What needs a follow-up?** — drafts, unopened sends, and expiring offers surface automatically.

For every proposal, Handshake evaluates:

- Stage (draft → live → viewed → won)
- Open count and recency
- Valid-until expiry
- Signature status
- Full commercial content written by Claude

The system then produces:

```
Claude brief → Draft proposal → Live link → Open tracking → Signature → Won deal
```

(⬆ Back to top)

##  Core Features

### 1. Account-Based Workspaces
Email + password signup and login. Passwords are hashed with scrypt + salt — never stored in plaintext. Each account owns a workspace containing its proposals, opens, and signatures. The dashboard refuses to open without a valid session, and logging in rotates the session token.

### 2. Claude-Native Proposal Writing
Claude connects through MCP and calls `create_proposal` with a complete commercial offer: narrative sections, phases with week counts, deliverables, priced line items, a payment schedule, team members, outcomes, and assumptions. The writing happens on the customer's own Claude plan — Handshake never calls a model.

### 3. Live Client Proposal Page
Each published proposal gets a stable public URL (`/p/:id`) that renders the full offer professionally: cover, summary, numbered sections, deliverables checklist, timeline, outcomes grid, payment schedule bars, team cards, assumptions, and an investment breakdown with a mix bar and itemized table.

### 4. View Tracking & Follow-Up Signals
Every client open is recorded. The dashboard surfaces opens per proposal, last-opened time, 14-day open charts on every card, attention flags ("Not opened", "Expiring soon"), and a follow-up filter — so you know who went quiet before the deal dies.

### 5. E-Signature on the Client Page
Clients scroll the proposal and hit a sticky **Sign & accept** bar that jumps to the signature block. Signing records the client's full name and timestamp and flips the proposal to Won. Expired offers and preview mode (`?v=0`) correctly disable signing.

### 6. Real Dashboard Analytics
Pipeline stats (open value, signed value, total opens), a 14-day opens chart, close-rate donut, recent activity feed, largest-proposals ranking, stage filters, search, card and board views, and keyboard shortcuts (`N` = new, `/` = search).

### 7. Claude Connection Status
The server records the last time Claude's connector called the MCP endpoint. The dashboard shows a live chip — "Claude not linked" or "Claude · 2m ago" — so you always know the connector is alive.

### 8. Landing Page That Reflects Reality
Signed-in visitors see a "Your book" section on the landing page with their real pipeline stats and top deals. Signed-out visitors see only marketing — no sample data anywhere.

(⬆ Back to top)

##  Project Structure

```
handshake/
├── server.js              # Single-file backend: REST API, auth, public endpoints, MCP server
├── demo.js                # Optional sample pipeline (used by --demo reset only)
├── data.json              # JSON store: accounts, workspaces, proposals (gitignore in production)
├── package.json           # Zero dependencies, Node >= 18
├── cloudflared.exe        # Optional tunnel binary for exposing localhost to Claude
├── VIDEO_SCRIPT.md        # Demo video script
├── README.md
└── public/                # Static frontend (no build step)
    ├── index.html         # Landing page + signup/login + live "Your book" section
    ├── app.html           # Dashboard: stats, insights, filters, proposal editor drawer
    ├── p.html             # Client-facing proposal page with signing
    ├── style.css          # Full theme: glass/aurora design system
    └── common.js          # Shared helpers: $, esc, money, ago, charts, reveal
```

(⬆ Back to top)

##  Technology Stack

**Backend**
- Node.js (>= 18), zero npm dependencies
- `http` module REST API
- `crypto.scrypt` password hashing, `crypto.timingSafeEqual` verification
- JSON file persistence with debounced writes
- MCP Streamable HTTP transport (JSON-RPC over POST)

**Frontend**
- Vanilla HTML / CSS / JavaScript — no framework, no build step
- Custom glassmorphism design system (Fraunces + Outfit + IBM Plex Mono)
- SVG charts rendered inline (sparklines, area charts, donuts, mix bars)
- `localStorage` session persistence

**Ops**
- Optional Cloudflare quick tunnel (`cloudflared.exe`) for public HTTPS
- `DATA_DIR` / `BASE_URL` / `PORT` environment configuration

(⬆ Back to top)

##  Accounts & Security

| Concern | Implementation |
|---|---|
| Passwords | scrypt + per-account salt, timing-safe comparison |
| Dashboard auth | Session token (`hs_session`), rotated on every login |
| Dashboard API | Accepts session tokens only — raw workspace keys get 404 |
| MCP credential | Workspace key embedded in the `/mcp/<key>` URL — treat as private |
| Client links | Unguessable proposal IDs; drafts return 404 publicly |
| Preview mode | `?v=0` renders without view tracking or signing |
| Signing | Stores name + timestamp only — no other client data collected |

(⬆ Back to top)

##  API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/signup` | Create account + workspace, returns session |
| `POST` | `/api/login` | Verify credentials, rotate session, returns session |
| `GET` | `/api/ws/:session/proposals` | Workspace info + all proposals (session auth) |
| `POST` | `/api/ws/:session/proposals` | Create a proposal manually |
| `PUT` | `/api/ws/:session/proposals/:id` | Update proposal fields / status |
| `DELETE` | `/api/ws/:session/proposals/:id` | Delete a proposal |
| `GET` | `/api/public/:id` | Public proposal page data (counts a view unless `?v=0`) |
| `POST` | `/api/public/:id/accept` | Record client signature |
| `POST` | `/mcp/:workspace-key` | MCP JSON-RPC endpoint (tools below) |
| `GET` | `/`, `/app`, `/p/:id` | Static pages |

(⬆ Back to top)

##  Proposal Lifecycle

```
DRAFT ──publish──▶ LIVE (sent) ──client opens──▶ VIEWED ──client signs──▶ WON (accepted)
  ▲                    │                            │
  └────unpublish───────┘                            └──expires──▶ offer expires
```

- **Draft** — private. Only the workspace can see it. The public URL returns 404.
- **Live** — shareable client link is active. Every open is counted.
- **Viewed** — at least one recorded open; attention flags watch for silence.
- **Won** — signed by the client; signature name + timestamp stored.
- **Expired** — `valid_until` passed; the page shows an expired notice instead of the sign form.

(⬆ Back to top)

##  Client Signing Flow

1. Client opens the `/p/:id` link from any device.
2. They scroll the full proposal — cover, scope, timeline, pricing, payment schedule, team, terms.
3. A sticky bottom bar shows the total and a **Sign & accept** button at all times.
4. The button jumps to the signature block, which shows the total, validity date, and a 3-step explanation.
5. Client types their full name → **Sign and accept** → confetti, signed state with name + timestamp.
6. The dashboard activity feed records the signature immediately.

(⬆ Back to top)

##  MCP Integration

Transport: Streamable HTTP — JSON-RPC over `POST /mcp/<workspace-key>`.

| Tool | What it does |
|---|---|
| `create_proposal` | Creates a draft with the full commercial offer; returns edit + share links |
| `update_proposal` | Changes fields of an existing proposal |
| `publish_proposal` | Makes it live (or takes it back to draft) |
| `list_proposals` | Status, views, totals — filterable by stage |
| `get_proposal` | Full detail incl. view count, last viewed, signature |

Claude writes the commercial content — Handshake only stores, serves, tracks, and signs it. Every MCP call updates `lastMcpAt`, which powers the dashboard's Claude status chip.

(⬆ Back to top)

##  Dashboard Analytics

- **Stat cards** — proposal count, open pipeline value, signed value, total client opens (animated count-ups).
- **Opens chart** — client opens per day over the last 14 days.
- **Close-rate donut** — signed vs. still-open vs. private drafts.
- **Activity feed** — drafts created, proposals opened, signatures collected.
- **Largest proposals** — horizontal bars ranked by value.
- **Per-card analytics** — 7-day sparkline, open count, live-days, validity, source (Claude/manual).
- **Proposal drawer** — 6-stat summary, 14-day opens chart, full editor, publish/unpublish, duplicate, delete, copy link.

(⬆ Back to top)

##  System Architecture

```
                 ┌──────────────────────┐
                 │   Claude (MCP)       │
                 │  create/update/      │
                 │  publish/list/get    │
                 └──────────┬───────────┘
                            │ JSON-RPC over HTTPS
                            ▼
┌──────────────┐   ┌──────────────────────┐   ┌───────────────────┐
│  Landing /   │   │   server.js (Node)   │   │  Client browser   │
│  Dashboard   │──▶│  REST + MCP + static │◀──│  /p/:id proposal  │
│  (session)   │   │  scrypt auth         │   │  view + sign      │
└──────────────┘   └──────────┬───────────┘   └───────────────────┘
                              │
                              ▼
                     ┌─────────────────┐
                     │   data.json     │
                     │ accounts        │
                     │ workspaces      │
                     │ proposals       │
                     └─────────────────┘
```

(⬆ Back to top)

##  Deploy & Public URL

Claude's servers cannot reach `localhost` — the MCP endpoint must be public `https://`.

**Option A — deploy** (Render / Railway / Fly.io):
- Start command: `node server.js`
- Attach a volume, set `DATA_DIR=/data`
- Set `BASE_URL=https://your-app.example.com`

**Option B — tunnel local dev** (bundled `cloudflared.exe`):
```bash
.\cloudflared.exe tunnel --url http://localhost:3000
# → https://something.trycloudflare.com
BASE_URL=https://something.trycloudflare.com node server.js
```

Environment variables:

| Var | Purpose | Default |
|---|---|---|
| `PORT` | Listen port | `3000` |
| `DATA_DIR` | Location of `data.json` | project folder |
| `BASE_URL` | Public base URL for links Claude returns | derived from request host |

(⬆ Back to top)

##  Verification Status

| Component | Status |
|---|---|
| Signup / login / session rotation | ✅ Verified end-to-end |
| Dashboard session lock (key bypass rejected) | ✅ Verified — raw keys return 404 |
| Proposal CRUD + publish flow | ✅ Verified |
| Public proposal render (all sections) | ✅ Verified with live Claude-written proposal |
| Client signature → Won | ✅ Verified |
| View tracking / preview mode | ✅ Verified |
| MCP tools via Claude connector | ✅ Verified — real proposal created through Claude |
| Claude status chip (`lastMcpAt`) | ✅ Verified |
| Landing "Your book" live stats | ✅ Implemented (session-gated) |


(⬆ Back to top)

##  Current Limitations

- **Storage** — single JSON file; fine for a demo/small studio, not multi-tenant scale. Move to SQLite/Postgres for production.
- **No e-mail notifications** — opens and signatures only show inside the dashboard.
- **Manual editing coverage** — the dashboard edits core fields, sections, line items, and team; phases, payments, outcomes, deliverables, and assumptions are currently Claude-written (editable via `update_proposal`).
- **Quick tunnels are ephemeral** — the `trycloudflare.com` URL changes when the tunnel restarts; use a named tunnel or real deploy for a permanent URL.
- **Single process** — no clustering; the debounced JSON save assumes one writer.

(⬆ Back to top)

##  Key Differentiator

Generic proposal tools either (a) live inside a chat and vanish, or (b) charge you for AI tokens on top of hosting.

Handshake does neither. The writing stays on the customer's own Claude plan via MCP, and Handshake owns the part that actually closes deals: a live editable link, open tracking, follow-up signals, expiry, and a signature — for the cost of a JSON file and a static page.

```
CHAT MESSAGE          HANDSHAKE
─────────────         ─────────────────────────────────
"Here's your proposal" → live link that never dies
"Did they see it?"     → open count + last-seen + 14-day chart
"They said yes"        → signed name + timestamp on the deal
```

(⬆ Back to top)

##  Claude Integration Setup

1. **Public URL** — deploy the app or run the bundled tunnel (see above).
2. **Copy your MCP link** — dashboard → **Connect Claude** → `https://YOUR-APP/mcp/<workspace-key>`.
3. **Add the connector** — Claude → Settings → Connectors → Add custom connector → paste the link.
4. **Ask in plain language**:
   > Draft a proposal for Bluebird Dental: a four-week social launch for the new clinic. Price it in USD, include phases, deliverables, a payment schedule, and leave it as a draft.
5. **Review → publish → share** — edit in `/app`, hit Publish, send the client link.
6. **Follow up with Claude**:
   > Which proposals were opened but not signed? Draft a follow-up for each.

(⬆ Back to top)

##  Contributing

Handshake is a zero-dependency Node.js app — clone it, `npm start`, and you're running. The frontend is plain HTML/CSS/JS in `public/`; the entire backend is `server.js`. PRs welcome for tests, notifications, and richer editors.


## 🙏 Acknowledgments

- **Anthropic** — Claude and the MCP protocol that makes the whole thing possible
- **Cloudflare** — quick tunnels for public HTTPS during development
- **Node.js** — the entire backend in one file, zero dependencies


(⬆ Back to top)
