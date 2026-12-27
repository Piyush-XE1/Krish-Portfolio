/**
 * Places on Krish's road, for the distance board.
 * Distance and direction from Jaipur are worked out from the coordinates,
 * so to add a place you only need its name, position and a line about it.
 */

const JAIPUR = { lat: 26.9124, lon: 75.7873 };
const EARTH_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

function fromJaipur(lat: number, lon: number) {
  const a = rad(JAIPUR.lat);
  const b = rad(lat);
  const dLat = b - a;
  const dLon = rad(lon - JAIPUR.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(dLon / 2) ** 2;
  const km = 2 * EARTH_KM * Math.asin(Math.sqrt(h));
  const y = Math.sin(dLon) * Math.cos(b);
  const x = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dLon);
  const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return { km, bearing };
}

type LabelSide = 'left' | 'right' | 'top' | 'bottom';

const raw: { id: string; name: string; hindi: string; lat: number; lon: number; note: string; label: LabelSide }[] = [
  { id: 'khatu', name: 'Khatu Shyamji', hindi: 'खाटू श्यामजी', lat: 27.3645, lon: 75.4027, note: 'A temple town in Rajasthan, close to home.', label: 'right' },
  { id: 'pushkar', name: 'Pushkar', hindi: 'पुष्कर', lat: 26.4897, lon: 74.5511, note: 'Home of the camel fair, which Krish films and photographs.', label: 'bottom' },
  { id: 'salasar', name: 'Salasar Balaji', hindi: 'सालासर बालाजी', lat: 27.7233, lon: 74.7197, note: 'A temple town a little further out than Khatu.', label: 'top' },
  { id: 'agra', name: 'Agra', hindi: 'आगरा', lat: 27.1767, lon: 78.0081, note: 'The Taj, and the Sheroes Hangout café his traveller Isabel recommends.', label: 'right' },
  { id: 'kasol', name: 'Kasol', hindi: 'कसोल', lat: 32.01, lon: 77.315, note: 'On both of his Himachal group routes, with Manali.', label: 'bottom' },
  { id: 'manali', name: 'Manali', hindi: 'मनाली', lat: 32.2432, lon: 77.1892, note: 'On both of his Himachal group routes, with Kasol.', label: 'left' },
  { id: 'spiti', name: 'Spiti Valley', hindi: 'स्पीति घाटी', lat: 32.2276, lon: 78.071, note: 'Cold desert, monasteries and hanging roads.', label: 'right' },
  { id: 'chandratal', name: 'Chandratal', hindi: 'चंद्रताल', lat: 32.4756, lon: 77.615, note: 'The Moon Lake. His groups go between June and September.', label: 'top' },
  { id: 'varanasi', name: 'Varanasi', hindi: 'वाराणसी', lat: 25.3176, lon: 82.9739, note: 'The far end of the road east, on the Ganges.', label: 'top' },
  { id: 'kashmir', name: 'Kashmir', hindi: 'कश्मीर', lat: 34.0837, lon: 74.7973, note: 'Houseboats and homestays. Measured to Srinagar.', label: 'right' },
];

export const home = { id: 'jaipur', name: 'Jaipur', hindi: 'जयपुर' };

export const places = raw
  .map((place) => {
    const { km, bearing } = fromJaipur(place.lat, place.lon);
    return {
      ...place,
      km: Math.round(km),
      bearing: Math.round(bearing),
      direction: COMPASS[Math.round(bearing / 45) % 8],
      /** Position in kilometres: x to the east of Jaipur, y to the south. */
      x: Math.round(km * Math.sin(rad(bearing))),
      y: Math.round(-km * Math.cos(rad(bearing))),
    };
  })
  .sort((a, b) => a.km - b.km);

export type Place = (typeof places)[number];
