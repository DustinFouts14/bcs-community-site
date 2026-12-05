// Sample data for Event Space (Figma 1.1, 1.1.3, 1.2.1). No backend.

export const SEARCH = {
  eventType: 'Wedding',
  date: 'Sat, Nov 21, 2026',
  shortDate: 'Sat, Nov 21',
  guests: 120,
  time: '4:00 PM to 11:00 PM',
};

export const CLEANING_FEE = 75;

export const rooms = [
  {
    id: 'main-hall',
    name: 'Main Hall',
    capacity: 200,
    location: 'Main building, first floor',
    features: ['Stage', 'AV system', 'Kitchen access'],
    price: 450,
    tone: 'teal',
    access: 'Step free entrance',
    about:
      'Our largest room, with hardwood floors, a raised stage and a full catering kitchen next door. Popular for wedding receptions, quinceañeras, community forums and memorial gatherings.',
    amenities: [
      'Raised stage',
      'Sound system and two mics',
      'Projector and screen',
      'Catering kitchen access',
      '20 round tables, 200 chairs',
      'Dance floor',
      'Accessible restrooms',
      'Free parking for 80 cars',
    ],
    gallery: ['Stage', 'Kitchen'],
  },
  {
    id: 'garden-pavilion',
    name: 'Garden Pavilion',
    capacity: 150,
    location: 'Back lawn, covered patio',
    features: ['String lights', 'Patio heaters', 'Restrooms nearby'],
    price: 350,
    tone: 'gold',
    access: 'Paved, level path',
    about:
      'A covered patio on the back lawn with string lights and patio heaters, so it works from spring into late fall. A favorite for outdoor receptions and summer parties.',
    amenities: [
      'Covered patio',
      'String lights',
      'Patio heaters',
      'Outdoor power outlets',
      '15 round tables, 150 chairs',
      'Restrooms nearby',
      'Accessible path from parking',
      'Free parking for 80 cars',
    ],
    gallery: ['Patio', 'Lawn'],
  },
  {
    id: 'fellowship-hall',
    name: 'Fellowship Hall',
    capacity: 140,
    location: 'Main building, lower level',
    features: ['Kitchen access', 'Round tables', 'Projector'],
    price: 300,
    tone: 'coral',
    access: 'Elevator access',
    about:
      'A bright lower level hall with its own kitchen and plenty of round tables. Good for meetings, potlucks, memorial receptions and family parties.',
    amenities: [
      'Kitchen access',
      'Projector and screen',
      '14 round tables, 140 chairs',
      'Sound system and one mic',
      'Elevator access',
      'Accessible restrooms',
      'Coat rack and storage',
      'Free parking for 80 cars',
    ],
    gallery: ['Tables', 'Kitchen'],
  },
];

export const POLICIES = [
  'Free cancellation up to 14 days before your event.',
  'Within 14 days, 50% of the room fee is refunded.',
  'Setup and cleanup fit within your booked hours.',
  'Alcohol service requires a licensed bartender.',
];

export const getRoom = (id) => rooms.find((r) => r.id === id);
