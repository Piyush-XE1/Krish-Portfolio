import type { APIRoute } from 'astro';
import { contact, instagram, person } from '../data/krish';

export const GET: APIRoute = () =>
  new Response(
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Yadav;Krish;;;',
      `FN:${person.name}`,
      `TITLE:${person.role}`,
      `TEL;TYPE=CELL,VOICE:+${contact.phone}`,
      `ADR;TYPE=WORK:;;;${person.city};${person.region};;${person.country}`,
      `URL:${instagram.url}`,
      'END:VCARD',
      '',
    ].join('\r\n'),
    { headers: { 'Content-Type': 'text/vcard' } },
  );
