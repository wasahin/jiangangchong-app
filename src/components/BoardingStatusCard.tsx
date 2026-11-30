import boardingMascotAsset from '@/assets/boarding-mascot.png.asset.json';
import { StatusBadge } from '@/components/StatusBadge';
import { BoardingDiaryEntry } from '@/lib/boarding-diary';
import { BookingStatus } from '@/types/booking';

interface BoardingStatusCardProps {
  petName: string;
  status: string;
  bookingId: string;
  entries: BoardingDiaryEntry[];
}

/**
 * 寄养日记状态卡（客户版）— 按参考版式排版，使用金刚宠 Brand v3 色彩与官方 2D 角色。
 */
export function BoardingStatusCard({
  petName,
  status,
  bookingId,
  entries,
}: BoardingStatusCardProps) {
  const fallbackStatus =
    status === BookingStatus.COMPLETED
      ? '寄养已圆满完成，欢迎来接毛孩'
      : status === BookingStatus.IN_SERVICE
        ? '寄养中，状态稳定'
        : '等待到店入住';

  return (
    <div className="rounded-2xl overflow-hidden border border-[#E6DCCB] bg-[#FAF6EE]">
      {/* Brand VI Navy Header with Gold bottom accent */}
      <div className="bg-brand-v3-navy px-5 py-4 border-b-2 border-brand-v3-gold flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-brand-v3-terracotta" />
          <h2 className="text-base font-bold tracking-wide text-[#FAF6EE]">
            金刚宠 · 寄养日记
          </h2>
        </div>
        <span className="text-[11px] text-[#E2BC6E] font-mono">
          {bookingId.slice(0, 10)}
        </span>
      </div>

      {/* Status sub-strip */}
      <div className="px-4 pt-3 flex items-center justify-between">
        <StatusBadge status={status} />
        <span className="text-xs text-[#6B6157]">
          {entries.length > 0 ? `共 ${entries.length} 条动态` : '实时同步中'}
        </span>
      </div>

      {/* Diary Cards Feed */}
      <div className="p-4 space-y-3">
        {entries.length > 0 ? (
          entries.map((entry, idx) => (
            <div
              key={`${entry.time}-${entry.status}-${idx}`}
              className="bg-white rounded-2xl border border-[#E6DCCB] px-5 py-6 text-center"
            >
              <div className="w-28 h-28 mx-auto mb-3 rounded-2xl bg-[#FAF6EE] border border-[#E6DCCB]/70 flex items-center justify-center overflow-hidden p-1.5">
                <img
                  src={boardingMascotAsset.url}
                  alt="金刚宠"
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                />
              </div>

              <p className="text-xl font-bold text-brand-v3-navy leading-snug">
                {petName} {entry.status}
              </p>

              {entry.note && (
                <p className="text-sm text-[#6B6157] mt-1.5 leading-relaxed">
                  {entry.note}
                </p>
              )}

              <p className="text-xs text-[#6B6157]/75 mt-3 tabular-nums">
                {entry.time}
              </p>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-[#E6DCCB] px-5 py-6 text-center">
            <div className="w-28 h-28 mx-auto mb-3 rounded-2xl bg-[#FAF6EE] border border-[#E6DCCB]/70 flex items-center justify-center overflow-hidden p-1.5">
              <img
                src={boardingMascotAsset.url}
                alt="金刚宠"
                className="w-full h-full object-contain select-none"
                draggable={false}
              />
            </div>

            <p className="text-xl font-bold text-brand-v3-navy leading-snug">
              {petName} {fallbackStatus}
            </p>
            <p className="text-xs text-[#6B6157]/80 mt-2">
              店员会定时更新毛孩的寄养动态
            </p>
          </div>
        )}
      </div>
    </div>
  );
}