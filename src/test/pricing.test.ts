import { describe, expect, it } from 'vitest';
import homeSource from '@/features/home.tsx?raw';

function rows(id: string) {
  const menu = homeSource.split(`id: '${id}',`)[1]?.split("action:")[0] ?? '';
  return [...menu.matchAll(/label: '([^']+)', values: \[([^\]]+)\]/g)].map(match => ({
    label: match[1], values: [...(match[2] ?? '').matchAll(/'([^']+)'/g)].map(value => value[1]),
  }));
}

describe('owner-confirmed pricing', () => {
  it('charges 240 standard and 300 premium for grooming above 10 KG', () => {
    const grooming = homeSource.split("id: 'grooming',")[1]?.split("id: 'boarding',")[0];
    const topTier = grooming?.match(/label: '10 KG以上', values: \['¥(\d+)', '¥(\d+)'\]/);
    expect(topTier?.slice(1).map(Number)).toEqual([240, 300]);
  });
  it('matches every dog weight tier and surcharge in 05', () => {
    expect(rows('wash')).toEqual([
      { label: '5 KG以下', values: ['¥80', '¥98'] },
      { label: '5–10 KG', values: ['¥100', '¥118'] },
      { label: '10–15 KG', values: ['¥120', '¥138'] },
      { label: '15–20 KG', values: ['¥140', '¥158'] },
      { label: '20–25 KG', values: ['¥160', '¥178'] },
      { label: '25–30 KG', values: ['¥180', '¥198'] },
      { label: '30–35 KG', values: ['¥200', '¥218'] },
      { label: '35–40 KG', values: ['¥220', '¥238'] },
      { label: '长毛／卷毛', values: ['加收¥10/只', '加收¥10/只'] },
    ]);
  });
  it('matches every grooming tier in 06', () => {
    expect(rows('grooming')).toEqual([
      { label: '2 KG以下', values: ['¥120', '¥180'] },
      { label: '2–4 KG', values: ['¥150', '¥210'] },
      { label: '4–7 KG', values: ['¥180', '¥240'] },
      { label: '7–10 KG', values: ['¥210', '¥270'] },
      { label: '10 KG以上', values: ['¥240', '¥300'] },
      { label: '特别造型', values: ['另行报价', '另行报价'] },
    ]);
  });
  it('matches every cat weight tier and surcharge in 07', () => {
    expect(rows('cat')).toEqual([
      { label: '2 KG以下', values: ['¥68', '¥88'] },
      { label: '2–4 KG', values: ['¥88', '¥128'] },
      { label: '4–7 KG', values: ['¥108', '¥148'] },
      { label: '7–10 KG', values: ['¥128', '¥168'] },
      { label: '10 KG以上', values: ['另行报价', '另行报价'] },
      { label: '长毛', values: ['加收¥10/只', '加收¥10/只'] },
    ]);
  });
  it('matches all ten à la carte prices in 08, in source order', () => {
    expect(rows('extras')).toEqual([
      { label: '剪指甲', values: ['¥20'] }, { label: '刷牙', values: ['¥20'] },
      { label: '剃脚底毛', values: ['¥20'] }, { label: '贵宾脚', values: ['¥20'] },
      { label: '药浴', values: ['¥20'] }, { label: '局部去油', values: ['¥50'] },
      { label: '全身美白（30斤内）', values: ['¥50'] }, { label: 'SPA淋巴排毒', values: ['¥50'] },
      { label: '开结', values: ['¥100/小时'] }, { label: '深层去毛', values: ['¥20–100'] },
    ]);
  });
  it('matches room capacities, daily prices and extra-pet surcharge in 09', () => {
    const roomData = [...homeSource.matchAll(/label: '(小房|大房)', capacity: '([^']+)', price: '([^']+)'/g)]
      .map(match => match.slice(1, 4));
    expect(roomData).toEqual([['小房', '小型一只', '¥80/天'], ['大房', '小型三只／大型一只', '¥120/天']]);
    expect(rows('boarding')).toEqual([{ label: '同一房间增加宠物数量', values: ['加¥40/只'] }]);
  });
});