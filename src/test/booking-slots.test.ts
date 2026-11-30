import { describe, expect, it } from 'vitest';
import { bookedTimeSlots } from '@/lib/booking-slots';
import { ServiceType } from '@/types/booking';

const bookings = [
  { serviceType: ServiceType.BOARDING, bookingDateTime: '2026-11-30 10:00' },
  { serviceType: ServiceType.STANDARD_WASH, bookingDateTime: '2026-11-30 11:00' },
  { serviceType: ServiceType.GROOMING, bookingDateTime: '2026-11-30 12:00' },
];

describe('Independent boarding and grooming schedules', () => {
  it.each([ServiceType.STANDARD_WASH, ServiceType.PREMIUM_WASH, ServiceType.GROOMING])(
    'boarding at 10:00 does not block %s at 10:00', serviceType => {
      const slots = bookedTimeSlots(bookings, '2026-11-30', serviceType);
      expect(slots.has('10:00')).toBe(false);
      expect([...slots]).toEqual(['11:00', '12:00']);
    },
  );
  it('washing and grooming do not block boarding times', () => {
    expect([...bookedTimeSlots(bookings, '2026-11-30', ServiceType.BOARDING)]).toEqual(['10:00']);
  });
  it('bookings on another day do not block today', () => {
    expect(bookedTimeSlots(bookings, '2026-12-01', ServiceType.BOARDING).size).toBe(0);
  });
});