import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BookingDateTimePicker } from '@/components/BookingDateTimePicker';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('booking date/time selection', () => {
  it('passes the local calendar date back to the booking form', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 15, 0));
    const onDateChange = vi.fn();
    render(<BookingDateTimePicker date="" time="" times={['10:00']} bookedSlots={new Set()} onDateChange={onDateChange} onTimeChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: '预约日期 2026-12-01' }));
    expect(onDateChange).toHaveBeenCalledWith('2026-12-01');
  });
  it('does not select an occupied slot but passes an available slot to the form', () => {
    const onTimeChange = vi.fn();
    render(<BookingDateTimePicker date="2026-12-01" time="" times={['10:00', '10:15']} bookedSlots={new Set(['10:00'])} onDateChange={vi.fn()} onTimeChange={onTimeChange} />);
    fireEvent.click(screen.getByRole('button', { name: '10:00 已预约' }));
    expect(onTimeChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '10:15' }));
    expect(onTimeChange).toHaveBeenCalledWith('10:15');
  });
  it('keeps date and time required for form submission', () => {
    const { container } = render(<form><BookingDateTimePicker date="" time="" times={['10:00']} bookedSlots={new Set()} onDateChange={vi.fn()} onTimeChange={vi.fn()} /></form>);
    act(() => { expect(container.querySelector('form')?.checkValidity()).toBe(false); });
  });
});