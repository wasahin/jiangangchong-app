export interface BoardingDiaryEntry {
  time: string;
  status: string;
  note?: string;
}

export const BOARDING_STATUS_PRESETS = [
  '午睡中',
  '干饭中',
  '玩球超开心',
  '散步中',
  '状态超好',
  '已梳毛',
] as const;

const DIARY_LINE_RE = /^\[寄养日记:\s*([^|\]]+)\|([^|\]]+)(?:\|([^\]]*))?\]$/;

/** 从预约备注中解析寄养日记（最新在前），不改动飞书表结构。 */
export function parseBoardingDiary(notes?: string | null): BoardingDiaryEntry[] {
  if (!notes) return [];
  const entries: BoardingDiaryEntry[] = [];
  for (const rawLine of notes.split(/\r?\n/)) {
    const line = rawLine.trim();
    const match = DIARY_LINE_RE.exec(line);
    if (!match) continue;
    const time = match[1]?.trim() ?? '';
    const status = match[2]?.trim() ?? '';
    const note = match[3]?.trim() ?? '';
    if (!time || !status) continue;
    entries.push(note ? { time, status, note } : { time, status });
  }
  return entries.reverse();
}

/** 格式化本地时间 HH:mm（用于寄养日记时间戳）。 */
export function formatDiaryTime(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** 追加一条寄养日记到 notes，完整保留原有客户备注与 [房号: ...] 标签。 */
export function appendBoardingDiaryEntry(
  existingNotes: string | undefined,
  status: string,
  note?: string,
  now: Date = new Date(),
): string {
  const cleanStatus = status.replace(/[\[\]|\r\n]/g, ' ').trim();
  if (!cleanStatus) return existingNotes ?? '';
  const cleanNote = (note ?? '').replace(/[\[\]|\r\n]/g, ' ').trim();
  const time = formatDiaryTime(now);
  const entryLine = cleanNote
    ? `[寄养日记: ${time}|${cleanStatus}|${cleanNote}]`
    : `[寄养日记: ${time}|${cleanStatus}]`;
  const base = (existingNotes ?? '').trimEnd();
  return base ? `${base}\n${entryLine}` : entryLine;
}