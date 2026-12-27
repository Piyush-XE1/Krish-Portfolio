import type { APIRoute } from 'astro';
import { company, contact, instagram, person } from '../data/krish';

export const GET: APIRoute = () =>
  new Response(
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Yadav;Krish;;;',
      `FN:${person.name}`,
      `ORG:${company.name}`,
      'TITLE:Founder and trip host',
      `TEL;TYPE=CELL,VOICE:+${contact.phone}`,
      `EMAIL;TYPE=INTERNET:${contact.email}`,
      `ADR;TYPE=WORK:;;;${person.city};${person.region};;${person.country}`,
      `URL:${company.url}`,
      `X-SOCIALPROFILE;TYPE=instagram:${instagram.url}`,
      'END:VCARD',
      '',
    ].join('\r\n'),
    { headers: { 'Content-Type': 'text/vcard' } },
  );
