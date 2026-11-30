import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { BookingDateStrip } from '@/components/BookingDateStrip';

interface Props {
  date: string;
  time: string;
  times: string[];
  bookedSlots: Set<string>;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
}

const FIRST_ROW_COUNT = 5;

export function BookingDateTimePicker({ date, time, times, bookedSlots, onDateChange, onTimeChange }: Props) {
  const [error, setError] = useState('');
  const [showAllTimes, setShowAllTimes] = useState(false);
  const dateRef = useRef<HTMLButtonElement>(null);
  const timeRef = useRef<HTMLButtonElement>(null);
  const hasMoreTimes = times.length > FIRST_ROW_COUNT;
  const selectedHidden = Boolean(time && times.indexOf(time) >= FIRST_ROW_COUNT);
  const visibleTimes = showAllTimes || selectedHidden ? times : times.slice(0, FIRST_ROW_COUNT);

  return (
    <section id="booking-date-time" className="booking-date-time" aria-label="选择预约时间">
      <BookingDateStrip
        date={date}
        heading="选择预约时间 *"
        dateLabel="预约日期"
        triggerRef={dateRef}
        onSelect={(value) => {
          onDateChange(value);
          setError('');
        }}
      />
      <div className="booking-time-grid" role="group" aria-label="预约时间">
        {visibleTimes.map((slot, index) => (
          <Button
            ref={index === 0 ? timeRef : undefined}
            type="button"
            variant="ghost"
            key={slot}
            className="booking-time-option"
            aria-pressed={time === slot}
            aria-label={`${slot}${bookedSlots.has(slot) ? ' 已预约' : ''}`}
            disabled={bookedSlots.has(slot)}
            title={bookedSlots.has(slot) ? '已预约' : slot}
            onClick={() => {
              onTimeChange(slot);
              setError('');
            }}
          >
            {slot}
          </Button>
        ))}
      </div>
      {hasMoreTimes && (
        <div className="mt-2.5 flex justify-center">
          <button
            type="button"
            className="booking-time-more"
            aria-expanded={showAllTimes || selectedHidden}
            onClick={() => setShowAllTimes((prev) => !prev)}
          >
            {showAllTimes || selectedHidden ? '收起时段 ▲' : '更多时段 ▼'}
          </button>
        </div>
      )}
      <input
        type="text"
        className="sr-only"
        tabIndex={-1}
        aria-label="预约日期"
        required
        value={date}
        onChange={() => {}}
        onInvalid={(event) => {
          event.preventDefault();
          setError('请选择预约日期');
          dateRef.current?.focus();
        }}
      />
      <input
        type="text"
        className="sr-only"
        tabIndex={-1}
        aria-label="预约时间"
        required
        value={time}
        onChange={() => {}}
        onInvalid={(event) => {
          event.preventDefault();
          setError(date ? '请选择预约时间' : '请选择预约日期和时间');
          if (date) timeRef.current?.focus();
          else dateRef.current?.focus();
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
