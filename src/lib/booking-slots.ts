import { ServiceType } from '@/types/booking';

type ScheduledBooking = { bookingDateTime: string; serviceType: ServiceType };

export function bookedTimeSlots(
  bookings: readonly ScheduledBooking[],
  date: string,
  serviceType: ServiceType,
): Set<string> {
  const slots = new Set<string>();
  for (const booking of bookings) {
    if ((booking.serviceType === ServiceType.BOARDING) !== (serviceType === ServiceType.BOARDING)) continue;
    if (!booking.bookingDateTime?.startsWith(`${date} `)) continue;
    const time = booking.bookingDateTime.split(' ')[1];
    if (time) slots.add(time);
  }
  return slots;
}