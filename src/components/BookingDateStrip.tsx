import { useEffect, useState } from 'react';
import { addDays, format, parseISO, startOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface Props {
  /** 已拣日期 yyyy-MM-dd；空 = 未拣 */
  date: string;
  /** 拣咗新日期 */
  onSelect: (date: string) => void;
  /** 标题行嘅字，例如「选择预约时间 *」 */
  heading: string;
  /** 每粒日期按钮嘅 aria 前缀，例如「预约日期」「退房日期」 */
  dateLabel: string;
  /** 最早可拣日期 yyyy-MM-dd；早过佢嘅一律拣唔到 */
  minDate?: string;
  /** 俾外面喺校验失败时聚焦返呢个字段 */
  triggerRef?: React.Ref<HTMLButtonElement>;
}

/**
 * 五日日期条 + 前后翻页 + 日历弹窗 —— 预约时间同退房日期共用同一套版面。
 * 只负责「拣边一日」，时段由外面自己决定要不要摆。
 */
export function BookingDateStrip({ date, onSelect, heading, dateLabel, minDate, triggerRef }: Props) {
  const [today, setToday] = useState<Date>();
  const [stripStart, setStripStart] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const selectedDate = date ? parseISO(date) : undefined;
  const minValue = minDate ? startOfDay(parseISO(minDate)) : undefined;
  const calendarMonth = selectedDate ?? stripStart ?? today;

  // 起始日 = 今日同「最早可拣」入面较迟嗰一日；minDate 变咗（例如改咗入住日）要重校
  useEffect(() => {
    const localToday = startOfDay(new Date());
    const first = minValue && minValue > localToday ? minValue : localToday;
    setToday(localToday);
    setStripStart(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minDate]);

  const tooEarly = (day: Date) => Boolean(minValue && startOfDay(day) < minValue);

  const chooseDate = (value: Date) => {
    if (tooEarly(value)) return;
    onSelect(format(value, 'yyyy-MM-dd'));
    setCalendarOpen(false);
    setStripStart((current) => {
      const picked = startOfDay(value);
      if (!current) return picked;
      // 拣咗嗰日要睇得到：太前或太后就挪个窗过嚟
      if (picked < current || picked >= addDays(current, 5)) return picked;
      return current;
    });
  };

  const shift = (days: number) => {
    if (stripStart) setStripStart(startOfDay(addDays(stripStart, days)));
  };

  const dates = stripStart ? Array.from({ length: 5 }, (_, index) => addDays(stripStart, index)) : [];

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold">{heading}</h3>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              ref={triggerRef}
              type="button"
              variant="ghost"
              size="sm"
              className="booking-calendar-trigger"
              aria-label={`打开${dateLabel}日历`}
            >
              <CalendarIcon />
              {selectedDate ? format(selectedDate, 'yyyy年M月d日') : '其他日期'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              locale={zhCN}
              selected={selectedDate}
              {...(calendarMonth ? { defaultMonth: calendarMonth } : {})}
              {...(minValue ? { disabled: (day: Date) => tooEarly(day) } : {})}
              onSelect={(value) => {
                if (!value) return;
                chooseDate(value);
              }}
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="booking-date-navigation">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="booking-date-arrow"
          aria-label="前五天"
          title="前五天"
          disabled={!stripStart}
          onClick={() => shift(-5)}
        >
          <ChevronLeft />
        </Button>
        <div className="booking-date-strip" role="group" aria-label={dateLabel}>
          {dates.map((day) => {
            const value = format(day, 'yyyy-MM-dd');
            const label =
              today && value === format(today, 'yyyy-MM-dd')
                ? '今天'
                : today && value === format(addDays(today, 1), 'yyyy-MM-dd')
                  ? '明天'
                  : format(day, 'EEEEEE', { locale: zhCN });
            const blocked = tooEarly(day);
            return (
              <Button
                type="button"
                variant="ghost"
                key={value}
                className="booking-date-option"
                aria-label={`${dateLabel} ${value}`}
                aria-pressed={date === value}
                disabled={blocked}
                title={blocked ? '早过入住日期，拣唔到' : value}
                onClick={() => chooseDate(day)}
              >
                <span>{label}</span>
                <span className="text-xs">{format(day, 'MM-dd')}</span>
              </Button>
            );
          })}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="booking-date-arrow"
          aria-label="后五天"
          title="后五天"
          disabled={!stripStart}
          onClick={() => shift(5)}
        >
          <ChevronRight />
        </Button>
      </div>
    </>
  );
}
