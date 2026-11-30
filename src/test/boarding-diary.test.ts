import { describe, expect, it } from 'vitest';
import { appendBoardingDiaryEntry, parseBoardingDiary } from '@/lib/boarding-diary';
import { statusShareText } from '@/lib/eta';
import { ServiceType } from '@/types/booking';

describe('boarding diary helpers', () => {
  it('appends diary entries without losing room tags or customer notes', () => {
    const initial = '怕生，喜欢安静\n[房号: 标准房1 | 退房: 2026-12-03]';
    const t1 = new Date(2026, 10, 30, 14, 32);
    const after1 = appendBoardingDiaryEntry(initial, '午睡中', '睡得很香', t1);
    const t2 = new Date(2026, 10, 30, 16, 5);
    const after2 = appendBoardingDiaryEntry(after1, '玩球超开心', '', t2);

    expect(after2).toContain('怕生，喜欢安静');
    expect(after2).toContain('[房号: 标准房1 | 退房: 2026-12-03]');

    const entries = parseBoardingDiary(after2);
    expect(entries).toEqual([
      { time: '16:05', status: '玩球超开心' },
      { time: '14:32', status: '午睡中', note: '睡得很香' },
    ]);
  });

  it('uses boarding diary copy when sharing a boarding status link', () => {
    expect(statusShareText('https://example.com', 'Lucky', 'rec_1', ServiceType.BOARDING))
      .toBe('Lucky的寄养日记：https://example.com/status?booking=rec_1');
    expect(statusShareText('https://example.com', 'Lucky', 'rec_1', ServiceType.STANDARD_WASH))
      .toBe('Lucky的洗护进度：https://example.com/status?booking=rec_1');
  });
});