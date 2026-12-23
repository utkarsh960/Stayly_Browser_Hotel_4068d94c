import type { Amenity, Destination, Hotel, Poi, Review, Room, TripType, Vibe } from '@/types';
import { hashOf } from '@/lib/pricing';

export const photo = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const IMG = {
  lodgePool: '1566073771259-6a8506099945',
  palmDusk: '1551882547-ff40c63fe5fa',
  jungle: '1520250497591-112f2f40a3f4',
  nightPool: '1542314831-068cd1dbfeeb',
  whitePool: '1564501049412-61c2a3083791',
  loungers: '1582719508461-905c673771fd',
  roomLounge: '1578683010236-d716f9a3f461',
  roomRed: '1590490360182-c33d57733427',
  roomWhite: '1618773928121-c32242e63f39',
  overwater: '1584132967334-10e028bd69f7',
  suiteLiving: '1560448204-e02f11c3d0e2',
  exterior: '1455587734955-081b22074882',
  roomDark: '1496417263034-38ec4f0b665a',
  beach: '1507525428034-b723cf961d3e',
  paris: '1502602898657-3e91760cbb34',
  kyoto: '1493976040374-85c8e12f0c0e',
  venice: '1523906834658-6e24ef2386f9',
  bali: '1537996194471-e657df975ab4',
  maldives: '1514282401047-d79a71a590e8',
  venCanal: '1534351590666-13e3e96b5017',
};

export const HERO_IMAGE = IMG.lodgePool;
export const CTA_IMAGE = IMG.palmDusk;

export const VIBES: { id: Vibe; label: string; blurb: string }[] = [
  { id: 'beach', label: 'Beach', blurb: 'Sand, surf and sunsets' },
  { id: 'city', label: 'City', blurb: 'Streets worth getting lost in' },
  { id: 'wellness', label: 'Wellness', blurb: 'Spas, yoga and slow mornings' },
  { id: 'romantic', label: 'Romantic', blurb: 'Candlelight for two' },
  { id: 'culture', label: 'Culture', blurb: 'Museums, temples, history' },
  { id: 'family', label: 'Family', blurb: 'Room for everyone' },
  { id: 'nature', label: 'Nature', blurb: 'Jungle, lakes and rice fields' },
];

export const destinations: Destination[] = [
  {
    id: 'bali', name: 'Bali', country: 'Indonesia', image: IMG.bali, blurb: 'Rice terraces, temples and surf',
    pois: [
      { name: 'Tegallalang Rice Terraces', km: 6, kind: 'nature' },
      { name: 'Sacred Monkey Forest', km: 3, kind: 'sight' },
      { name: 'Warung Babi Guling', km: 2, kind: 'food' },
      { name: 'Ngurah Rai Airport', km: 38, kind: 'transit' },
    ],
  },
  {
    id: 'paris', name: 'Paris', country: 'France', image: IMG.paris, blurb: 'Boulevards and Belle Epoque',
    pois: [
      { name: 'Louvre Museum', km: 1.2, kind: 'sight' },
      { name: 'Eiffel Tower', km: 3.1, kind: 'sight' },
      { name: 'Cafe de Flore', km: 1.5, kind: 'food' },
      { name: 'Gare du Nord', km: 4.8, kind: 'transit' },
    ],
  },
  {
    id: 'venice', name: 'Venice', country: 'Italy', image: IMG.venice, blurb: 'Palazzi on the water',
    pois: [
      { name: 'Rialto Bridge', km: 1.1, kind: 'sight' },
      { name: "St Mark's Square", km: 1.9, kind: 'sight' },
      { name: 'Osteria alla Madonna', km: 0.8, kind: 'food' },
      { name: 'Santa Lucia Station', km: 1.4, kind: 'transit' },
    ],
  },
  {
    id: 'kyoto', name: 'Kyoto', country: 'Japan', image: IMG.kyoto, blurb: 'Lantern lanes and tea houses',
    pois: [
      { name: 'Kiyomizu-dera Temple', km: 1, kind: 'sight' },
      { name: 'Nishiki Market', km: 1.6, kind: 'food' },
      { name: 'Gion Corner', km: 0.4, kind: 'sight' },
      { name: 'Kyoto Station', km: 3.2, kind: 'transit' },
    ],
  },
  {
    id: 'maldives', name: 'Maldives', country: 'Maldives', image: IMG.maldives, blurb: 'Lagoons and overwater villas',
    pois: [
      { name: 'House reef snorkelling', km: 0.1, kind: 'nature' },
      { name: 'Sandbank beach', km: 0.6, kind: 'nature' },
      { name: 'Sunset deck bar', km: 0.2, kind: 'food' },
      { name: 'Velana Airport (seaplane)', km: 45, kind: 'transit' },
    ],
  },
];

function makeRooms(
  id: string,
  base: number,
  names: [string, string, string],
  imgs: [string, string, string],
  beds: [string, string, string] = ['1 king bed', '1 king bed + daybed', '2 king beds']
): Room[] {
  const mult = [1, 1.38, 1.95];
  const size = [28, 38, 62];
  const sleeps = [2, 3, 4];
  const perks = [
    ['Free Wi-Fi', 'Rain shower', 'Air conditioning'],
    ['Breakfast included', 'Lounge area', 'Free Wi-Fi', 'Minibar water'],
    ['Breakfast included', 'Private terrace', 'Lounge access', 'Late check-out'],
  ];
  return names.map((name, i) => ({
    id: `${id}-r${i + 1}`,
    name,
    beds: beds[i],
    size: size[i],
    sleeps: sleeps[i],
    price: Math.round((base * mult[i]) / 5) * 5,
    perks: perks[i],
    image: imgs[i],
  }));
}

const REVIEW_POOL: Omit<Review, 'id' | 'date'>[] = [
  { author: 'Amelia R.', country: 'United Kingdom', rating: 10, trip: 'Couple', title: 'Worth every penny', text: 'We arrived early and the team had our room ready. The view, the linen, the quiet - we did not want to leave {city}.' },
  { author: 'Kenji T.', country: 'Japan', rating: 9, trip: 'Solo', title: 'Thoughtful, unhurried service', text: 'Staff remembered our names by day two and tipped us off to a tiny local place for dinner that became our favourite meal of the trip.' },
  { author: 'Sofia M.', country: 'Spain', rating: 9, trip: 'Friends', title: 'Beautifully designed', text: 'Every corner feels considered. Photos do not do the light in the rooms justice, especially around sunset.' },
  { author: 'Daniel P.', country: 'United States', rating: 8, trip: 'Family', title: 'Great location, compact bathroom', text: 'Walkable to everything we wanted to see. The bathroom was on the small side but spotless, and breakfast more than made up for it.' },
  { author: 'Priya N.', country: 'India', rating: 10, trip: 'Couple', title: 'Our best anniversary yet', text: 'They left a handwritten note and a bottle of local wine in the room. We cannot recommend {hotel} enough.' },
  { author: 'Lucas B.', country: 'Brazil', rating: 9, trip: 'Family', title: 'Calm, clean and comfortable', text: 'The beds were incredible, the air conditioning silent, and the walk to the water took five minutes.' },
  { author: 'Hannah K.', country: 'Germany', rating: 8, trip: 'Solo', title: 'Lovely stay overall', text: 'Rooms were spotless and the breakfast spread was generous. Check-in took a while at peak hour, otherwise flawless.' },
  { author: 'Marco D.', country: 'Italy', rating: 9, trip: 'Friends', title: 'Would book again', text: 'Good value for what you get in {city}. Quiet at night, a helpful concierge and a gorgeous spot to read in the afternoon.' },
];

const REVIEW_DATES = ['2026-10-02', '2026-09-18', '2026-09-04', '2026-08-21', '2026-08-02', '2026-07-15'];

function makeReviews(hotelId: string, name: string, city: string, offset: number): Review[] {
  return REVIEW_DATES.map((date, i) => {
    const r = REVIEW_POOL[(offset + i) % REVIEW_POOL.length];
    return {
      ...r,
      id: `${hotelId}-rv${i + 1}`,
      date,
      text: r.text.replace('{city}', city).replace('{hotel}', name),
    };
  });
}

function makePois(destinationName: string, hotelId: string): Poi[] {
  const d = destinations.find((x) => x.name === destinationName);
  if (!d) return [];
  return d.pois.map((p) => ({
    ...p,
    km: Math.round((p.km + (hashOf(hotelId + p.name) % 4) * (p.km > 10 ? 1.5 : 0.2)) * 10) / 10,
  }));
}

interface Seed {
  id: string;
  name: string;
  destination: string;
  city: string;
  country: string;
  tagline: string;
  description: string;
  highlights: string[];
  stars: number;
  rating: number;
  reviewCount: number;
  base: number;
  lat: number;
  lng: number;
  photos: string[];
  amenities: Amenity[];
  vibes: Vibe[];
  roomNames: [string, string, string];
  roomImgs: [string, string, string];
  badge?: string;
}

const seeds: Seed[] = [
  {
    id: 'sala-ubud-retreat', name: 'Sala Ubud Retreat', destination: 'Bali', city: 'Ubud', country: 'Indonesia',
    tagline: 'Private pool villas above the rice terraces',
    description: 'Thirty-two thatched villas step down a jungle ridge above the Ayung river, each with a plunge pool and an open-air bathroom. Mornings start with a floating breakfast, evenings with gamelan music in the courtyard.',
    highlights: ['Private plunge pool in every villa', 'Floating breakfast delivered to your door', 'Sunrise yoga above the Ayung valley'],
    stars: 5, rating: 9.4, reviewCount: 312, base: 245, lat: -8.5069, lng: 115.2625,
    photos: [IMG.jungle, IMG.lodgePool, IMG.bali, IMG.roomRed, IMG.roomLounge],
    amenities: ['pool', 'spa', 'breakfast', 'wifi', 'restaurant', 'ac', 'airport'],
    vibes: ['nature', 'wellness', 'romantic'],
    roomNames: ['Garden Terrace Room', 'Private Pool Villa', 'Royal Jungle Suite'],
    roomImgs: [IMG.roomRed, IMG.roomLounge, IMG.suiteLiving],
    badge: 'Guest favourite',
  },
  {
    id: 'seminyak-sands', name: 'Seminyak Sands Hotel', destination: 'Bali', city: 'Seminyak', country: 'Indonesia',
    tagline: 'Barefoot beach days, sunset cocktails',
    description: 'A bright, white-washed hotel steps from Seminyak beach with a 40-metre lagoon pool and a rooftop bar that fills up for sunset. Rooms are airy, with rattan, linen and balconies that catch the breeze.',
    highlights: ['40-metre lagoon pool', 'Rooftop bar built for sunsets', 'Two minutes on foot to the beach'],
    stars: 4, rating: 8.8, reviewCount: 540, base: 148, lat: -8.6913, lng: 115.1682,
    photos: [IMG.whitePool, IMG.loungers, IMG.exterior, IMG.roomWhite, IMG.beach],
    amenities: ['pool', 'beach', 'bar', 'wifi', 'gym', 'ac', 'breakfast'],
    vibes: ['beach', 'family', 'city'],
    roomNames: ['Superior Room', 'Lagoon Access Room', 'Sunset Family Suite'],
    roomImgs: [IMG.roomWhite, IMG.roomLounge, IMG.suiteLiving],
  },
  {
    id: 'canggu-rice-lodge', name: 'Canggu Rice Lodge', destination: 'Bali', city: 'Canggu', country: 'Indonesia',
    tagline: 'Surf-town calm between the paddies',
    description: 'A relaxed lodge of timber rooms around a spring-fed pool, five minutes by scooter from Echo Beach. Fresh tropical breakfast is included and the front desk will happily arrange surf lessons.',
    highlights: ['Spring-fed pool among the paddies', 'Surf lessons arranged at the desk', 'Scooter hire on site'],
    stars: 3, rating: 8.6, reviewCount: 221, base: 92, lat: -8.6478, lng: 115.1385,
    photos: [IMG.lodgePool, IMG.jungle, IMG.roomDark, IMG.roomLounge, IMG.bali],
    amenities: ['pool', 'breakfast', 'wifi', 'parking', 'ac', 'pets'],
    vibes: ['nature', 'beach'],
    roomNames: ['Lodge Room', 'Paddy View Room', 'Family Loft'],
    roomImgs: [IMG.roomDark, IMG.roomLounge, IMG.roomRed],
  },
  {
    id: 'maison-lumiere', name: 'Maison Lumiere', destination: 'Paris', city: 'Paris', country: 'France',
    tagline: 'Belle Epoque grandeur by the Tuileries',
    description: 'A restored Haussmann townhouse a short stroll from the Louvre, with high ceilings, original parquet and a candlelit cellar bar. Suites look straight over the rooftops towards the Eiffel Tower.',
    highlights: ['Suites with Eiffel Tower views', 'Candlelit cellar bar', 'Steps from the Louvre'],
    stars: 5, rating: 9.5, reviewCount: 410, base: 520, lat: 48.864, lng: 2.332,
    photos: [IMG.paris, IMG.suiteLiving, IMG.roomWhite, IMG.roomDark, IMG.roomRed],
    amenities: ['spa', 'restaurant', 'bar', 'wifi', 'gym', 'ac', 'airport', 'breakfast'],
    vibes: ['city', 'romantic', 'culture'],
    roomNames: ['Classic Room', 'Deluxe Courtyard Room', 'Eiffel View Suite'],
    roomImgs: [IMG.roomWhite, IMG.roomDark, IMG.suiteLiving],
    badge: 'Top rated',
  },
  {
    id: 'hotel-rive-gauche', name: 'Hotel Rive Gauche', destination: 'Paris', city: 'Saint-Germain, Paris', country: 'France',
    tagline: 'Boutique charm on the Left Bank',
    description: 'Thirty-six rooms in a literary corner of the Left Bank, each papered in a different pattern. Croissants arrive warm from the bakery downstairs and the Seine is a ten-minute walk away.',
    highlights: ['Warm croissants every morning', 'Literary Saint-Germain streets', 'Ten minutes to the Seine'],
    stars: 4, rating: 8.9, reviewCount: 678, base: 235, lat: 48.8534, lng: 2.333,
    photos: [IMG.suiteLiving, IMG.roomRed, IMG.paris, IMG.roomWhite, IMG.roomDark],
    amenities: ['breakfast', 'wifi', 'bar', 'ac'],
    vibes: ['culture', 'city', 'romantic'],
    roomNames: ['Petite Room', 'Superior Room', 'Library Suite'],
    roomImgs: [IMG.roomRed, IMG.roomWhite, IMG.suiteLiving],
  },
  {
    id: 'le-petit-marais', name: 'Le Petit Marais', destination: 'Paris', city: 'Le Marais, Paris', country: 'France',
    tagline: 'Smart, small and in the middle of it all',
    description: 'Compact, well-designed rooms in the heart of the Marais, perfect for walking to galleries, falafel and late-night wine bars. Soundproofed windows keep the nights peaceful.',
    highlights: ['Soundproofed city rooms', 'Galleries on your doorstep', 'Late-night wine bars nearby'],
    stars: 3, rating: 8.4, reviewCount: 297, base: 158, lat: 48.8575, lng: 2.3622,
    photos: [IMG.roomLounge, IMG.paris, IMG.roomDark, IMG.suiteLiving, IMG.roomWhite],
    amenities: ['wifi', 'ac', 'breakfast', 'gym'],
    vibes: ['city', 'culture'],
    roomNames: ['Cosy Double', 'City View Double', 'Marais Loft'],
    roomImgs: [IMG.roomDark, IMG.roomLounge, IMG.suiteLiving],
  },
  {
    id: 'palazzo-canaletto', name: 'Palazzo Canaletto', destination: 'Venice', city: 'Grand Canal, Venice', country: 'Italy',
    tagline: 'A sixteenth-century palace on the water',
    description: 'Frescoed ceilings, Murano chandeliers and a private water-taxi landing. Breakfast is served on a terrace that floats over the canal while gondolas glide past.',
    highlights: ['Private water-taxi landing', 'Frescoed ceilings and Murano glass', 'Breakfast over the Grand Canal'],
    stars: 5, rating: 9.3, reviewCount: 265, base: 410, lat: 45.4371, lng: 12.3326,
    photos: [IMG.venice, IMG.venCanal, IMG.roomRed, IMG.suiteLiving, IMG.roomWhite],
    amenities: ['restaurant', 'bar', 'spa', 'wifi', 'breakfast', 'ac', 'airport'],
    vibes: ['romantic', 'culture'],
    roomNames: ['Canal Room', 'Piano Nobile Room', 'Doge Suite'],
    roomImgs: [IMG.roomRed, IMG.roomWhite, IMG.suiteLiving],
    badge: 'Rare find',
  },
  {
    id: 'casa-dei-sogni', name: 'Casa dei Sogni', destination: 'Venice', city: 'Cannaregio, Venice', country: 'Italy',
    tagline: 'A quiet courtyard away from the crowds',
    description: 'A family-run house with a leafy courtyard, tiled floors and a host who draws you a personal walking map on arrival. Rooms are simple, bright and spotless.',
    highlights: ['Leafy private courtyard', 'Hand-drawn walking map from your host', 'Quiet Cannaregio streets'],
    stars: 3, rating: 8.7, reviewCount: 188, base: 175, lat: 45.445, lng: 12.33,
    photos: [IMG.venCanal, IMG.roomWhite, IMG.roomDark, IMG.venice, IMG.roomLounge],
    amenities: ['wifi', 'breakfast', 'ac', 'pets'],
    vibes: ['culture', 'family'],
    roomNames: ['Courtyard Double', 'Garden Room', 'Casa Family Suite'],
    roomImgs: [IMG.roomWhite, IMG.roomDark, IMG.roomLounge],
  },
  {
    id: 'higashiyama-ryokan', name: 'Higashiyama Ryokan Kyo', destination: 'Kyoto', city: 'Higashiyama, Kyoto', country: 'Japan',
    tagline: 'Tatami, tea and temple bells',
    description: 'A traditional ryokan in a lantern-lit lane of Higashiyama, with futon beds, cedar baths and multi-course kaiseki dinners. Guests are invited to a morning tea ceremony in the garden.',
    highlights: ['Cedar soaking baths', 'Seasonal kaiseki dinners', 'Morning tea ceremony in the garden'],
    stars: 5, rating: 9.6, reviewCount: 154, base: 380, lat: 35.0037, lng: 135.7788,
    photos: [IMG.kyoto, IMG.roomRed, IMG.roomDark, IMG.roomLounge, IMG.suiteLiving],
    amenities: ['spa', 'restaurant', 'breakfast', 'wifi', 'ac'],
    vibes: ['culture', 'wellness', 'romantic'],
    roomNames: ['Tatami Room', 'Garden View Room', 'Cedar Bath Suite'],
    roomImgs: [IMG.roomRed, IMG.roomDark, IMG.suiteLiving],
    badge: 'Guest favourite',
  },
  {
    id: 'gion-machiya', name: 'Gion Machiya Stay', destination: 'Kyoto', city: 'Gion, Kyoto', country: 'Japan',
    tagline: 'Your own Kyoto townhouse',
    description: 'A restored wooden machiya on a quiet Gion street, mixing exposed beams with deep soaking tubs and sleek bedding. Bicycles are free to borrow for exploring the old quarter.',
    highlights: ['Restored 19th-century machiya', 'Deep soaking tubs', 'Free bicycles for the old quarter'],
    stars: 4, rating: 9.0, reviewCount: 233, base: 205, lat: 35.0036, lng: 135.7757,
    photos: [IMG.roomDark, IMG.kyoto, IMG.roomWhite, IMG.roomLounge, IMG.suiteLiving],
    amenities: ['wifi', 'breakfast', 'ac', 'pets'],
    vibes: ['culture', 'family'],
    roomNames: ['Machiya Room', 'Machiya Loft', 'Whole Townhouse'],
    roomImgs: [IMG.roomDark, IMG.roomWhite, IMG.suiteLiving],
  },
  {
    id: 'atoll-horizon', name: 'Atoll Horizon Resort', destination: 'Maldives', city: 'North Male Atoll', country: 'Maldives',
    tagline: 'Overwater villas on a private lagoon',
    description: 'A seaplane flight from Male brings you to a lagoon so clear you can watch rays from your deck. Villas have glass floors, direct ocean steps and a butler on call.',
    highlights: ['Glass-floor overwater villas', 'Seaplane transfer from Male', 'Personal butler on call'],
    stars: 5, rating: 9.5, reviewCount: 389, base: 780, lat: 3.2028, lng: 73.2207,
    photos: [IMG.maldives, IMG.overwater, IMG.loungers, IMG.beach, IMG.roomLounge],
    amenities: ['beach', 'pool', 'spa', 'restaurant', 'bar', 'airport', 'wifi', 'ac', 'breakfast'],
    vibes: ['beach', 'romantic', 'wellness'],
    roomNames: ['Beach Villa', 'Overwater Villa', 'Lagoon Pool Villa'],
    roomImgs: [IMG.roomLounge, IMG.overwater, IMG.suiteLiving],
    badge: 'Top rated',
  },
  {
    id: 'lagoon-house-maafushi', name: 'Lagoon House Maafushi', destination: 'Maldives', city: 'Maafushi', country: 'Maldives',
    tagline: 'Island life without the price tag',
    description: 'A friendly guesthouse a short walk from the sandbank beach, with sea-view rooms, fresh seafood nights and snorkel gear for every guest.',
    highlights: ['Sandbank beach a short walk away', 'Snorkel gear for every guest', 'Fresh seafood nights'],
    stars: 3, rating: 8.5, reviewCount: 276, base: 210, lat: 3.942, lng: 73.49,
    photos: [IMG.beach, IMG.overwater, IMG.exterior, IMG.roomWhite, IMG.whitePool],
    amenities: ['beach', 'restaurant', 'wifi', 'ac', 'breakfast'],
    vibes: ['beach', 'family'],
    roomNames: ['Standard Room', 'Sea View Room', 'Family Room'],
    roomImgs: [IMG.roomWhite, IMG.roomLounge, IMG.roomDark],
  },
];

export const hotels: Hotel[] = seeds.map((s, i) => {
  const rooms = makeRooms(s.id, s.base, s.roomNames, s.roomImgs);
  return {
    id: s.id,
    name: s.name,
    destination: s.destination,
    city: s.city,
    country: s.country,
    tagline: s.tagline,
    description: s.description,
    highlights: s.highlights,
    stars: s.stars,
    rating: s.rating,
    reviewCount: s.reviewCount,
    fromPrice: rooms[0].price,
    images: s.photos,
    amenities: s.amenities,
    vibes: s.vibes,
    rooms,
    reviews: makeReviews(s.id, s.name, s.city.split(',')[0], i),
    pois: makePois(s.destination, s.id),
    lat: s.lat,
    lng: s.lng,
    badge: s.badge,
  };
});

export function getHotel(id: string | null | undefined): Hotel | undefined {
  if (!id) return undefined;
  return hotels.find((h) => h.id === id);
}

export function searchHotels(query: string): Hotel[] {
  const q = query.trim().toLowerCase();
  if (!q) return hotels;
  return hotels.filter((h) =>
    `${h.name} ${h.city} ${h.country} ${h.destination}`.toLowerCase().includes(q)
  );
}

export function scoreLabel(rating: number): string {
  if (rating >= 9.3) return 'Exceptional';
  if (rating >= 9) return 'Superb';
  if (rating >= 8.5) return 'Excellent';
  return 'Very good';
}

export const TRIP_TYPES: TripType[] = ['Couple', 'Family', 'Solo', 'Friends'];
