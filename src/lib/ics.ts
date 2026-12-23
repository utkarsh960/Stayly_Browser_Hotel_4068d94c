import type { Booking } from '@/types';

const stamp = (iso: string) => iso.replace(/-/g, '');

// Builds an all-day calendar event for a stay (check-out day is exclusive in iCalendar).
export function bookingToICS(b: Booking): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Stayly//Prototype//EN',
    'BEGIN:VEVENT',
    `UID:${b.reference}@stayly.example`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${stamp(b.checkIn)}`,
    `DTEND;VALUE=DATE:${stamp(b.checkOut)}`,
    `SUMMARY:Stay at ${b.hotelName}`,
    `LOCATION:${b.hotelName}\\, ${b.city}\\, ${b.country}`,
    `DESCRIPTION:Booking ${b.reference} - ${b.roomName} - ${b.guests} guests`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

export function downloadICS(b: Booking) {
  const blob = new Blob([bookingToICS(b)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${b.reference}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
