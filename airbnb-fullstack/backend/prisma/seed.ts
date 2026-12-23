import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('password123', 12);

  const host = await prisma.user.upsert({
    where: { email: 'host@stayly.dev' },
    update: {},
    create: { email: 'host@stayly.dev', name: 'Ava Host', passwordHash },
  });

  await prisma.user.upsert({
    where: { email: 'guest@stayly.dev' },
    update: {},
    create: { email: 'guest@stayly.dev', name: 'Gus Guest', passwordHash },
  });

  const listings = [
    {
      title: 'Sunny loft near the old town',
      description: 'Bright loft with a balcony, fast Wi-Fi and a fully equipped kitchen.',
      city: 'Lisbon',
      country: 'Portugal',
      pricePerNightCents: 12000,
      maxGuests: 2,
      imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
    },
    {
      title: 'Cosy cabin by the lake',
      description: 'Wooden cabin surrounded by pines, perfect for a quiet retreat.',
      city: 'Bled',
      country: 'Slovenia',
      pricePerNightCents: 18000,
      maxGuests: 4,
      imageUrl: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511',
    },
    {
      title: 'Modern flat with city views',
      description: 'Top-floor flat with floor-to-ceiling windows and a rooftop terrace.',
      city: 'Berlin',
      country: 'Germany',
      pricePerNightCents: 9500,
      maxGuests: 3,
      imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858',
    },
  ];

  await prisma.listing.deleteMany({ where: { hostId: host.id } });
  await prisma.listing.createMany({
    data: listings.map((l) => ({ ...l, hostId: host.id })),
  });

  console.log(`Seeded ${listings.length} listings for ${host.email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
