export interface City {
  name: string;
  latitude: number;
}

/** From north to south. */
export const cities: City[] = [
  { name: 'Tromsø', latitude: 69.6 },
  { name: 'Oslo', latitude: 59.9 },
  { name: 'London', latitude: 51.5 },
  { name: 'New York', latitude: 40.7 },
  { name: 'Cairo', latitude: 30 },
  { name: 'Mumbai', latitude: 19.1 },
  { name: 'Singapore', latitude: 1.4 },
];

export const oslo = cities[1];

/** How far the center of the sun is below the horizon when its edge comes up, in degrees. */
export const SUNRISE = -0.833;

const DAY = 24 * 60 * 60 * 1000;
const NEW_YEAR = Date.UTC(2026, 0, 1);
const RADIAN = Math.PI / 180;

/** Every day of 2026. */
export const days = Array.from({ length: 365 }, (_, i) => new Date(NEW_YEAR + i * DAY));

/** How many hours of a day the sun is higher than an angle to the horizon. */
export function hoursAbove(angle: number, day: Date, latitude: number): number {
  // The new year is 10 days after the shortest day.
  const season = (2 * Math.PI * ((day.valueOf() - NEW_YEAR) / DAY + 11)) / 365;
  const tilt = -23.44 * Math.cos(season) * RADIAN;
  const north = latitude * RADIAN;
  const turn =
    (Math.sin(angle * RADIAN) - Math.sin(north) * Math.sin(tilt)) /
    (Math.cos(north) * Math.cos(tilt));
  // Beyond 1 and -1, the sun stays below or above the angle for the whole day.
  return (Math.acos(Math.min(Math.max(turn, -1), 1)) / Math.PI) * 24;
}

/** When the sun is higher than an angle, for every day. It is the highest at 12:00. */
export function light(angle: number, { latitude }: City) {
  return days.map((day) => {
    const hours = hoursAbove(angle, day, latitude);
    return { x: day, y0: 12 - hours / 2, y1: 12 + hours / 2 };
  });
}

/** Hours of daylight in Oslo, as data for an area chart. */
export const daylight = days.map((day) => ({
  x: day,
  values: new Map([['Daylight', hoursAbove(SUNRISE, day, oslo.latitude)]]),
}));

/** From sunrise to sunset in Oslo. */
export const osloLight = light(SUNRISE, oslo);

export const longest = new Date(Date.UTC(2026, 5, 21));
export const shortest = new Date(Date.UTC(2026, 11, 21));
