import type { Hotel, Vibe } from '@/types';
import { destinations, hotels } from '@/lib/data';

export interface ConciergeAnswer {
  text: string;
  hotels: Hotel[];
}

const VIBE_WORDS: Record<Vibe, string[]> = {
  beach: ['beach', 'sea', 'ocean', 'surf', 'sand', 'island', 'lagoon', 'snorkel', 'swim'],
  city: ['city', 'urban', 'nightlife', 'shopping', 'walkable'],
  wellness: ['spa', 'wellness', 'relax', 'yoga', 'massage', 'detox', 'calm', 'quiet'],
  romantic: ['romantic', 'honeymoon', 'anniversary', 'couple', 'date', 'proposal'],
  culture: ['culture', 'museum', 'history', 'temple', 'art', 'architecture', 'food'],
  family: ['family', 'kids', 'children', 'child', 'toddler'],
  nature: ['nature', 'jungle', 'rice', 'hike', 'forest', 'green', 'wildlife'],
};

// A small rule-based concierge: it reads destination, budget, vibe and star level from plain text.
export function askConcierge(input: string): ConciergeAnswer {
  const text = input.toLowerCase();

  const dest = destinations.find((d) => text.includes(d.name.toLowerCase()));
  const cityHit = !dest ? hotels.find((h) => text.includes(h.city.split(',')[0].toLowerCase())) : undefined;
  const destName = dest?.name ?? cityHit?.destination;

  const budgetMatch =
    text.match(/(?:under|below|max(?:imum)?|less than|up to|within|<)\s*(?:usd|\$)?\s*(\d{2,4})/) ??
    text.match(/(?:usd|\$)\s*(\d{2,4})/) ??
    text.match(/(\d{2,4})\s*(?:usd|dollars|bucks|a night|per night)/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : undefined;

  const wantsLuxury = /luxur|5[- ]?star|five[- ]?star|splurge|treat/.test(text);
  const wantsCheap = /cheap|budget|affordable|save|inexpensive/.test(text);

  const vibes = (Object.keys(VIBE_WORDS) as Vibe[]).filter((v) => VIBE_WORDS[v].some((w) => text.includes(w)));

  const score = (h: Hotel) => {
    let s = h.rating;
    vibes.forEach((v) => {
      if (h.vibes.includes(v)) s += 3;
    });
    if (vibes.includes('family') && h.rooms.some((r) => r.sleeps >= 4)) s += 1;
    if (wantsLuxury && h.stars === 5) s += 3;
    if (wantsCheap) s += (6 - h.stars) * 0.8 - h.fromPrice / 200;
    return s;
  };

  let pool = hotels.filter((h) => (destName ? h.destination === destName : true));
  let relaxed = false;
  if (budget !== undefined) {
    const within = pool.filter((h) => h.fromPrice <= budget);
    if (within.length > 0) pool = within;
    else relaxed = true;
  }
  if (wantsLuxury) {
    const lux = pool.filter((h) => h.stars === 5);
    if (lux.length > 0) pool = lux;
  }

  const picks = [...pool].sort((a, b) => score(b) - score(a)).slice(0, 3);

  const parts: string[] = [];
  if (destName) parts.push(`in ${destName}`);
  if (budget !== undefined && !relaxed) parts.push(`under $${budget} a night`);
  if (vibes.length > 0) parts.push(`with a ${vibes.join(' and ')} feel`);
  if (wantsLuxury) parts.push('at the top end');

  const nothingSpecific = !destName && budget === undefined && vibes.length === 0 && !wantsLuxury && !wantsCheap;
  if (nothingSpecific) {
    return {
      text: 'I can match you to a stay from a few details. Try something like "romantic week in Kyoto under $300" or "beach with kids, luxury". These are our highest rated for now.',
      hotels: [...hotels].sort((a, b) => b.rating - a.rating).slice(0, 3),
    };
  }

  const intro =
    picks.length === 0
      ? 'I could not find a match for that, but I am still learning. Try another destination.'
      : `Here ${picks.length === 1 ? 'is the best match' : `are my top ${picks.length} picks`} ${parts.join(' ')}.`;
  const note = relaxed ? ` Nothing sits under $${budget}, so these are the closest in price.` : '';
  return { text: intro + note, hotels: picks };
}
