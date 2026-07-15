# Sentinel Ops

Working prototype of an agentic supply chain operations control tower, designed and built by
Saurabh Ralhan.

## What it does

Six views, all running on the same underlying agent logic:

- **Inbound Operations** — the flagship. A full PO / goods-receipt / vendor-invoice three-way
  match. Clean matches clear, short receipts auto-adjust within tolerance, price variances and
  new-vendor risk hold real payment value and route to a human with the agent's reasoning and
  the actual source documents attached.
- **Command** — a live agent classifies incoming exceptions in real time, a cross-functional
  escalation matrix spans cold-chain, freshness, rider hygiene, packaging, and wastage, a
  Pending Approvals queue ranks by exposure, and a Decision Velocity feed shows every action
  as it happens.
- **Quality Watch** — freshness, wastage, packaging, rider hygiene, NPS, plus the same agent
  activity and reasoning pattern applied to quality-owned exceptions.
- **Customer Promise** — perfect-order ring, on-time-in-full, GMV at risk.
- **Network & Pipeline** — dark store node health (fill rate, coverage, active orders, status)
  and the full first/middle/last-mile pipeline with QC gates and cold-chain telemetry.
- **Ask Sentinel** — a role-aware conversational copilot grounded in live operational state.
  An operator asks what needs attention, a leader asks what's the pattern, same data, answers
  calibrated to the role.

## The agent layer

Describe an incoming exception (or use a preset) in the Command tab's Live Agent box and it's
classified in real time —

- **Known pattern** (covered by pre-approved policy) → auto-executes, logged to the audit trail,
  and fires a real Slack notification if one is configured
- **Novel pattern** (one-way doors, first occurrences, above-threshold impact, or a known
  pattern repeating past its auto-resolve cap) → queued in Pending Approvals with the agent's
  reasoning; only a manager or above can approve or reject, an operator can escalate

Every decision — agent or human — lands in the Decision Log (header button) with trigger,
classification, action, actor, and outcome.

## Two-engine design

1. **LLM brain** (`/api/classify.js`, `/api/ask.js`) — Vercel serverless functions calling the
   Anthropic API. Policy lives in the system prompt; the model returns strict JSON, validated
   before being trusted. API key stays server-side.
2. **Deterministic rules engine** (`src/agent.js`) — the same policy expressed as code. If the
   model is unconfigured, unreachable, or returns invalid output, the product degrades to rules
   instead of failing. Unrecognized patterns always escalate, the agent never guesses.

## The one real external action

`/api/notify.js` posts a genuine message to a Slack Incoming Webhook when the agent auto-executes
or a human approves/rejects. This is deliberately the only thing in the prototype that reaches a
real system, everything else is reasoning and logging. If no webhook is configured, it no-ops
cleanly and the app tells you so.

## Run locally

    npm install
    npm run dev

Without API keys, classification and notification both fall back to safe no-ops (rules engine,
no Slack call). To use the real integrations locally, run with `vercel dev` and set both keys in
`.env`.

## Deploy to Vercel

1. Push this folder to a GitHub repo (drag the `src` and `api` folders as units, not their
   contents, or nested folder structure gets lost)
2. vercel.com → Add New → Project → import the repo → Deploy (Vite auto-detected)
3. Project → Settings → Environment Variables → add:
   - `ANTHROPIC_API_KEY` — enables the LLM classification and copilot
   - `SLACK_WEBHOOK_URL` — enables the real Slack notification on approve/reject/auto-execute
     (create one at api.slack.com/apps → Incoming Webhooks)
4. Redeploy after adding either variable, env vars don't apply to existing deployments

Dashboard metrics and sample data are simulated; the classification and notification calls are
real once the keys above are set.
