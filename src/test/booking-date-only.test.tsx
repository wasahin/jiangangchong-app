import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BookingDateOnlyPicker } from '@/components/BookingDateOnlyPicker';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('退房日期（得日期、无时段）', () => {
  it('撳日期条嗰日就交返同一日俾表单', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 15, 0));
    const onChange = vi.fn();
    render(
      <BookingDateOnlyPicker date="" onChange={onChange} heading="退房日期 *" dateLabel="退房日期" />,
    );
    fireEvent.click(screen.getByRole('button', { name: '退房日期 2026-12-01' }));
    expect(onChange).toHaveBeenCalledWith('2026-12-01');
  });

  it('早过最早可拣日嘅一日拣唔到', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 15, 0));
    const onChange = vi.fn();
    render(
      <BookingDateOnlyPicker
        date=""
        onChange={onChange}
        heading="退房日期 *"
        dateLabel="退房日期"
        minDate="2026-12-03"
      />,
    );
    // 起始窗由最早可拣日（12-03）排起，翻前一格先睇到早过佢嘅日
    fireEvent.click(screen.getByRole('button', { name: '前五天' }));
    const tooEarly = screen.getByRole('button', { name: '退房日期 2026-12-02' });
    expect(tooEarly.hasAttribute('disabled')).toBe(true);
    fireEvent.click(tooEarly);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('冇时段格，但退房日期仍然必填', () => {
    const { container } = render(
      <form>
        <BookingDateOnlyPicker date="" onChange={vi.fn()} heading="退房日期 *" dateLabel="退房日期" />
      </form>,
    );
    expect(container.querySelector('.booking-time-grid')).toBeNull();
    act(() => {
      expect(container.querySelector('form')?.checkValidity()).toBe(false);
    });
  });
});
