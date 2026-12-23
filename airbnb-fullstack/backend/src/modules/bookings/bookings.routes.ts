import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { errors } from '../../lib/errors';
import { formatDateOnly, parseDateOnly, todayUtc } from '../../lib/dates';
import { countNights, MAX_NIGHTS, priceStay } from '../../lib/pricing';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

const createBookingSchema = z.object({
  listingId: z.string().min(1).max(64),
  checkIn: dateString,
  checkOut: dateString,
  guests: z.number().int().min(1).max(16),
});

export const bookingsRouter = Router();

bookingsRouter.post('/', requireAuth, validate(createBookingSchema), async (req, res, next) => {
  try {
    const { listingId, checkIn: checkInRaw, checkOut: checkOutRaw, guests } =
      req.body as z.infer<typeof createBookingSchema>;
    const guestId = req.userId as string;

    const checkIn = parseDateOnly(checkInRaw);
    const checkOut = parseDateOnly(checkOutRaw);
    if (!checkIn || !checkOut) throw errors.badRequest('Invalid check-in or check-out date');
    if (checkIn < todayUtc()) throw errors.badRequest('Check-in cannot be in the past');

    const nights = countNights(checkIn, checkOut);
    if (nights < 1) throw errors.badRequest('Check-out must be after check-in');
    if (nights > MAX_NIGHTS) throw errors.badRequest(`Stays are limited to ${MAX_NIGHTS} nights`);

    // SERIALIZABLE isolation stops two guests booking the same dates at once.
    const booking = await prisma.$transaction(
      async (tx) => {
        const listing = await tx.listing.findUnique({
          where: { id: listingId },
          select: { id: true, maxGuests: true, pricePerNightCents: true },
        });
        if (!listing) throw errors.notFound('Listing not found');
        if (guests > listing.maxGuests) {
          throw errors.badRequest(`This listing accepts at most ${listing.maxGuests} guests`);
        }

        const overlapping = await tx.booking.count({
          where: {
            listingId,
            status: 'CONFIRMED',
            checkIn: { lt: checkOut },
            checkOut: { gt: checkIn },
          },
        });
        if (overlapping > 0) {
          throw errors.conflict('These dates are no longer available');
        }

        const price = priceStay(nights, listing.pricePerNightCents);
        return tx.booking.create({
          data: {
            listingId,
            guestId,
            checkIn,
            checkOut,
            guests,
            subtotalCents: price.subtotalCents,
            serviceFeeCents: price.serviceFeeCents,
            totalCents: price.totalCents,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    res.status(201).json({ booking: serializeBooking(booking) });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { guestId: req.userId },
      orderBy: { checkIn: 'desc' },
      include: {
        listing: { select: { id: true, title: true, city: true, country: true, imageUrl: true } },
      },
    });
    res.json({ items: bookings.map((b) => ({ ...serializeBooking(b), listing: b.listing })) });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.post('/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id ?? '';
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) throw errors.notFound('Booking not found');
    if (booking.guestId !== req.userId) throw errors.forbidden();
    if (booking.status === 'CANCELLED') throw errors.conflict('Booking is already cancelled');
    if (booking.checkIn <= todayUtc()) {
      throw errors.conflict('Bookings that have already started cannot be cancelled');
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    res.json({ booking: serializeBooking(updated) });
  } catch (err) {
    next(err);
  }
});

function serializeBooking(b: {
  id: string;
  listingId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  subtotalCents: number;
  serviceFeeCents: number;
  totalCents: number;
  status: string;
  createdAt: Date;
}) {
  return {
    id: b.id,
    listingId: b.listingId,
    checkIn: formatDateOnly(b.checkIn),
    checkOut: formatDateOnly(b.checkOut),
    guests: b.guests,
    subtotalCents: b.subtotalCents,
    serviceFeeCents: b.serviceFeeCents,
    totalCents: b.totalCents,
    status: b.status,
    createdAt: b.createdAt,
  };
}
