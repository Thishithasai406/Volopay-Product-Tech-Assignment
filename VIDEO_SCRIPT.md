# 5-minute pitch script — fill the [brackets]

**Total: 5:00 max. Rehearse once with a timer. Record the screen with Loom/OBS, face in the corner.**

---

## 1. Who you are — 0:00–0:45
"Hi, I'm Thishithasai, and I'm the founder of Handshake. [One line: your degree/year and where you study.] I'm a [frontend / full-stack] developer, and I've built [2 of your real projects, e.g. an emergency-response platform and a smart-road governance dashboard] where the hard part was making complex information feel simple and trustworthy. Handshake comes from the same instinct: [one sentence on why proposals, ideally a personal story: a freelancer you know, or your own experience losing a client in an email thread]."

## 2. Your best work — 0:45–1:15
"The thing I'm proudest of is [project]. [One concrete number or proof: users, hackathon placing, paper under review, latency, pages built.] Show it on screen for five seconds."
> Use only numbers that are true. If you have no number, show the live link or a screenshot instead.

## 3. Why this wins — 1:15–2:15
- **Who:** freelancers, agencies and consultants who send 5–30 proposals a month.
- **Problem:** proposals live in Docs/PDFs. No one knows if the client opened it, edits get lost in email, signatures are a separate tool.
- **Why not just Claude?** Claude can write the proposal, but a chat can't **stay live at a link, track who opened it, let the client sign, or remember status next week**. Handshake is the part Claude can't be.
- **Why it's different:** zero AI cost to us. The customer's own Claude plan does the writing. We sell the live, trackable, signable page.

## 4. Demo — 2:15–4:15  (practise this; keep the dashboard open on a second tab)
1. (0:15) Show the landing page. Click **Launch live demo**. Point at the MCP link in *Connect Claude*.
2. (0:20) In Claude, with the connector already added, type: *"Draft a proposal for Bluebird Dental: a 4-week social media launch, three deliverables, USD, terms net 14."*
3. (0:25) Claude calls `create_proposal`. Switch to the dashboard: the card **appears on its own** with the cyan flash and toast.
4. (0:30) Open it. **Edit** a price and a sentence live. Click **Save & publish**.
5. (0:20) Open the client link in a new tab. Scroll, type a name, **Accept & sign** (confetti).
6. (0:10) Back in the dashboard: status is *Accepted*, with views and signer. Then ask Claude *"Which proposals are still unsigned?"* and let `list_proposals` answer.

## 5. The money — 4:15–5:00
- **Cost per customer:** about $0.00 for AI (customer's Claude plan). Hosting is roughly $5–10/month for the whole app; at 100 customers that's a few cents each. [Check your actual host price before saying a number.]
- **Pricing:** $19/month per seat (Pro: unlimited proposals, branding, e-sign audit trail). Free tier: 3 live proposals.
- **First 100 customers:** post the demo video in freelancer communities (r/freelance, Indie Hackers, design/dev Discords), publish a free "proposal template" Claude prompt that ends with *"send it with Handshake"*, and list the connector in MCP directories.
- **Year 1:** 100–300 paying seats, add email alerts and Stripe deposits. **Year 3:** the default way agencies send and close work, with payments (take 0.5–1% of deposits) and CRM integrations.
