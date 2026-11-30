import { useRef, useState } from 'react';
import { BookingDateStrip } from '@/components/BookingDateStrip';

interface Props {
  /** 已拣日期 yyyy-MM-dd；空 = 未拣 */
  date: string;
  onChange: (date: string) => void;
  /** 标题行嘅字，例如「退房日期 *」 */
  heading: string;
  /** 每粒日期按钮同校验提示用嘅字段名，例如「退房日期」 */
  dateLabel: string;
  /** 最早可拣日期 yyyy-MM-dd */
  minDate?: string;
  /** 底下嘅一句说明 */
  hint?: string;
}

/**
 * 得日期、无时段嘅拣日期栏（退房日期用）—— 版面同「选择预约时间」一致，
 * 只係唔摆时段格。
 */
export function BookingDateOnlyPicker({ date, onChange, heading, dateLabel, minDate, hint }: Props) {
  const [error, setError] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <section className="booking-date-time" aria-label={dateLabel}>
      <BookingDateStrip
        date={date}
        heading={heading}
        dateLabel={dateLabel}
        {...(minDate ? { minDate } : {})}
        triggerRef={triggerRef}
        onSelect={(value) => {
          onChange(value);
          setError('');
        }}
      />
      <input
        type="text"
        className="sr-only"
        tabIndex={-1}
        aria-label={dateLabel}
        required
        value={date}
        onChange={() => {}}
        onInvalid={(event) => {
          event.preventDefault();
          setError(`请选择${dateLabel}`);
          triggerRef.current?.focus();
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {hint && <p className="mt-1.5 text-[12px] text-gray-500">{hint}</p>}
    </section>
  );
}
