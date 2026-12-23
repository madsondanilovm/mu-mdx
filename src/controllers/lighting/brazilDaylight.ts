const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
let lastMinute = -1;
let gain = 1;

/** Local visual daylight, with gradual transitions around dawn and dusk. */
export function brazilDaylight(now = Date.now()): number {
  const minute = Math.floor(now / 60_000);
  if (minute === lastMinute) return gain;
  lastMinute = minute;
  const parts = clock.formatToParts(new Date(now));
  const hour = Number(parts.find(p => p.type === 'hour')?.value ?? 12);
  const min = Number(parts.find(p => p.type === 'minute')?.value ?? 0);
  const time = hour + min / 60;
  const daylight = Math.min(1, Math.max(0, Math.min((time - 5) / 2, (19 - time) / 2)));
  const smooth = daylight * daylight * (3 - 2 * daylight);
  gain = 0.88 + 0.18 * smooth;
  return gain;
}
