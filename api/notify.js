// The one real "hands" action in this prototype: when the agent auto-resolves something,
// or a human approves/rejects a novel-pattern item, this fires a genuine external call to
// a real Slack channel via an Incoming Webhook. If no webhook is configured, it no-ops
// cleanly, same graceful-degradation pattern as the classification engine.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })

  const { title, action, actor, outcome } = req.body || {}
  if (!title || !action) return res.status(400).json({ error: 'title and action required' })

  const url = process.env.SLACK_WEBHOOK_URL
  if (!url) {
    return res.status(200).json({ sent: false, reason: 'No SLACK_WEBHOOK_URL configured' })
  }

  const emoji = actor === 'agent' ? '🤖' : '👤'
  const text = `${emoji} *${outcome || 'Action'}* — ${title}\n${action}${actor && actor !== 'agent' ? `\n_by ${actor}_` : ''}`

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!r.ok) return res.status(502).json({ sent: false, reason: `Slack responded ${r.status}` })
    return res.status(200).json({ sent: true })
  } catch (err) {
    return res.status(502).json({ sent: false, reason: 'Slack call errored' })
  }
}
