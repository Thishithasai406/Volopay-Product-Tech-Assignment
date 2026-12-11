// Handshake — proposals that Claude writes and your app keeps alive.
// Zero dependencies. No AI inside. Node 18+.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const DEMO = require('./demo');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname;
const FILE = path.join(DATA_DIR, 'data.json');
const PUB = path.join(__dirname, 'public');

// ---------- tiny JSON store ----------
let db = { workspaces: {}, proposals: {}, accounts: {} };
try { db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
db.workspaces = db.workspaces || {};
db.proposals = db.proposals || {};
db.accounts = db.accounts || {};
let timer;
const save = () => { clearTimeout(timer); timer = setTimeout(() => fs.writeFile(FILE, JSON.stringify(db, null, 2), () => {}), 100); };
const persist = () => { clearTimeout(timer); fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); };
const rid = (n) => crypto.randomBytes(n).toString('hex');
const now = () => new Date().toISOString();
const passHash = (password, salt) => crypto.scryptSync(String(password), salt, 64).toString('hex');
const checkPass = (account, password) => {
  try { return crypto.timingSafeEqual(Buffer.from(account.passHash, 'hex'), Buffer.from(passHash(password, account.passSalt), 'hex')); }
  catch { return false; }
};
function onDay(offset, hour = 10) {
  const d = new Date();
  d.setHours(hour, 18, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString();
}
const day = (offset) => onDay(offset).slice(0, 10);

// ---------- proposal helpers ----------
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

function clean(input, base = {}) {
  const p = { ...base };
  if ('title' in input) p.title = str(input.title, 160);
  if ('client_name' in input) p.client = str(input.client_name, 120);
  if ('client' in input) p.client = str(input.client, 120);
  if ('client_email' in input) p.email = str(input.client_email, 160);
  if ('email' in input) p.email = str(input.email, 160);
  if ('summary' in input) p.summary = str(input.summary, 3000);
  if ('currency' in input) p.currency = /^[A-Za-z]{3}$/.test(input.currency) ? input.currency.toUpperCase() : 'USD';
  if ('valid_until' in input) p.validUntil = str(input.valid_until, 20);
  if ('validUntil' in input) p.validUntil = str(input.validUntil, 20);
  if ('sector' in input) p.sector = str(input.sector, 60);
  if ('notes' in input) p.notes = str(input.notes, 2000);
  if (Array.isArray(input.phases))
    p.phases = input.phases.slice(0, 12).map((t) => ({ name: str(t.name, 80), weeks: Math.max(0, Math.round(num(t.weeks, 1) * 10) / 10), detail: str(t.detail, 500) })).filter((t) => t.name);
  if (Array.isArray(input.payments))
    p.payments = input.payments.slice(0, 8).map((t) => ({ label: str(t.label, 80), percent: Math.max(0, Math.min(100, num(t.percent, 0))) })).filter((t) => t.label);
  if (Array.isArray(input.outcomes))
    p.outcomes = input.outcomes.slice(0, 8).map((t) => ({ label: str(t.label, 40), detail: str(t.detail || t.value, 80) })).filter((t) => t.label || t.detail);
  if (Array.isArray(input.deliverables))
    p.deliverables = input.deliverables.slice(0, 30).map((x) => str(typeof x === 'string' ? x : (x && (x.item || x.text)) || '', 240)).filter(Boolean);
  if (Array.isArray(input.team))
    p.team = input.team.slice(0, 12).map((t) => ({ name: str(t.name, 80), role: str(t.role, 160) })).filter((t) => t.name || t.role);
  if (Array.isArray(input.assumptions))
    p.assumptions = input.assumptions.slice(0, 20).map((x) => str(typeof x === 'string' ? x : '', 400)).filter(Boolean);
  if (Array.isArray(input.sections))
    p.sections = input.sections.slice(0, 20).map((s) => ({ heading: str(s.heading, 120), body: str(s.body, 4000) }));
  if (Array.isArray(input.line_items || input.items))
    p.items = (input.line_items || input.items).slice(0, 50).map((i) => ({
      description: str(i.description, 200), qty: Math.max(0, num(i.quantity ?? i.qty, 1)), price: Math.max(0, num(i.unit_price ?? i.price, 0)),
    }));
  return p;
}
const total = (p) => (p.items || []).reduce((s, i) => s + i.qty * i.price, 0);

function newProposal(ws, input) {
  const base = { id: rid(5), ws, title: 'Untitled proposal', client: '', email: '', sector: '', summary: '', notes: '', sections: [], items: [], phases: [], payments: [], outcomes: [], deliverables: [], team: [], assumptions: [], currency: 'USD', validUntil: '',
    status: 'draft', views: 0, viewLog: [], signedBy: null, signedAt: null, createdAt: now(), updatedAt: now(), source: 'claude' };
  const p = clean(input, base);
  db.proposals[p.id] = p; save(); return p;
}
const wsProposals = (ws) => Object.values(db.proposals).filter((p) => p.ws === ws).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const owned = (ws, id) => { const p = db.proposals[id]; return p && p.ws === ws ? p : null; };

function place(ws, input, extra) {
  const p = newProposal(ws, input);
  Object.assign(p, extra);
  p.updatedAt = extra.signedAt || (extra.viewLog && extra.viewLog.at(-1)) || extra.createdAt || p.updatedAt;
  return p;
}

function applyDemo(ws) {
  DEMO.forEach((row) => {
    const input = { ...row.input };
    if (row.valid != null) input.valid_until = day(row.valid);
    const viewLog = (row.views || []).map((n, i) => onDay(n, 9 + (i % 8)));
    place(ws, input, {
      source: row.source || 'claude',
      status: row.status || 'draft',
      notes: row.notes || '',
      createdAt: onDay(row.created || 0, 10),
      views: viewLog.length,
      viewLog,
      signedBy: row.signedBy || null,
      signedAt: row.signed != null ? onDay(row.signed, 16) : null,
    });
  });
  save();
}

function _retiredDemoBook() {
  const book = [
    {
      input: {
        title: 'Brand, site, and a second office', client_name: 'Harbor & Co.', client_email: 'maya@harborandco.example', currency: 'USD', valid_until: day(-2),
        summary: 'Harbor is opening a second office and the current site still reads like a three-person practice. This engagement gives the firm a calmer identity and a site that can carry partner bios, matters, and a private intake.',
        sections: [
          { heading: 'The brief', body: 'Partners want the new office to feel established on day one. The wordmark, the photography, and the site all have to survive a conservative client base without looking dated.' },
          { heading: 'Scope', body: 'Identity system (wordmark, color, type, stationery), a six-page marketing site, and a one-hour handover with the office manager.' },
          { heading: 'Timeline', body: 'Weeks 1–2 discovery and direction. Weeks 3–4 design. Weeks 5–6 build, content entry, and launch.' },
          { heading: 'Terms', body: 'Half to begin, half on launch. Two revision rounds in each phase. Stock photography and font licenses billed at cost.' },
        ],
        line_items: [
          { description: 'Identity system', quantity: 1, unit_price: 6200 },
          { description: 'Six-page marketing site', quantity: 1, unit_price: 9800 },
          { description: 'Launch and training (hours)', quantity: 8, unit_price: 300 },
        ],
      },
      extra: { source: 'claude', status: 'accepted', createdAt: onDay(-21, 9), views: 11, signedBy: 'Maya Chen', signedAt: onDay(-9, 16),
        viewLog: [-20, -19, -18, -17, -16, -15, -13, -12, -11, -10, -9].map((n) => onDay(n, 11)),
        notes: 'Signed. Second invoice goes out on launch week.' },
    },
    {
      input: {
        title: 'Pitch system for new work', client_name: 'Oak & Iron Architecture', client_email: 'jonah@oakandiron.example', currency: 'USD', valid_until: day(-4),
        summary: 'A reusable narrative and a small library of slides so Oak & Iron can answer a public shortlist in two days instead of two weeks.',
        sections: [
          { heading: 'Scope', body: 'A master story, twelve slide types, and a one-page leave-behind. We will rebuild two recent pitches in the new system so the team can see it under pressure.' },
          { heading: 'Timeline', body: 'Three weeks. Week one is interviews with the three partners. Weeks two and three are the system and the sample pitches.' },
          { heading: 'Terms', body: 'Fixed fee. One round of partner comments after the first draft of the story, one after the slides.' },
        ],
        line_items: [
          { description: 'Narrative and deck system', quantity: 1, unit_price: 5400 },
          { description: 'Template library and two sample pitches', quantity: 1, unit_price: 2250 },
        ],
      },
      extra: { source: 'manual', status: 'accepted', createdAt: onDay(-16, 14), views: 4, signedBy: 'Jonah Hale', signedAt: onDay(-7, 11),
        viewLog: [-15, -14, -10, -8].map((n) => onDay(n, 15)), notes: 'They want the leave-behind printed on uncoated stock.' },
    },
    {
      input: {
        title: 'Four-week social launch', client_name: 'Bluebird Dental', client_email: 'hello@bluebird.example', currency: 'USD', valid_until: day(26),
        summary: 'A content system and four weeks of production for the new clinic opening in January. The goal is a full book of posts before the doors open, not a strategy deck that sits in a folder.',
        sections: [
          { heading: 'Scope', body: 'Message house, a shot list, sixteen posts, four short films cut down from one clinic walkthrough, and the ad account structure for the opening week.' },
          { heading: 'Timeline', body: 'Week 1 system and shot list. Weeks 2–4 production, with a Monday review each week.' },
          { heading: 'Terms', body: 'Net 14 from the invoice date. Patient photography needs a signed release from the clinic before the shoot.' },
        ],
        line_items: [
          { description: 'Content system and shot list', quantity: 1, unit_price: 2800 },
          { description: 'Weekly production', quantity: 4, unit_price: 720 },
          { description: 'Opening-week ad setup', quantity: 1, unit_price: 800 },
        ],
      },
      extra: { source: 'claude', status: 'viewed', createdAt: onDay(-10, 9), views: 9,
        viewLog: [-8, -7, -6, -5, -4, -3, -2, -1, 0].map((n) => onDay(n, 18)),
        notes: 'Office manager is the buyer. Dentist wants to approve faces before anything posts.' },
    },
    {
      input: {
        title: 'Brand refresh and marketing site', client_name: 'Northwind Coffee Co.', client_email: 'hello@northwind.example', currency: 'USD', valid_until: day(14),
        summary: 'A six-week engagement to sharpen the Northwind brand and launch a fast, story-led site in time for the spring wholesale catalog.',
        sections: [
          { heading: 'Scope', body: 'Brand audit, a tighter visual identity, and a five-page marketing site the wholesale manager can update without a developer.' },
          { heading: 'Timeline', body: 'Weeks 1–2 discovery and identity. Weeks 3–5 design and build. Week 6 launch and a short handover.' },
          { heading: 'Terms', body: '50% to start, 50% on launch. Two rounds of revisions are included in each phase.' },
        ],
        line_items: [
          { description: 'Brand identity', quantity: 1, unit_price: 3200 },
          { description: 'Website design and build', quantity: 1, unit_price: 5400 },
          { description: 'Launch support (hours)', quantity: 10, unit_price: 120 },
        ],
      },
      extra: { source: 'sample', status: 'sent', createdAt: onDay(-1, 8), views: 0, viewLog: [], notes: 'Just published. Send the link after their Monday tasting.' },
    },
    {
      input: {
        title: 'Spring enrollment campaign', client_name: 'Meridian Schools', client_email: 'admissions@meridian.example', currency: 'USD', valid_until: day(9),
        summary: 'A campaign for open-house season: one clear offer, a landing page parents can finish on a phone, and a short email series for families who started an application and stopped.',
        sections: [
          { heading: 'Scope', body: 'Offer and audience notes from the admissions team, campaign creative, one landing page, and five emails. We are not redesigning the main school site.' },
          { heading: 'Timeline', body: 'Research in week one. Creative and build across weeks two and three. The page needs to be live ten days before the first open house.' },
          { heading: 'Terms', body: 'Purchase order required before kickoff. Two rounds of comments from admissions, one from the head of school.' },
        ],
        line_items: [
          { description: 'Research and offer', quantity: 1, unit_price: 2400 },
          { description: 'Campaign creative', quantity: 1, unit_price: 6100 },
          { description: 'Landing page and five emails', quantity: 1, unit_price: 3750 },
        ],
      },
      extra: { source: 'claude', status: 'viewed', createdAt: onDay(-13, 12), views: 5,
        viewLog: [-12, -10, -9, -7, -5].map((n) => onDay(n, 9)),
        notes: 'Gone quiet since last week. Procurement asked for a one-page version for the board.' },
    },
    {
      input: {
        title: 'Catalog story for the spring drop', client_name: 'Sable Ceramics', client_email: 'studio@sable.example', currency: 'USD', valid_until: day(7),
        summary: 'A short film and a catalog that treat the spring drop as a collection, not a grid of product photos. Built for wholesale buyers who already know the clay.',
        sections: [
          { heading: 'Scope', body: 'One brand film under two minutes, a 16-page catalog, and stills pulled from the same shoot so the film and the print piece match.' },
          { heading: 'Terms', body: 'Travel for the kiln day is included inside the city. A second shoot day is a change order.' },
        ],
        line_items: [
          { description: 'Brand story film', quantity: 1, unit_price: 2600 },
          { description: 'Catalog design and production', quantity: 1, unit_price: 1550 },
        ],
      },
      extra: { source: 'manual', status: 'sent', createdAt: onDay(-8, 15), views: 0, viewLog: [],
        notes: 'Link sent eight days ago and never opened. Call Friday before you rewrite it.' },
    },
    {
      input: {
        title: 'Q1 retainer', client_name: 'Kite Logistics', client_email: 'brand@kite.example', currency: 'USD', valid_until: day(21),
        summary: 'Three months of campaign work around the new regional hubs: monthly strategy, production, and a reporting rhythm the commercial team will actually read.',
        sections: [
          { heading: 'Scope', body: 'A monthly working session, one campaign in market each month, and a single-page report tied to hub inquiries rather than vanity reach.' },
          { heading: 'Why a retainer', body: 'The hub openings are staggered. A project fee would restart contracting every month. A quarter lets the work compound.' },
          { heading: 'Terms', body: 'Billed monthly. Either side can stop with thirty days’ notice after the first month. Unused production does not roll over.' },
        ],
        line_items: [
          { description: 'Monthly strategy', quantity: 3, unit_price: 4000 },
          { description: 'Campaign production', quantity: 3, unit_price: 2800 },
          { description: 'Reporting', quantity: 3, unit_price: 1200 },
        ],
      },
      extra: { source: 'claude', status: 'draft', createdAt: onDay(-2, 11), views: 0, viewLog: [],
        notes: 'Hold. They have not confirmed Q1 headcount. Do not publish yet.' },
    },
    {
      input: {
        title: 'Launch page and welcome series', client_name: 'Vela Fitness', client_email: 'founders@vela.example', currency: 'USD', valid_until: day(18),
        summary: 'A single launch page and a five-email welcome series for the January membership opening. Small on purpose: the product is still changing every week.',
        sections: [
          { heading: 'Scope', body: 'One page, five emails, and art direction for the photography they already shot. No app screens in this round.' },
          { heading: 'Timeline', body: 'Ten working days from kickoff. Copy locked on day four so design is not waiting on the founders.' },
        ],
        line_items: [
          { description: 'Launch page', quantity: 1, unit_price: 3200 },
          { description: 'Welcome series, five emails', quantity: 1, unit_price: 1800 },
          { description: 'Art direction (hours)', quantity: 6, unit_price: 150 },
        ],
      },
      extra: { source: 'manual', status: 'draft', createdAt: onDay(0, 8), views: 0, viewLog: [], notes: 'Drafted this morning. Founders review tomorrow.' },
    },
    {
      input: {
        title: 'Retail pop-up, two weekends', client_name: 'Fieldnote Outdoor', client_email: 'retail@fieldnote.example', currency: 'USD', valid_until: day(29),
        summary: 'Identity and spatial graphics for a two-weekend pop-up in a borrowed storefront. The job is to make a temporary room feel like the brand people already buy online.',
        sections: [
          { heading: 'Scope', body: 'A small identity for the pop-up (not a full rebrand), wall graphics, a window scheme, and two on-site days for install and the first trading morning.' },
          { heading: 'Timeline', body: 'Design locked two weeks before install. Print needs five working days, so comments cannot slip past the Friday review.' },
          { heading: 'Terms', body: 'Print and vinyl billed at cost against a written estimate. On-site days are the two included here; a third day is $730.' },
        ],
        line_items: [
          { description: 'Pop-up concept and identity', quantity: 1, unit_price: 3100 },
          { description: 'Spatial graphics', quantity: 1, unit_price: 4200 },
          { description: 'On-site days', quantity: 2, unit_price: 730 },
        ],
      },
      extra: { source: 'claude', status: 'viewed', createdAt: onDay(-6, 10), views: 7,
        viewLog: [-5, -4, -3, -2, -2, -1, 0].map((n) => onDay(n, 13)),
        notes: 'Landlord approved the window vinyl this morning.' },
    },
  ];
  book.forEach((row) => place(ws, row.input, row.extra));
  save();
}

// ---------- MCP (Streamable HTTP, JSON responses) ----------
const itemSchema = { type: 'object', properties: { description: { type: 'string' }, quantity: { type: 'number' }, unit_price: { type: 'number' } }, required: ['description', 'unit_price'] };
const secSchema = { type: 'object', properties: { heading: { type: 'string' }, body: { type: 'string' } }, required: ['heading', 'body'] };
const fields = {
  title: { type: 'string', description: 'Proposal title' },
  client_name: { type: 'string', description: 'Client or company name' },
  client_email: { type: 'string' },
  sector: { type: 'string', description: 'Client industry, e.g. Specialty coffee' },
  summary: { type: 'string', description: 'Executive summary, 2-4 specific sentences' },
  outcomes: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, detail: { type: 'string' } }, required: ['label', 'detail'] }, description: 'Four facts for the cover, e.g. Engagement / 6 weeks' },
  sections: { type: 'array', items: secSchema, description: 'Narrative sections. Use headings The situation, Approach, and Next steps.' },
  phases: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, weeks: { type: 'number' }, detail: { type: 'string' } }, required: ['name', 'weeks'] }, description: 'Timeline phases for the chart' },
  deliverables: { type: 'array', items: { type: 'string' }, description: 'Concrete things the client receives' },
  line_items: { type: 'array', items: itemSchema, description: 'Priced line items' },
  payments: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, percent: { type: 'number' } }, required: ['label', 'percent'] }, description: 'Payment milestones. Percents should add up to 100.' },
  team: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, role: { type: 'string' } }, required: ['name', 'role'] }, description: 'Who does the work, by role' },
  assumptions: { type: 'array', items: { type: 'string' }, description: 'Commercial assumptions and what is not included' },
  currency: { type: 'string', description: '3-letter ISO code, e.g. USD, INR, EUR' },
  valid_until: { type: 'string', description: 'Offer expiry, YYYY-MM-DD' },
};
const TOOLS = [
  { name: 'create_proposal', description: 'Create a client proposal in Handshake as a draft. Write the full commercial offer: summary, situation, approach, next steps, phases, deliverables, priced line items, a payment schedule that sums to 100, team, and assumptions. Returns an edit link and a client share link.',
    inputSchema: { type: 'object', properties: fields, required: ['title', 'client_name'] } },
  { name: 'update_proposal', description: 'Update fields of an existing proposal. Only send fields that change; sections and line_items replace the whole list.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, ...fields }, required: ['id'] } },
  { name: 'publish_proposal', description: 'Make a proposal live so the client can open the share link, or take it back to draft.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, publish: { type: 'boolean', description: 'true = live, false = back to draft' } }, required: ['id'] } },
  { name: 'list_proposals', description: 'List proposals with status (draft, sent, viewed, accepted), views and totals. Use to follow up on deals.',
    inputSchema: { type: 'object', properties: { status: { type: 'string', enum: ['draft', 'sent', 'viewed', 'accepted'] } } } },
  { name: 'get_proposal', description: 'Get one proposal in full, including view count, last viewed time and signature.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
];

const fmt = (p) => `${p.currency} ${total(p).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
function brief(p, base) {
  return { id: p.id, title: p.title, client: p.client, status: p.status, total: fmt(p), views: p.views, lastViewed: p.viewLog.at(-1) || null,
    signedBy: p.signedBy, edit_link: `${base}/app?open=${p.id}`, share_link: `${base}/p/${p.id}` };
}

function callTool(ws, name, a, base) {
  a = a || {};
  const text = (o) => ({ content: [{ type: 'text', text: typeof o === 'string' ? o : JSON.stringify(o, null, 2) }] });
  const fail = (m) => ({ isError: true, content: [{ type: 'text', text: m }] });
  switch (name) {
    case 'create_proposal': {
      if (!str(a.title, 5) || !str(a.client_name, 2)) return fail('title and client_name are required');
      const p = newProposal(ws, a);
      return text({ message: 'Draft created. The user can review and edit it, then publish.', ...brief(p, base) });
    }
    case 'update_proposal': {
      const p = owned(ws, a.id); if (!p) return fail('Proposal not found');
      Object.assign(p, clean(a, p)); p.updatedAt = now(); save();
      return text({ message: 'Updated.', ...brief(p, base) });
    }
    case 'publish_proposal': {
      const p = owned(ws, a.id); if (!p) return fail('Proposal not found');
      const live = a.publish !== false;
      if (live && p.status === 'draft') p.status = 'sent';
      if (!live && p.status !== 'accepted') p.status = 'draft';
      p.updatedAt = now(); save();
      return text({ message: live ? 'Live. Send the share_link to the client.' : 'Back to draft.', ...brief(p, base) });
    }
    case 'list_proposals': {
      let l = wsProposals(ws); if (a.status) l = l.filter((p) => p.status === a.status);
      return text({ count: l.length, proposals: l.map((p) => brief(p, base)) });
    }
    case 'get_proposal': {
      const p = owned(ws, a.id); if (!p) return fail('Proposal not found');
      return text({ ...brief(p, base), email: p.email, sector: p.sector, summary: p.summary, notes: p.notes, sections: p.sections, line_items: p.items, phases: p.phases, payments: p.payments, outcomes: p.outcomes, deliverables: p.deliverables, team: p.team, assumptions: p.assumptions, currency: p.currency, valid_until: p.validUntil, signedAt: p.signedAt });
    }
    default: return fail('Unknown tool');
  }
}

function rpc(ws, msg, base) {
  const { id, method, params } = msg || {};
  if (id === undefined || id === null) return null; // notification
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  if (method === 'initialize')
    return ok({ protocolVersion: params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'handshake', version: '1.0.0' },
      instructions: 'Handshake hosts client proposals. Write a complete commercial offer yourself: summary, sections (The situation, Approach, Next steps), phases with weeks, deliverables, line items, payments that sum to 100, team, and assumptions. Then call create_proposal. Give the user the edit_link and tell them to review before publishing. The client page charts the phases, fees, and payment schedule.' });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') return ok(callTool(ws, params?.name, params?.arguments, base));
  return err(-32601, 'Method not found');
}

// ---------- http plumbing ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const send = (res, code, body, headers = {}) => {
  const isObj = typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json' : 'text/plain', 'Access-Control-Allow-Origin': '*', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
};
const readBody = (req) => new Promise((resolve) => {
  let d = ''; req.on('data', (c) => { d += c; if (d.length > 300000) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } });
});
const baseUrl = (req) => process.env.BASE_URL || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;
const validWs = (k) => (db.workspaces[k] ? k : null);
const sessionWs = (s) => { for (const a of Object.values(db.accounts)) if (a.session === s) return a.key; return null; };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  if (req.method === 'OPTIONS')
    return send(res, 204, '', { 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': '*' });

  try {
    // MCP
    let m;
    if ((m = p.match(/^\/mcp\/([a-f0-9]+)$/))) {
      if (req.method !== 'POST') return send(res, 405, 'POST only');
      const ws = validWs(m[1]); if (!ws) return send(res, 404, { error: 'Unknown workspace key' });
      db.workspaces[ws].lastMcpAt = now(); save();
      const body = await readBody(req);
      const out = Array.isArray(body) ? body.map((x) => rpc(ws, x, baseUrl(req))).filter(Boolean) : rpc(ws, body, baseUrl(req));
      if (!out || (Array.isArray(out) && !out.length)) return send(res, 202, '');
      return send(res, 200, out);
    }

    // accounts
    if (p === '/api/signup' && req.method === 'POST') {
      const b = await readBody(req);
      const email = str(b.email, 160).toLowerCase();
      const password = String(b.password || '');
      const name = str(b.name || b.studio, 80) || 'My studio';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email.' });
      if (password.length < 6) return send(res, 400, { error: 'Password must be at least 6 characters.' });
      if (db.accounts[email]) return send(res, 409, { error: 'That email already has an account. Sign in instead.' });
      const wanted = str(b.key, 40);
      const claimed = wanted && db.workspaces[wanted] && !Object.values(db.accounts).some((a) => a.key === wanted);
      if (wanted && !claimed) return send(res, 400, { error: 'That workspace key is missing or already claimed.' });
      const key = claimed ? wanted : rid(12);
      const salt = rid(16);
      const session = rid(24);
      if (!claimed) { db.workspaces[key] = { name, createdAt: now() }; }
      else if (name && name !== 'My studio') db.workspaces[key].name = name;
      db.accounts[email] = { email, name, key, passSalt: salt, passHash: passHash(password, salt), session, createdAt: now() };
      save();
      return send(res, 200, { session });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const b = await readBody(req);
      const email = str(b.email, 160).toLowerCase();
      const account = db.accounts[email];
      if (!account || !checkPass(account, b.password)) return send(res, 401, { error: 'Email or password is wrong.' });
      account.session = rid(24); save();
      return send(res, 200, { session: account.session });
    }

    // create workspace
    if (p === '/api/workspaces' && req.method === 'POST') {
      const b = await readBody(req);
      const key = rid(12);
      db.workspaces[key] = { name: str(b.name, 80) || 'My studio', createdAt: now() };
      save();
      return send(res, 200, { key, mcp: `${baseUrl(req)}/mcp/${key}` });
    }

    // dashboard api
    if ((m = p.match(/^\/api\/ws\/([a-f0-9]+)(?:\/proposals(?:\/([a-f0-9]+))?)?$/))) {
      const ws = sessionWs(m[1]); if (!ws) return send(res, 404, { error: 'Unknown workspace' });
      const id = m[2];
      if (!id && p.endsWith('/proposals') && req.method === 'POST') { const x = newProposal(ws, await readBody(req)); x.source = 'manual'; return send(res, 200, x); }
      if (!id && req.method === 'GET')
        return send(res, 200, { workspace: { ...db.workspaces[ws], key: ws, mcp: `${baseUrl(req)}/mcp/${ws}` }, proposals: wsProposals(ws).map((x) => ({ ...x, total: total(x) })) });
      const prop = owned(ws, id); if (!prop) return send(res, 404, { error: 'Not found' });
      if (req.method === 'PUT') {
        const b = await readBody(req);
        Object.assign(prop, clean(b, prop));
        if (['draft', 'sent'].includes(b.status) && prop.status !== 'accepted') prop.status = b.status === 'sent' && prop.views ? 'viewed' : b.status;
        prop.updatedAt = now(); save(); return send(res, 200, { ...prop, total: total(prop) });
      }
      if (req.method === 'DELETE') { delete db.proposals[id]; save(); return send(res, 200, { ok: true }); }
    }

    // public proposal
    if ((m = p.match(/^\/api\/public\/([a-f0-9]+)(\/accept)?$/))) {
      const prop = db.proposals[m[1]];
      if (!prop || prop.status === 'draft') return send(res, 404, { error: 'This proposal is not available.' });
      if (m[2] && req.method === 'POST') {
        const name = str((await readBody(req)).name, 120);
        if (name.length < 2) return send(res, 400, { error: 'Please type your full name.' });
        if (prop.status !== 'accepted') { prop.status = 'accepted'; prop.signedBy = name; prop.signedAt = now(); save(); }
        return send(res, 200, { ok: true });
      }
      if (req.method === 'GET') {
        if (url.searchParams.get('v') !== '0') {
          prop.views++; prop.viewLog.push(now()); prop.viewLog = prop.viewLog.slice(-50);
          if (prop.status === 'sent') prop.status = 'viewed';
          save();
        }
        const { ws, viewLog, views, notes, source, ...pub } = prop;
        return send(res, 200, { ...pub, total: total(prop), studio: db.workspaces[ws]?.name });
      }
    }

    // pages & static
    let file = p === '/' ? 'index.html' : p === '/app' ? 'app.html' : /^\/p\/[a-f0-9]+$/.test(p) ? 'p.html' : p.slice(1);
    const full = path.normalize(path.join(PUB, file));
    if (!full.startsWith(PUB) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) return send(res, 404, 'Not found');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(full).pipe(res);
  } catch (e) { console.error(e); send(res, 500, { error: 'Server error' }); }
});

function resetDemo(key) {
  if (!db.workspaces[key]) return false;
  for (const [id, prop] of Object.entries(db.proposals)) if (prop.ws === key) delete db.proposals[id];
  applyDemo(key);
  persist();
  return true;
}

module.exports = { applyDemo, resetDemo, db, persist };

if (require.main === module) {
  const demoKey = process.argv[2] === '--demo' ? process.argv[3] : '';
  if (demoKey) {
    const keys = demoKey === 'all' ? Object.keys(db.workspaces) : [demoKey];
    keys.forEach((key) => {
      if (!resetDemo(key)) console.error('Unknown workspace', key);
      else console.log('Demo book written for', key);
    });
    process.exit(0);
  }
  server.listen(PORT, () => console.log(`Handshake running on :${PORT}`));
}
