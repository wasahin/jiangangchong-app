import { describe, expect, it } from 'vitest';
import homeSource from '@/features/home.tsx?raw';

describe('owner-confirmed pricing', () => {
  it('charges 240 standard and 300 premium for grooming above 10 KG', () => {
    const grooming = homeSource.split("id: 'grooming',")[1]?.split("id: 'boarding',")[0];
    const topTier = grooming?.match(/label: '10 KG以上', values: \['¥(\d+)', '¥(\d+)'\]/);
    expect(topTier?.slice(1).map(Number)).toEqual([240, 300]);
  });
});