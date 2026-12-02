// GET /api/ics?d=2026-12-02,2026-12-04&t=7:00
// One VEVENT per date. Served as text/calendar so iPhone Safari opens it in Apple Calendar.
const pad = (n) => String(n).padStart(2, '0');

module.exports = (req, res) => {
  const dates = String(req.query.d || '').split(',').filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0, 30);
  const t = /^(6:30|7:00)$/.test(req.query.t) ? req.query.t : '7:00';
  if (!dates.length) return res.status(400).send('No dates');
  const [h, m] = t.split(':').map(Number);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const local = (d, hh, mm) => `${d.replace(/-/g, '')}T${pad(hh)}${pad(mm)}00`;

  const events = dates.map((d) => [
    'BEGIN:VEVENT',
    `UID:${d}-${t.replace(':', '')}@hey-lizzie`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=America/Los_Angeles:${local(d, h + 12, m)}`,
    `DTEND;TZID=America/Los_Angeles:${local(d, h + 14, m)}`,
    'SUMMARY:Drinks at Dora',
    'LOCATION:Dora Ristorante\\, 9165 Theatre District Dr\\, La Jolla\\, CA 92037',
    'DESCRIPTION:Drinks at Dora\\, then a walk down by Scripps Pier.',
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Drinks at Dora', 'END:VALARM',
    'END:VEVENT',
  ].join('\r\n'));

  const tz = [
    'BEGIN:VTIMEZONE', 'TZID:America/Los_Angeles',
    'BEGIN:STANDARD', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'TZOFFSETFROM:-0700', 'TZOFFSETTO:-0800', 'END:STANDARD',
    'BEGIN:DAYLIGHT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'TZOFFSETFROM:-0800', 'TZOFFSETTO:-0700', 'END:DAYLIGHT',
    'END:VTIMEZONE',
  ].join('\r\n');

  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hey-lizzie//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', tz, ...events, 'END:VCALENDAR'].join('\r\n');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="dora.ics"`);
  res.status(200).send(ics);
};
