import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CustomerPage from '@/features/home';

vi.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({
    activeBookings: [], counts: { pending: 0, accepted: 0, inService: 0 },
    createBooking: vi.fn(), calculateProgress: vi.fn(), getCurrentStepName: vi.fn(),
    calculateETA: vi.fn(), refreshCounts: vi.fn(), getAllBookings: () => [],
  }),
}));
vi.mock('@/components/PriceMenu', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/components/PriceMenu')>();
  return { ...actual, PriceMenu: () => null };
});

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', class {
    observe() {} disconnect() {} unobserve() {}
  });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(async () => {
  await act(async () => {});
  cleanup();
  vi.unstubAllGlobals();
});

function serviceField() {
  return screen.getAllByRole('combobox')[0];
}

function openMorePrices() {
  fireEvent.click(screen.getByRole('button', { name: /更多服务/ }));
}

describe('Two-layer price menu', () => {
  it('shows 标准洗 80起 and 精致洗 98起 in the first layer and keeps remaining prices collapsed until toggled', () => {
    render(<CustomerPage />);
    expect(screen.getByRole('heading', { name: '标准洗' })).toBeInTheDocument();
    expect(screen.getByText('日常洁净洗护，不含刷牙')).toBeInTheDocument();
    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '精致洗' })).toBeInTheDocument();
    expect(screen.getByText('星级全面护理采用韩国进口hyponic香波，配方更天然温和，防过敏。')).toBeInTheDocument();
    expect(screen.getByText('98')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '寄养住宿' })).not.toBeInTheDocument();

    openMorePrices();
    expect(screen.getByRole('button', { name: '寄养住宿' })).toBeInTheDocument();
  });
});

describe('Service tabs update the booking form without a reservation click', () => {
  it('selects boarding and reveals checkout and room fields immediately', () => {
    render(<CustomerPage />);
    openMorePrices();
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    expect(serviceField()).toHaveValue('寄养');
    expect(screen.getByText('退房日期 *')).toBeInTheDocument();
    expect(screen.getByText('选择房间 *')).toBeInTheDocument();
  });

  it('selects grooming and hides boarding-only fields immediately', () => {
    render(<CustomerPage />);
    openMorePrices();
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    fireEvent.click(screen.getByRole('button', { name: '美容造型' }));
    expect(serviceField()).toHaveValue('美容');
    expect(screen.queryByText('退房日期 *')).not.toBeInTheDocument();
  });

  it('selects cat washing and marks the cat service in notes', () => {
    render(<CustomerPage />);
    openMorePrices();
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    fireEvent.click(screen.getByRole('button', { name: '猫咪洗护' }));
    expect(serviceField()).toHaveValue('精致洗');
    expect(screen.getByDisplayValue('猫咪洗护')).toBeInTheDocument();
  });

  it('selects dog washing and removes the automatic cat note', () => {
    render(<CustomerPage />);
    openMorePrices();
    fireEvent.click(screen.getByRole('button', { name: '猫咪洗护' }));
    fireEvent.click(screen.getByRole('button', { name: '狗狗洗护' }));
    expect(serviceField()).toHaveValue('精致洗');
    expect(screen.queryByDisplayValue('猫咪洗护')).not.toBeInTheDocument();
  });
});