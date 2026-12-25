export function generateStudyIcs(startTime = '20:00', startDateISO?: string): string {
  const [hourStr, minStr] = startTime.split(':');
  const hour = Number(hourStr) || 20;
  const min = Number(minStr) || 0;

  const baseDate = startDateISO ? new Date(startDateISO + 'T00:00:00') : new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  const formatLocalDT = (d: Date, h: number, m: number) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;

  const endHour = Math.floor((hour * 60 + min + 90) / 60) % 24;
  const endMin = (hour * 60 + min + 90) % 60;

  // Mon-Sat (70% Core) & Sunday (30% Review) recurring events for 40 weeks (10 months)
  const dtStart = formatLocalDT(baseDate, hour, min);
  const dtEnd = formatLocalDT(baseDate, endHour, endMin);

  const sundayDate = new Date(baseDate);
  const diffToSun = (7 - sundayDate.getDay()) % 7;
  sundayDate.setDate(sundayDate.getDate() + diffToSun);
  const sunStart = formatLocalDT(sundayDate, hour, min);
  const sunEnd = formatLocalDT(sundayDate, endHour, endMin);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IELTS Mastery 6.5//Logic Lab//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:ielts-core-70-${Date.now()}@ieltsmastery.local`,
    `DTSTAMP:${formatLocalDT(new Date(), 0, 0)}Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA;COUNT=240',
    'SUMMARY:IELTS study time',
    'DESCRIPTION:Open the app and do the tasks on Today.',
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Time for IELTS!',
    'END:VALARM',
    'END:VEVENT',
    'BEGIN:VEVENT',
    `UID:ielts-review-30-${Date.now()}@ieltsmastery.local`,
    `DTSTAMP:${formatLocalDT(new Date(), 0, 0)}Z`,
    `DTSTART:${sunStart}`,
    `DTEND:${sunEnd}`,
    'RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=40',
    'SUMMARY:IELTS: weekly review',
    'DESCRIPTION:Review a few words and your mistakes. A light day.',
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Weekly review time!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(content: string, filename = 'lich-hoc-ielts-10-thang.ics') {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
