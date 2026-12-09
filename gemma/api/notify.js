// POST {dates:[YYYY-MM-DD], time, ride, beard, flower, note, declined}
// Forwards a readable summary to ntfy. Topic lives only in the NTFY_TOPIC env var.
const fmt = (k) => new Date(k + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const clean = (s, n = 500) => String(s ?? '').replace(/[\r\n]+/g, ' ').slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return res.status(500).json({ error: 'NTFY_TOPIC not set' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const dates = (Array.isArray(b.dates) ? b.dates : []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0, 30).sort();

  let title, body, tags;
  if (b.declined) {
    title = 'Gemma passed this time';
    body = b.note ? `Note: ${clean(b.note)}` : 'No note.';
    tags = 'cat';
  } else {
    title = `Gemma said yes (${dates.length} date${dates.length === 1 ? '' : 's'})`;
    body = [
      `Dates: ${dates.map(fmt).join(', ') || 'none'}`,
      `Time: ${clean(b.time, 10)} PM`,
      `Ride: ${clean(b.ride, 30)}`,
      `Beard: ${clean(b.beard, 20)}`,
      b.flower ? `Flower: ${clean(b.flower, 60)}` : null,
      b.note ? `Note: ${clean(b.note)}` : null,
    ].filter(Boolean).join('\n');
    tags = 'tada';
  }

  const r = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
    method: 'POST',
    headers: { Title: title, Tags: tags, Priority: 'high' },
    body,
  });
  if (!r.ok) return res.status(502).json({ error: 'ntfy failed' });
  res.status(200).json({ ok: true });
};
