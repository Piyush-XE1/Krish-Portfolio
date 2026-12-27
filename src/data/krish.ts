/**
 * Everything the site says about Krish lives here.
 *
 * Every fact is taken from the public pages of thewanderingnomads.in
 * (December 2026). Edit this file to update the site, the media kit and the
 * contact card together.
 */

export const person = {
  name: 'Krish Yadav',
  fullName: 'Krishnakant Yadav',
  role: 'Travel creator and founder of The Wandering Nomads',
  city: 'Jaipur',
  region: 'Rajasthan',
  country: 'India',
  lead: 'Travel creator and trip host from Jaipur. He hitchhikes, camps and takes the long roads, films what he finds, and brings small groups along.',
};

export const company = {
  name: 'The Wandering Nomads',
  url: 'https://thewanderingnomads.in',
  upcoming: 'https://thewanderingnomads.in/upcoming-trips',
  international: 'https://thewanderingnomads.in/international-trips',
};

export const contact = {
  /** Digits only, with country code. Used for WhatsApp and calls. */
  phone: '919621217333',
  phoneLabel: '+91 96212 17333',
  email: 'thewanderingnomads.in@gmail.com',
};

export const social = [
  { name: 'Instagram', handle: '@wanderwithkrishh', url: 'https://www.instagram.com/wanderwithkrishh/' },
  { name: 'The Wandering Nomads on Instagram', handle: '@thewanderingnomads.in', url: 'https://www.instagram.com/thewanderingnomads.in/' },
  { name: 'YouTube', handle: '@thewanderingnomads', url: 'https://www.youtube.com/@thewanderingnomads' },
];

export const instagram = social[0];

export const story = {
  heading: 'He left cybersecurity for the road',
  paragraphs: [
    'Krish had a career in cybersecurity. He stepped away from it to build a life around exploration and storytelling, and has spent the past five years travelling India well beyond the usual tourist trails.',
    'He films it for @wanderwithkrishh, from Jaipur’s hidden sunset points to the Pushkar fair. People kept asking to come along, so he founded The Wandering Nomads. He has now led more than 50 group trips, and he still hosts them himself.',
  ],
};

/** Shown on the row of milestones, and in the media kit. */
export const numbers = [
  { value: '24', label: 'Indian states' },
  { value: '200+', label: 'cities and towns' },
  { value: '50+', label: 'group trips led' },
  { value: '30+', label: 'solo trips' },
];

export const followers = '11K';

export const states = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Meghalaya', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];

export type Arrow = 'up' | 'up-right' | 'right';

export const trips: {
  name: string;
  season: string;
  note: string;
  url: string;
  stops: { name: string; hindi: string; arrow: Arrow }[];
}[] = [
  {
    name: 'Manali, Chandratal and Kasol',
    season: 'June to September',
    note: 'Mountains, camping and the Moon Lake.',
    url: 'https://thewanderingnomads.in/trip/chandratal-himalyan-alpine-lake',
    stops: [
      { name: 'Manali', hindi: 'मनाली', arrow: 'up' },
      { name: 'Chandratal', hindi: 'चंद्रताल', arrow: 'up-right' },
      { name: 'Kasol', hindi: 'कसोल', arrow: 'right' },
    ],
  },
  {
    name: 'Manali, Sissu and Kasol',
    season: 'All year',
    note: 'Waterfalls, scenic roads and cafés.',
    url: 'https://thewanderingnomads.in/trip/manali-sissu-kasol',
    stops: [
      { name: 'Manali', hindi: 'मनाली', arrow: 'up' },
      { name: 'Sissu', hindi: 'सिस्सू', arrow: 'up-right' },
      { name: 'Kasol', hindi: 'कसोल', arrow: 'right' },
    ],
  },
];

export const quotes = [
  {
    text: 'What Krish has done is genuinely very good. He has made this Chandratal trip very successful. I am so thankful to Krish. There is no regret.',
    name: 'Anushka Dere',
    detail: 'Pune, on the Chandratal trip in 2025',
  },
  {
    text: 'I met Krish through friends of friends, and I’m so grateful for the time with him: through him I got to know an India I would probably never have experienced otherwise.',
    name: 'Isabel',
    detail: 'Travelled solo to Agra in 2026. Translated from German',
  },
];

export const bios = {
  short:
    'Krish Yadav is a travel content creator from Jaipur and the founder of The Wandering Nomads. He has travelled 24 Indian states and led more than 50 group trips.',
  long: 'Krish Yadav is a travel content creator and the founder of The Wandering Nomads. He stepped away from a career in cybersecurity to build a life around exploration, storytelling and the road, and has spent the past five years travelling India far beyond the usual tourist trails. He has visited 24 states and more than 200 cities and towns, often hitchhiking and camping along the way. Through The Wandering Nomads he has led more than 50 group trips, with one aim: journeys that feel less like organised tours and more like stories people get to live. He is based in Jaipur and shares his travels at @wanderwithkrishh.',
};

export const reasons = [
  { id: 'trip', label: 'Join a trip', message: 'I’d like to join a trip.' },
  { id: 'work', label: 'Work together', message: 'I’d like to talk about working together.' },
  { id: 'hello', label: 'Something else', message: '' },
];

export const whatsapp = (text: string) =>
  `https://wa.me/${contact.phone}?text=${encodeURIComponent(text)}`;
