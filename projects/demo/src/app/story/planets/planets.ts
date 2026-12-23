export interface Planet {
  name: string;
  /** Distance from the sun in astronomical units. */
  x: number;
  /** Diameter in thousands of kilometers. */
  y: number;
  color: string;
}

export const planets: Planet[] = [
  { name: 'Mercury', x: 0.4, y: 4.9, color: '#b8a99a' },
  { name: 'Venus', x: 0.7, y: 12.1, color: '#e8c07d' },
  { name: 'Earth', x: 1, y: 12.8, color: '#4f9de8' },
  { name: 'Mars', x: 1.5, y: 6.8, color: '#e2603a' },
  { name: 'Jupiter', x: 5.2, y: 143, color: '#d8a47f' },
  { name: 'Saturn', x: 9.6, y: 116.5, color: '#ecd59f' },
  { name: 'Uranus', x: 19.2, y: 50.7, color: '#9be3e6' },
  { name: 'Neptune', x: 30, y: 49.2, color: '#4b70dd' },
];
