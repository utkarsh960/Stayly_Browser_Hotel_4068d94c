import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { errors, HttpError } from '../../lib/errors';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';

const listingSelect = {
  id: true,
  title: true,
  description: true,
  city: true,
  country: true,
  pricePerNightCents: true,
  maxGuests: true,
  imageUrl: true,
  createdAt: true,
  host: { select: { id: true, name: true } },
} satisfies Prisma.ListingSelect;

const listQuerySchema = z.object({
  city: z.string().trim().min(1).max(100).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  guests: z.coerce.number().int().min(1).max(16).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

const listingInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  city: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(100),
  pricePerNightCents: z.number().int().min(100).max(10_000_000),
  maxGuests: z.number().int().min(1).max(16),
  imageUrl: z.string().url().max(2048).optional(),
});

const updateListingSchema = listingInputSchema.partial();

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000),
});

export const listingsRouter = Router();

listingsRouter.get('/', validate(listQuerySchema, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as z.infer<typeof listQuerySchema>;

    const where: Prisma.ListingWhereInput = {};
    if (q.city) where.city = { contains: q.city, mode: 'insensitive' };
    if (q.guests) where.maxGuests = { gte: q.guests };
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      where.pricePerNightCents = {
        gte: q.minPrice !== undefined ? q.minPrice * 100 : undefined,
        lte: q.maxPrice !== undefined ? q.maxPrice * 100 : undefined,
      };
    }

    const [items, total] = await prisma.$transaction([
      prisma.listing.findMany({
        where,
        select: listingSelect,
        skip: (q.page - 1) * q.limit,
        take: q.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.listing.count({ where }),
    ]);

    res.json({ items, total, page: q.page, limit: q.limit });
  } catch (err) {
    next(err);
  }
});

listingsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id ?? '';
    const listing = await prisma.listing.findUnique({ where: { id }, select: listingSelect });
    if (!listing) throw errors.notFound('Listing not found');

    const stats = await prisma.review.aggregate({
      where: { listingId: id },
      _avg: { rating: true },
      _count: { _all: true },
    });

    res.json({
      listing: {
        ...listing,
        rating: stats._avg.rating,
        reviewCount: stats._count._all,
      },
    });
  } catch (err) {
    next(err);
  }
});

listingsRouter.get('/:id/reviews', async (req, res, next) => {
  try {
    const listingId = req.params.id ?? '';
    const reviews = await prisma.review.findMany({
      where: { listingId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        author: { select: { id: true, name: true } },
      },
    });
    res.json({ items: reviews });
  } catch (err) {
    next(err);
  }
});

listingsRouter.post('/', requireAuth, validate(listingInputSchema), async (req, res, next) => {
  try {
    const data = req.body as z.infer<typeof listingInputSchema>;
    const listing = await prisma.listing.create({
      data: { ...data, hostId: req.userId as string },
      select: listingSelect,
    });
    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
});

async function loadOwnedListing(id: string, userId: string | undefined) {
  const listing = await prisma.listing.findUnique({ where: { id }, select: { id: true, hostId: true } });
  if (!listing) throw errors.notFound('Listing not found');
  if (listing.hostId !== userId) throw errors.forbidden();
  return listing;
}

listingsRouter.patch(
  '/:id',
  requireAuth,
  validate(updateListingSchema),
  async (req, res, next) => {
    try {
      const id = req.params.id ?? '';
      await loadOwnedListing(id, req.userId);
      const listing = await prisma.listing.update({
        where: { id },
        data: req.body as z.infer<typeof updateListingSchema>,
        select: listingSelect,
      });
      res.json({ listing });
    } catch (err) {
      next(err);
    }
  },
);

listingsRouter.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id ?? '';
    await loadOwnedListing(id, req.userId);

    const activeBookings = await prisma.booking.count({
      where: { listingId: id, status: 'CONFIRMED', checkOut: { gt: new Date() } },
    });
    if (activeBookings > 0) {
      throw new HttpError(409, 'Cannot delete a listing with upcoming confirmed bookings');
    }

    await prisma.listing.delete({ where: { id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

listingsRouter.post(
  '/:id/reviews',
  requireAuth,
  validate(reviewSchema),
  async (req, res, next) => {
    try {
      const listingId = req.params.id ?? '';
      const userId = req.userId as string;
      const data = req.body as z.infer<typeof reviewSchema>;

      const listing = await prisma.listing.findUnique({ where: { id: listingId }, select: { id: true } });
      if (!listing) throw errors.notFound('Listing not found');

      // Only guests with a confirmed, completed stay may review.
      const completedStay = await prisma.booking.findFirst({
        where: {
          listingId,
          guestId: userId,
          status: 'CONFIRMED',
          checkOut: { lt: new Date() },
        },
        select: { id: true },
      });
      if (!completedStay) {
        throw errors.forbidden('You can only review a listing after a completed stay');
      }

      try {
        const review = await prisma.review.create({
          data: { listingId, authorId: userId, rating: data.rating, comment: data.comment },
          select: { id: true, rating: true, comment: true, createdAt: true },
        });
        res.status(201).json({ review });
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          throw errors.conflict('You have already reviewed this listing');
        }
        throw err;
      }
    } catch (err) {
      next(err);
    }
  },
);
