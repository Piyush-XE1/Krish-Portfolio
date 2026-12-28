/**
 * The 24 patches of a photographer's colour chart, in chart order,
 * each standing for a kind of shoot.
 */
const chart: [colour: string, name: string][] = [
  ['#735244', 'Portraits'],
  ['#c29682', 'Baby and maternity'],
  ['#627a9d', 'Hotels and stays'],
  ['#576c43', 'Mehndi'],
  ['#8580b1', 'Engagement'],
  ['#67bdaa', 'Pre-wedding'],

  ['#d67e2c', 'Festival'],
  ['#505ba6', 'Concert'],
  ['#c15a63', 'Anniversary'],
  ['#5e3c6c', 'Reception'],
  ['#9dbc40', 'Sports'],
  ['#e0a32e', 'Haldi'],

  ['#383d96', 'Corporate event'],
  ['#469449', 'College fest'],
  ['#af363c', 'Wedding'],
  ['#e7c71f', 'Birthday'],
  ['#bb5695', 'Sangeet'],
  ['#0885a1', 'Product launch'],

  ['#f3f3f2', 'Something else'],
  ['#c8c8c8', 'Fashion'],
  ['#a0a0a0', 'Food'],
  ['#7a7a79', 'Property'],
  ['#555555', 'Car delivery'],
  ['#343434', 'Private party'],
];

function light(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const shoots = chart.map(([colour, name]) => {
  const l = light(colour);
  // Whichever of black or white reads better on the patch.
  return { colour, name, ink: 1.05 / (l + 0.05) > (l + 0.05) / 0.05 ? '#ffffff' : '#000000' };
});
