import { useEffect, useRef, useState } from 'react';
import { addDays, format, parseISO, startOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface Props {
  date: string;
  time: string;
  times: string[];
  bookedSlots: Set<string>;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
}

export function BookingDateTimePicker({ date, time, times, bookedSlots, onDateChange, onTimeChange }: Props) {
  const [today, setToday] = useState<Date>();
  const [stripStart, setStripStart] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [error, setError] = useState('');
  const dateRef = useRef<HTMLButtonElement>(null);
  const timeRef = useRef<HTMLButtonElement>(null);
  const selectedDate = date ? parseISO(date) : undefined;
  const calendarMonth = selectedDate ?? today;

  useEffect(() => {
    const localToday = startOfDay(new Date());
    setToday(localToday);
    setStripStart(localToday);
  }, []);

  const chooseDate = (value: Date) => {
    onDateChange(format(value, 'yyyy-MM-dd'));
    setError('');
    setCalendarOpen(false);
  };
  const dates = stripStart ? Array.from({ length: 5 }, (_, index) => addDays(stripStart, index)) : [];

  return (
    <section id="booking-date-time" className="booking-date-time" aria-label="选择预约时间">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold">选择预约时间 *</h3>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button ref={dateRef} type="button" variant="ghost" size="sm" className="booking-calendar-trigger" aria-label="打开预约日历">
              <CalendarIcon />
              {selectedDate ? format(selectedDate, 'yyyy年M月d日') : '其他日期'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="single" locale={zhCN} selected={selectedDate} {...(calendarMonth ? { defaultMonth: calendarMonth } : {})} onSelect={(value) => {
              if (!value) return;
              chooseDate(value);
              setStripStart(startOfDay(value));
            }} className="pointer-events-auto" />
          </PopoverContent>
        </Popover>
      </div>
      <div className="booking-date-navigation">
        <Button type="button" variant="ghost" size="icon" className="booking-date-arrow" aria-label="前五天" title="前五天" disabled={!stripStart} onClick={() => {
          if (stripStart) setStripStart(addDays(stripStart, -5));
        }}><ChevronLeft /></Button>
        <div className="booking-date-strip" role="group" aria-label="预约日期">
          {dates.map((day) => {
            const value = format(day, 'yyyy-MM-dd');
            const label = today && value === format(today, 'yyyy-MM-dd') ? '今天' : today && value === format(addDays(today, 1), 'yyyy-MM-dd') ? '明天' : format(day, 'EEEEEE', { locale: zhCN });
            return (
              <Button type="button" variant="ghost" key={value} className="booking-date-option" aria-label={`预约日期 ${value}`} aria-pressed={date === value} onClick={() => chooseDate(day)}>
                <span>{label}</span><span className="text-xs">{format(day, 'MM-dd')}</span>
              </Button>
            );
          })}
        </div>
        <Button type="button" variant="ghost" size="icon" className="booking-date-arrow" aria-label="后五天" title="后五天" disabled={!stripStart} onClick={() => {
          if (stripStart) setStripStart(addDays(stripStart, 5));
        }}><ChevronRight /></Button>
      </div>
      <div className="booking-time-grid" role="group" aria-label="预约时间">
        {times.map((slot, index) => (
          <Button ref={index === 0 ? timeRef : undefined} type="button" variant="ghost" key={slot} className="booking-time-option" aria-pressed={time === slot} aria-label={`${slot}${bookedSlots.has(slot) ? ' 已预约' : ''}`} disabled={bookedSlots.has(slot)} title={bookedSlots.has(slot) ? '已预约' : slot} onClick={() => {
            onTimeChange(slot);
            setError('');
          }}>{slot}</Button>
        ))}
      </div>
      <input type="text" className="sr-only" tabIndex={-1} aria-label="预约日期" required value={date} onChange={() => {}} onInvalid={(event) => {
        event.preventDefault();
        setError('请选择预约日期');
        dateRef.current?.focus();
      }} />
      <input type="text" className="sr-only" tabIndex={-1} aria-label="预约时间" required value={time} onChange={() => {}} onInvalid={(event) => {
        event.preventDefault();
        setError(date ? '请选择预约时间' : '请选择预约日期和时间');
        if (date) timeRef.current?.focus();
        else dateRef.current?.focus();
      }} />
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </section>
  );
}