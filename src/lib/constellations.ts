export interface StarCoordinate {
  id: string;
  position: [number, number, number]; // x, y, z
  connections: string[]; // IDs of stars this star connects to
}

export interface ConstellationTemplate {
  id: string;
  name: string;
  description: string;
  stars: StarCoordinate[];
}

export const CONSTELLATION_TEMPLATES: ConstellationTemplate[] = [
  {
    id: 'trinity',
    name: 'The Trinity',
    description: 'For 3 core memories',
    stars: [
      { id: 's1', position: [0, 2, 0], connections: ['s2', 's3'] },
      { id: 's2', position: [-2, -1, 0], connections: ['s3'] },
      { id: 's3', position: [2, -1, 0], connections: [] },
    ],
  },
  {
    id: 'kite',
    name: 'The Diamond',
    description: 'For 4 precious moments',
    stars: [
      { id: 's1', position: [0, 3, 0], connections: ['s2', 's4'] },
      { id: 's2', position: [-2, 0, 0], connections: ['s3'] },
      { id: 's3', position: [0, -3, 0], connections: ['s4'] },
      { id: 's4', position: [2, 0, 0], connections: [] },
    ],
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia',
    description: 'The Queen (5 memories)',
    stars: [
      { id: 's1', position: [-4, 2, 0], connections: ['s2'] },
      { id: 's2', position: [-2, -1, 0], connections: ['s3'] },
      { id: 's3', position: [0, 1, 0], connections: ['s4'] },
      { id: 's4', position: [2, -1, 0], connections: ['s5'] },
      { id: 's5', position: [4, 0, 0], connections: [] },
    ],
  },
  {
    id: 'big_dipper',
    name: 'The Big Dipper',
    description: 'A journey of 7 steps',
    stars: [
      { id: 's1', position: [-5, 3, 0], connections: ['s2'] },
      { id: 's2', position: [-3, 3.5, 0], connections: ['s3'] },
      { id: 's3', position: [-1, 3, 0], connections: ['s4'] },
      { id: 's4', position: [0, 2, 0], connections: ['s5'] },
      { id: 's5', position: [0, -1, 0], connections: ['s6'] },
      { id: 's6', position: [2, -2, 0], connections: ['s7'] },
      { id: 's7', position: [4, -2, 0], connections: [] },
    ],
  },
];
