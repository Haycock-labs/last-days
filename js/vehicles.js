// Every kind of vehicle: its size, weight, engine and what it holds. Pure data.
// L, W: half its length and width. ax: middle to the back axle. base: between the axles. m: kilograms. p: watts. top: metres a second.
export const KINDS = {
  hatch: { n: 'hatchback', L: 2.05, W: .87, ax: 1.24, base: 2.52, m: 1050, p: 46000, top: 19, br: 1, lock: 35, seats: 4, boot: 150 },
  saloon: { n: 'saloon', L: 2.3, W: .89, ax: 1.38, base: 2.8, m: 1400, p: 72000, top: 23, br: 1, lock: 32, seats: 4, boot: 180 },
  estate: { n: 'estate car', L: 2.28, W: .89, ax: 1.36, base: 2.76, m: 1520, p: 64000, top: 20.5, br: .95, lock: 31, seats: 4, boot: 240 },
  sports: { n: 'sports car', L: 2.16, W: .92, ax: 1.3, base: 2.62, m: 1180, p: 165000, top: 32, br: 1.15, lock: 31, seats: 1, boot: 100, rough: .75, note: 1.12, hard: 3 },
  suv: { n: '4x4', L: 2.32, W: .95, ax: 1.36, base: 2.78, m: 2050, p: 98000, top: 21, br: .92, lock: 31, seats: 4, boot: 260, rough: 1.4, note: .9, hard: 2 },
  pickup: { n: 'pickup truck', L: 2.56, W: .94, ax: 1.6, base: 3.22, m: 1950, p: 88000, top: 20, br: .9, lock: 33, seats: 2, boot: 350, rough: 1.35, note: .88 },
  van: { n: 'van', L: 2.5, W: .97, ax: 1.55, base: 3.17, m: 1900, p: 70000, top: 18.5, br: .88, lock: 34, seats: 2, boot: 450, note: .86 },
  camper: { n: 'campervan', L: 2.5, W: .97, ax: 1.55, base: 3.17, m: 2250, p: 62000, top: 16.5, br: .85, lock: 34, seats: 4, boot: 400, note: .84 },
  police: { n: 'police car', L: 2.28, W: .89, ax: 1.36, base: 2.76, m: 1600, p: 120000, top: 28, br: 1.1, lock: 32, seats: 4, boot: 180, siren: 1, hard: 3 },
  ambul: { n: 'ambulance', L: 2.5, W: .97, ax: 1.55, base: 3.17, m: 2700, p: 96000, top: 20, br: .88, lock: 34, seats: 4, boot: 320, siren: 1, note: .84, hard: 2 },
  truck: { n: 'army truck', L: 3.42, W: 1.2, ax: 1.8, base: 4.1, m: 6800, p: 150000, top: 16, br: .75, lock: 33, seats: 9, boot: 800, rough: 1.5, note: .66, hard: 2 },
  tractor: { n: 'tractor', L: 1.75, W: .98, ax: .95, base: 2.25, m: 3200, p: 70000, top: 9.5, br: .8, lock: 45, seats: 0, boot: 60, rough: 2, note: .6 },
  bus: { n: 'bus', L: 5, W: 1.2, ax: 2.9, base: 5.8, m: 11000, p: 160000, top: 14, br: .7, lock: 30, seats: 20, boot: 500 }
};
export const kind = c => KINDS[c?.kind] || KINDS.hatch;
/* what stands on driveways, by house */
export const DRIVES = ['hatch', 'suv', 'estate', 'saloon', 'pickup', 'hatch', 'sports', 'saloon', 'estate', 'camper', 'hatch', 'van', 'suv', 'saloon'];
export const PASSING = ['hatch', 'saloon', 'estate', 'hatch', 'suv', 'van', 'pickup', 'saloon', 'sports'];
/* vehicles that belong to places rather than people: kind, colour, x, y, heading, petrol, where its key hangs, locked */
export const FLEET = [
  ['hatch', 2, 83.4, 77.6, 90, .5, 'depot', 0], ['police', 2, 95.5, 78, 45, .8, 'police', 1], ['van', 5, 113.6, 91.8, 0, .55, 'depot', 1], ['van', 7, 114.6, 162.9, 0, .4, 'farm', 1],
  ['ambul', 2, 287, 63.4, 0, .7, 'hospital', 1], ['ambul', 2, 300, 68.4, 0, .45, 'hospital', 1], ['van', 7, 246.6, 75.4, 0, .5, 'diy', 1], ['van', 2, 247.4, 9.6, 90, .3, 'services', 1],
  ['truck', 4, 294, 143.6, 45, .6, 'army', 1], ['truck', 4, 279, 145.4, 0, .35, 'army', 0]
];
/* and the ones left out in the open fields */
export const FIELD = [['tractor', 0, 388.6, 80.2, 0, .6, '', 0], ['tractor', 1, 380, 48, 180, .35, '', 0], ['pickup', 6, 401.4, 62, 100, .3, '', 1], ['camper', 5, 371.6, 128.6, 20, .5, '', 1], ['suv', 3, 436, 33.8, 8, .12, '', 0], ['hatch', 0, 350, 31, 172, .05, '', 0], ['estate', 2, 446, 155, 20, .2, '', 1], ['sports', 0, 467, 30.7, 186, .4, '', 1]];
