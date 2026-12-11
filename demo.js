// Sample studio pipeline. Offsets are days from today (negative = past).
const assumptions = [
  'Work starts when the first payment has cleared. This page is an offer, not an invoice.',
  'The client supplies copy, photography, logins, and feedback within five business days of a request. Delays move the launch date.',
  'Two rounds of revisions are included in each phase. Extra rounds, rush timing, and third-party costs are quoted before they start.',
];

const team = [
  { name: 'Engagement lead', role: 'Scope, reviews, and the day-to-day relationship' },
  { name: 'Design', role: 'Direction, layout, and the visual system' },
  { name: 'Build', role: 'Production, QA, and handover' },
];

function job(meta, input) {
  return {
    source: 'claude',
    notes: '',
    views: [],
    ...meta,
    input: { currency: 'USD', assumptions, team, ...input },
  };
}

module.exports = [
  job({
    status: 'accepted', source: 'claude', created: -21, signed: -9, signedBy: 'Maya Chen',
    views: [-20, -19, -18, -17, -16, -15, -13, -12, -11, -10, -9], valid: -2,
    notes: 'Signed. Second office opens in March — keep the brand guide in the handover folder.',
  }, {
    title: 'Identity and website for the second office',
    client_name: 'Harbor & Co.',
    client_email: 'maya.chen@harborandco.example',
    sector: 'Law firm',
    summary: 'Harbor & Co. is opening a second office, and the current site still reads like a three-partner practice. This six-week engagement gives the firm a quieter identity and a website that can carry partner biographies, matters, and a private intake form.',
    outcomes: [
      { label: 'Engagement', detail: '6 weeks' },
      { label: 'Website', detail: '6 pages' },
      { label: 'Revisions', detail: '2 per phase' },
      { label: 'Kickoff', detail: 'On deposit' },
    ],
    phases: [
      { name: 'Discovery', weeks: 1.5, detail: 'Interviews with two partners, a review of the current site, and a one-page positioning note.' },
      { name: 'Identity', weeks: 1.5, detail: 'Wordmark, color, type, and a twelve-page brand guide the office manager can actually use.' },
      { name: 'Design', weeks: 1.5, detail: 'Desktop and mobile designs for all six pages, including the intake form.' },
      { name: 'Build & launch', weeks: 1.5, detail: 'Responsive build, redirects from the old site, analytics, and a one-hour handover.' },
    ],
    payments: [
      { label: 'To start', percent: 50 },
      { label: 'On launch', percent: 50 },
    ],
    deliverables: [
      'Positioning note and sitemap',
      'Wordmark, color, and type system',
      'Brand guide (PDF)',
      'Six-page responsive website',
      'Private client intake form',
      'Handover recording and editor logins',
    ],
    sections: [
      { heading: 'The situation', body: 'Harbor wins careful clients, but the website undersells that. Partner names are buried, the matters page is a single paragraph, and the intake link goes to a shared inbox. The second office is the right moment to fix the first impression.' },
      { heading: 'Approach', body: 'We will not restyle the old template. Discovery comes first, then a small identity system, then a site structured the way a prospective client actually looks: who the partners are, what the firm handles, and how to start a matter. The intake form writes to the existing inbox so the office does not have to learn a new tool.' },
      { heading: 'Next steps', body: 'Reply on this page to accept. We send a deposit request the same day, hold a 45-minute kickoff within a week, and share the positioning note at the end of discovery before any visual work begins.' },
    ],
    line_items: [
      { description: 'Positioning and brand identity', quantity: 1, unit_price: 6200 },
      { description: 'Six-page website design and build', quantity: 1, unit_price: 9800 },
      { description: 'Launch, redirects, and training', quantity: 8, unit_price: 300 },
    ],
  }),

  job({
    status: 'accepted', source: 'manual', created: -16, signed: -8, signedBy: 'Jonah Hale',
    views: [-15, -14, -12, -10], valid: -1,
    notes: 'Signed by Jonah. He asked for the slide library in Google Slides, not Keynote.',
  }, {
    title: 'Pitch system for residential proposals',
    client_name: 'Oak & Iron',
    client_email: 'jonah@oakandiron.example',
    sector: 'Architecture',
    summary: 'Oak & Iron writes a new proposal for almost every residence, and each one starts from a different deck. This engagement builds one narrative, one slide system, and a template the associates can duplicate without calling a designer.',
    outcomes: [
      { label: 'Engagement', detail: '4 weeks' },
      { label: 'Templates', detail: '18 slides' },
      { label: 'Formats', detail: 'Slides + PDF' },
      { label: 'Training', detail: '1 workshop' },
    ],
    phases: [
      { name: 'Audit', weeks: 1, detail: 'Read the last six proposals and sit in on one client presentation.' },
      { name: 'Narrative', weeks: 1, detail: 'A fixed story: site, brief, approach, fee, timeline. Associates stop inventing the order.' },
      { name: 'System', weeks: 1.5, detail: 'Eighteen masters in Google Slides, plus a PDF export style for formal submissions.' },
      { name: 'Workshop', weeks: 0.5, detail: 'Ninety minutes with the studio. We rebuild one live pitch together.' },
    ],
    payments: [
      { label: 'To start', percent: 50 },
      { label: 'At the workshop', percent: 50 },
    ],
    deliverables: [
      'Audit of the last six proposals',
      'Narrative outline the studio agrees on',
      '18-slide master library',
      'PDF export theme',
      'Live workshop with associates',
    ],
    team: [
      { name: 'Engagement lead', role: 'Interviews and the narrative' },
      { name: 'Designer', role: 'Slide system and PDF theme' },
      { name: 'Producer', role: 'Workshop and file hygiene' },
    ],
    sections: [
      { heading: 'The situation', body: 'Fees are clear in conversation and muddy on the page. Different associates introduce the studio differently, and the decks do not survive a printout. The work is strong. The proposal should be as considered as a drawing set.' },
      { heading: 'Approach', body: 'We keep Oak & Iron’s voice. The change is structure: every pitch uses the same five chapters, the same way of showing a fee, and the same closing slide. Associates duplicate a template; they do not restyle it.' },
      { heading: 'Next steps', body: 'Accept here. We book the audit interview with Jonah and one associate, and we need the last six PDFs before the end of week one.' },
    ],
    line_items: [
      { description: 'Narrative and proposal audit', quantity: 1, unit_price: 5400 },
      { description: 'Slide and PDF template library', quantity: 1, unit_price: 2250 },
    ],
  }),

  job({
    status: 'viewed', source: 'claude', created: -10, valid: 26,
    views: [-8, -7, -6, -5, -4, -3, -2, -1, 0],
    notes: 'Front desk has opened this four times this week. Waiting on Dr. Shah to confirm the ad budget.',
  }, {
    title: 'Four-week social launch',
    client_name: 'Bluebird Dental',
    client_email: 'hello@bluebird.example',
    sector: 'Dental clinic',
    summary: 'Bluebird is opening a second chair in January and has almost no presence beyond a Google listing. This is a four-week launch: a content system, a month of posts, and a small ad setup aimed at new patients within three miles.',
    outcomes: [
      { label: 'Engagement', detail: '4 weeks' },
      { label: 'Posts', detail: '16' },
      { label: 'Ads', detail: '1 campaign' },
      { label: 'Audience', detail: '3-mile radius' },
    ],
    phases: [
      { name: 'Offer', weeks: 0.5, detail: 'Agree the one thing new patients should book: a new-patient exam, not a generic “welcome”.' },
      { name: 'System', weeks: 0.5, detail: 'Pillars, caption voice, and a shot list the front desk can photograph between appointments.' },
      { name: 'Production', weeks: 2, detail: 'Sixteen posts scheduled across four weeks, plus stories frames the clinic can reuse.' },
      { name: 'Ads', weeks: 1, detail: 'One campaign, two audiences, and a weekly note on spend. Media budget is paid by the clinic.' },
    ],
    payments: [
      { label: 'To start', percent: 40 },
      { label: 'Week two', percent: 30 },
      { label: 'On the last post', percent: 30 },
    ],
    deliverables: [
      'Offer and audience note',
      'Content pillars and shot list',
      '16 scheduled posts',
      'Story templates for the front desk',
      'Ad campaign structure and a spend readout',
    ],
    sections: [
      { heading: 'The situation', body: 'The clinic is busy because of referrals. The second chair will not fill the same way. Patients searching nearby currently find a listing with seven photos and no answer to “what does a first visit cost?”.' },
      { heading: 'Approach', body: 'We will not post stock smiles. The front desk already has the real material: the room, the team, and the exam. We build a system they can keep using after the four weeks, and we point a small ad budget only at the new-patient exam.' },
      { heading: 'Next steps', body: 'Accept to hold the January start. Media spend is not in the fee below. We need a fifteen-minute call with Dr. Shah before the shot list, and access to the clinic’s Instagram.' },
    ],
    line_items: [
      { description: 'Offer, pillars, and shot list', quantity: 1, unit_price: 2800 },
      { description: 'Weekly production', quantity: 4, unit_price: 720 },
      { description: 'Ad account setup and readout', quantity: 1, unit_price: 800 },
    ],
  }),

  job({
    status: 'sent', source: 'sample', created: -1, valid: 14, views: [],
    notes: 'Just published. Send the link to Priya after the tasting on Thursday.',
  }, {
    title: 'Brand refresh and marketing site',
    client_name: 'Northwind Coffee Co.',
    client_email: 'hello@northwind.example',
    sector: 'Specialty coffee',
    summary: 'A six-week engagement to sharpen Northwind’s brand and replace the current one-page site with a five-page story: the roastery, the offer, wholesale, visits, and a way to write to the founders.',
    outcomes: [
      { label: 'Engagement', detail: '6 weeks' },
      { label: 'Website', detail: '5 pages' },
      { label: 'Revisions', detail: '2 per phase' },
      { label: 'Wholesale', detail: '1 inquiry form' },
    ],
    phases: [
      { name: 'Discovery', weeks: 2, detail: 'Brand audit, a morning at the roastery, and a short strategy the founders can mark up.' },
      { name: 'Identity', weeks: 1, detail: 'Updated mark, a tighter color story, type, packaging notes, and a pocket brand guide.' },
      { name: 'Site', weeks: 2, detail: 'Five responsive pages on a simple CMS the wholesale lead can edit.' },
      { name: 'Launch', weeks: 1, detail: 'QA, analytics, a redirect plan, and a handover call.' },
    ],
    payments: [
      { label: 'To start', percent: 50 },
      { label: 'On launch', percent: 50 },
    ],
    deliverables: [
      'Brand audit and one-page strategy',
      'Updated mark, color, and type',
      'Pocket brand guide',
      'Five-page marketing site',
      'Wholesale inquiry form',
      'Launch checklist and editor training',
    ],
    sections: [
      { heading: 'The situation', body: 'Northwind’s coffee is ahead of its brand. Wholesale buyers get a PDF, visitors get a square-cropped Instagram, and the website does not say where the coffee is roasted or how to order twenty kilos. The founders are about to supply three new cafes. The brand should be ready before the beans are.' },
      { heading: 'Approach', body: 'Two weeks in the roastery and the archive, then a small identity update rather than a rename. The site is five pages, written in the founders’ voice, with a wholesale form that lands in the inbox they already check. We are not building an online store in this engagement.' },
      { heading: 'Next steps', body: 'This offer is open for fourteen days. Accept on this page, or write back with a change and we will revise the draft. Kickoff can be the week after the deposit.' },
    ],
    line_items: [
      { description: 'Brand identity', quantity: 1, unit_price: 3200 },
      { description: 'Website design and build', quantity: 1, unit_price: 5400 },
      { description: 'Launch support', quantity: 10, unit_price: 120 },
    ],
  }),

  job({
    status: 'viewed', source: 'claude', created: -13, valid: 9,
    views: [-12, -10, -9, -7, -5],
    notes: 'Board packet is Friday. They have gone quiet since Sunday — send the one-page cutdown.',
  }, {
    title: 'Spring enrollment campaign',
    client_name: 'Meridian Schools',
    client_email: 'partnerships@meridian.example',
    sector: 'Independent school',
    summary: 'Meridian’s open morning is in March and last year’s campaign started too late. This proposal covers the research, the creative, and a landing page plus four emails, aimed at families within a thirty-minute drive.',
    outcomes: [
      { label: 'Engagement', detail: '5 weeks' },
      { label: 'Emails', detail: '4' },
      { label: 'Landing', detail: '1 page' },
      { label: 'Open morning', detail: 'March' },
    ],
    phases: [
      { name: 'Research', weeks: 1, detail: 'Read last year’s inquiries and interview the admissions lead. We need to know why families said no.' },
      { name: 'Creative', weeks: 2, detail: 'Campaign line, three ads, a photography shot list, and the open-morning invitation.' },
      { name: 'Landing & email', weeks: 1.5, detail: 'One page with a tour form, and four emails from inquiry to the morning itself.' },
      { name: 'Handover', weeks: 0.5, detail: 'Admissions can edit the page and the emails without us. We stay for the send of email one.' },
    ],
    payments: [
      { label: 'To start', percent: 40 },
      { label: 'Creative approved', percent: 30 },
      { label: 'On handover', percent: 30 },
    ],
    deliverables: [
      'Inquiry review and a short findings note',
      'Campaign line and three ad layouts',
      'Open-morning invitation',
      'Tour landing page',
      'Four-email sequence',
      'Editing guide for admissions',
    ],
    sections: [
      { heading: 'The situation', body: 'Families hear about Meridian from other families. That fills a class until it does not. Last spring the first email went out eighteen days before the open morning, and the landing page was a PDF taped into the site. Admissions does not have a campaign. They have a date.' },
      { heading: 'Approach', body: 'We start with the families who inquired and did not enroll. The creative has one job: get a tour booked. The page and the emails share that job. We are not redesigning the school’s whole website.' },
      { heading: 'Next steps', body: 'The board sees a one-page version of this offer on Friday. Accepting holds a start in the first week of January, which is the last comfortable date for a March morning.' },
    ],
    line_items: [
      { description: 'Admissions research and offer', quantity: 1, unit_price: 2400 },
      { description: 'Campaign creative', quantity: 1, unit_price: 6100 },
      { description: 'Landing page and four emails', quantity: 1, unit_price: 3750 },
    ],
  }),

  job({
    status: 'sent', source: 'manual', created: -8, valid: 7, views: [],
    notes: 'Not opened. They asked whether the film can be ninety seconds instead of three minutes. Follow up this week.',
  }, {
    title: 'Catalog story and short film',
    client_name: 'Sable Ceramics',
    client_email: 'studio@sableceramics.example',
    sector: 'Home goods',
    summary: 'Sable’s wholesale catalog is a photo dump, and buyers at the January show still ask what the clay actually is. This engagement is a short film, a sixteen-page catalog, and a line sheet the studio can reprint without us.',
    outcomes: [
      { label: 'Engagement', detail: '5 weeks' },
      { label: 'Film', detail: '90 seconds' },
      { label: 'Catalog', detail: '16 pages' },
      { label: 'Show', detail: 'January' },
    ],
    phases: [
      { name: 'Story', weeks: 1, detail: 'One day in the studio. We leave with a script and a shot list, not a moodboard.' },
      { name: 'Film', weeks: 2, detail: 'Shoot and cut a ninety-second film for the show screen and the website.' },
      { name: 'Catalog', weeks: 1.5, detail: 'Sixteen pages: process, collection, prices, lead times, and a line sheet.' },
      { name: 'Files', weeks: 0.5, detail: 'Print PDF, a web cut of the film, and a folder the studio can hand a buyer.' },
    ],
    payments: [
      { label: 'To start', percent: 50 },
      { label: 'On final files', percent: 50 },
    ],
    deliverables: [
      'Script and shot list',
      '90-second film with a 30-second cut',
      '16-page catalog',
      'One-page line sheet',
      'Print and web files',
    ],
    sections: [
      { heading: 'The situation', body: 'Buyers like the pots and cannot remember the maker. The catalog has no sequence, the prices live in a separate spreadsheet, and nothing explains the clay body or the lead time. January is the show that sets the year’s wholesale.' },
      { heading: 'Approach', body: 'The film does the remembering. The catalog does the ordering. We shoot in the studio on one day so the work stays specific, and we design the catalog so next season is a page swap, not a restart.' },
      { heading: 'Next steps', body: 'This offer expires in a week if we are going to book the shoot before the holidays. Accept here, or tell us to shorten the film and we will reissue the fee.' },
    ],
    line_items: [
      { description: 'Studio film, script through cut', quantity: 1, unit_price: 2600 },
      { description: 'Catalog and line sheet', quantity: 1, unit_price: 1550 },
    ],
  }),

  job({
    status: 'draft', source: 'claude', created: -2, valid: 30, views: [],
    notes: 'Hold. Do not send until Kite confirms the Q1 headcount. Fee assumes one market, not three.',
  }, {
    title: 'Q1 brand and campaign retainer',
    client_name: 'Kite Logistics',
    client_email: 'ops@kitelogistics.example',
    sector: 'Logistics',
    summary: 'Kite is pitching mid-market shippers who still think of them as a broker. A three-month retainer covers the narrative, a monthly campaign, and a readout the sales lead can take into meetings.',
    outcomes: [
      { label: 'Retainer', detail: '3 months' },
      { label: 'Campaigns', detail: '1 per month' },
      { label: 'Readout', detail: 'Monthly' },
      { label: 'Market', detail: 'One region' },
    ],
    phases: [
      { name: 'Month 1', weeks: 4, detail: 'Positioning against the three competitors sales actually loses to, plus the first campaign.' },
      { name: 'Month 2', weeks: 4, detail: 'Case story from an existing shipper, and a one-page leave-behind for the sales team.' },
      { name: 'Month 3', weeks: 4, detail: 'Third campaign, a cleanup of the sales deck, and a recommendation on whether to continue.' },
    ],
    payments: [
      { label: 'Month 1', percent: 34 },
      { label: 'Month 2', percent: 33 },
      { label: 'Month 3', percent: 33 },
    ],
    deliverables: [
      'Competitive positioning note',
      'Three monthly campaigns',
      'One customer case story',
      'Sales leave-behind',
      'Deck cleanup',
      'End-of-quarter recommendation',
    ],
    team: [
      { name: 'Strategist', role: 'Positioning and the monthly readout' },
      { name: 'Writer', role: 'Campaigns and the case story' },
      { name: 'Designer', role: 'Leave-behind and deck' },
    ],
    sections: [
      { heading: 'The situation', body: 'Kite’s operations are better than the story sales is allowed to tell. Decks open with a truck photo and a list of services. The shippers they want already have a broker. They need a reason to switch, repeated every month, not a new logo.' },
      { heading: 'Approach', body: 'One region, one audience, three campaigns. We sit in on two sales calls in month one so the language comes from deals they are actually losing. The retainer does not include media spend or a website rebuild.' },
      { heading: 'Next steps', body: 'This is a draft until Kite confirms headcount for Q1. When they do, publish it and send the link. Start date in the first week of January if the deposit lands in December.' },
    ],
    line_items: [
      { description: 'Monthly strategy and readout', quantity: 3, unit_price: 4000 },
      { description: 'Campaign production', quantity: 3, unit_price: 2800 },
      { description: 'Sales materials', quantity: 3, unit_price: 1200 },
    ],
  }),

  job({
    status: 'draft', source: 'manual', created: 0, valid: 21, views: [],
    notes: 'You started this one this morning. Fee is a placeholder until the email series is confirmed.',
  }, {
    title: 'Launch page and welcome emails',
    client_name: 'Vela Fitness',
    client_email: 'hello@velafitness.example',
    sector: 'Fitness',
    summary: 'Vela is opening bookings for a new studio in February. They need a launch page that explains the membership, and three emails from waitlist to first class. The brand already exists. This is the offer, clearly told.',
    outcomes: [
      { label: 'Engagement', detail: '3 weeks' },
      { label: 'Page', detail: '1' },
      { label: 'Emails', detail: '3' },
      { label: 'Opens', detail: 'February' },
    ],
    phases: [
      { name: 'Offer', weeks: 1, detail: 'Membership, price, and the first-class promise written in plain language.' },
      { name: 'Page', weeks: 1, detail: 'A single responsive page with a waitlist form tied to their current email tool.' },
      { name: 'Emails', weeks: 1, detail: 'Three notes: you are on the list, bookings are open, your first class is booked.' },
    ],
    payments: [
      { label: 'To start', percent: 50 },
      { label: 'On launch', percent: 50 },
    ],
    deliverables: [
      'Membership offer, in their voice',
      'Launch page',
      'Waitlist form',
      'Three welcome emails',
      'A short editing guide',
    ],
    sections: [
      { heading: 'The situation', body: 'The studio looks right in photographs and confusing in a sentence. There are four membership names, the price is in an image, and the email list has nowhere to go. February bookings open in six weeks.' },
      { heading: 'Approach', body: 'We use the brand they have. The page answers five questions: who it is for, what a week looks like, what it costs, how the first class works, and how to join the list. The emails finish that job. We are not redesigning the logo.' },
      { heading: 'Next steps', body: 'Still a draft. Confirm whether they want three emails or five, then publish. A start next Monday still clears a February open.' },
    ],
    line_items: [
      { description: 'Launch page', quantity: 1, unit_price: 3200 },
      { description: 'Welcome email series', quantity: 1, unit_price: 1800 },
      { description: 'Art direction', quantity: 6, unit_price: 150 },
    ],
  }),

  job({
    status: 'viewed', source: 'claude', created: -6, valid: 28,
    views: [-5, -4, -3, -2, -2, -1, 0],
    notes: 'Retail lead opened it again this morning. They are comparing us with an in-house version.',
  }, {
    title: 'Weekend pop-up identity',
    client_name: 'Fieldnote Outdoor',
    client_email: 'retail@fieldnote.example',
    sector: 'Outdoor retail',
    summary: 'Fieldnote is taking a corner of a city market for two weekends in February. They need the pop-up to look like the brand, not a borrowed tent: a small identity, spatial graphics, and two on-site days.',
    outcomes: [
      { label: 'Engagement', detail: '4 weeks' },
      { label: 'Weekends', detail: '2' },
      { label: 'On site', detail: '2 days' },
      { label: 'Stall', detail: '3 meters' },
    ],
    phases: [
      { name: 'Concept', weeks: 1, detail: 'What the stall is for: jackets, repair, or both. One idea, sketched to scale.' },
      { name: 'Identity', weeks: 1, detail: 'A pop-up mark that sits next to the parent logo without fighting it, plus a color for the canvas.' },
      { name: 'Graphics', weeks: 1.5, detail: 'Hang tags, a back wall, a repair menu, and a staff card. Print-ready files.' },
      { name: 'On site', weeks: 0.5, detail: 'Two days across the two weekends to install, adjust, and photograph what actually shipped.' },
    ],
    payments: [
      { label: 'To start', percent: 40 },
      { label: 'Files to print', percent: 40 },
      { label: 'After weekend two', percent: 20 },
    ],
    deliverables: [
      'Scaled concept for a 3-meter stall',
      'Pop-up mark and color',
      'Back wall and hang tags',
      'Repair menu and staff card',
      'Print-ready files',
      'Two on-site days and a photo record',
    ],
    sections: [
      { heading: 'The situation', body: 'The market gave Fieldnote a corner and a date. The retail team has product and no system for a stall: no menu for the repair service, no wall, and a logo that disappears on canvas. Two weekends is enough to learn if a city stall is worth doing again. It is not enough to invent the brand twice.' },
      { heading: 'Approach', body: 'We design for the stall they were given, not a fantasy shop. The parent brand stays. The pop-up gets a mark, a wall, and a repair menu a customer can read while someone else is zipping a jacket. We are on site so the files meet the actual poles and the actual light.' },
      { heading: 'Next steps', body: 'Printer lead time is the constraint, not design. Accepting this week means files can be with their printer before the holiday shutdown. The market date does not move.' },
    ],
    line_items: [
      { description: 'Concept and pop-up identity', quantity: 1, unit_price: 3100 },
      { description: 'Spatial graphics and print files', quantity: 1, unit_price: 4200 },
      { description: 'On-site days', quantity: 2, unit_price: 730 },
    ],
  }),
];
