import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CustomerPage from '@/features/home';
import { ServiceType } from '@/types/booking';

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
vi.mock('@/components/Navigation', () => ({ Navigation: () => <nav /> }));

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', class {
    observe() {} disconnect() {} unobserve() {}
  });
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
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

describe('Homepage featured services open the separate price and booking page', () => {
  it('shows the five categories above 热门服务 and keeps the booking form off the homepage', () => {
    const onOpenPriceMenu = vi.fn();
    const { container } = render(<CustomerPage onOpenPriceMenu={onOpenPriceMenu} />);

    const buttons = screen.getAllByRole('button', { name: '价目表' });
    expect(buttons).toHaveLength(2);
    const categories = screen.getAllByRole('button', { name: /^(狗狗洗护|猫咪洗护|美容造型|寄养住宿|单选项目)$/ });
    expect(categories).toHaveLength(5);
    expect(container.querySelector('.service-category-grid + .price-featured')).not.toBeNull();
    expect(screen.getByText('热门服务')).toBeInTheDocument();
    expect(container.querySelector('#booking-form')).toBeNull();
    expect(screen.queryByRole('button', { name: /更多服务|收起价目表/ })).not.toBeInTheDocument();

    fireEvent.click(categories[3]!);
    expect(onOpenPriceMenu).toHaveBeenLastCalledWith('boarding');

    fireEvent.click(buttons[0]!);
    expect(onOpenPriceMenu).toHaveBeenLastCalledWith('wash', 'standard');
    fireEvent.click(buttons[1]!);
    expect(onOpenPriceMenu).toHaveBeenLastCalledWith('wash', 'premium');
  });

  it('opens all five categories and the booking form together on the second page', () => {
    const { container } = render(<CustomerPage bookingPage />);
    for (const name of ['狗狗洗护', '猫咪洗护', '美容造型', '寄养住宿', '单选项目']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    expect(container.querySelector('.service-category-grid + .popular-price-panel')).not.toBeNull();
    expect(container.querySelector('#booking-form form')).not.toBeNull();
  });

  it('honours the featured service selected before navigation', () => {
    render(<CustomerPage bookingPage initialServiceType={ServiceType.STANDARD_WASH} />);
    expect(serviceField()).toHaveValue('标准洗');
  });
});

describe('Service categories update the popular-service panel and booking form immediately', () => {
  it('selects boarding and reveals checkout and room fields immediately', () => {
    render(<CustomerPage bookingPage />);
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    expect(serviceField()).toHaveValue('寄养');
    expect(screen.getByText('退房日期 *')).toBeInTheDocument();
    expect(screen.getByText('选择房间 *')).toBeInTheDocument();
    expect(document.querySelector('.price-featured-current')?.textContent).toBe('寄养住宿');
  });

  it('selects grooming and hides boarding-only fields immediately', () => {
    render(<CustomerPage bookingPage />);
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    fireEvent.click(screen.getByRole('button', { name: '美容造型' }));
    expect(serviceField()).toHaveValue('美容');
    expect(screen.queryByText('退房日期 *')).not.toBeInTheDocument();
  });

  it('selects cat washing and marks the cat service in notes', () => {
    render(<CustomerPage bookingPage />);
    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    fireEvent.click(screen.getByRole('button', { name: '猫咪洗护' }));
    expect(serviceField()).toHaveValue('精致洗');
    expect(screen.getByDisplayValue('猫咪洗护')).toBeInTheDocument();
  });

  it('selects dog washing and removes the automatic cat note', () => {
    render(<CustomerPage bookingPage />);
    fireEvent.click(screen.getByRole('button', { name: '猫咪洗护' }));
    fireEvent.click(screen.getByRole('button', { name: '狗狗洗护' }));
    expect(serviceField()).toHaveValue('精致洗');
    expect(screen.queryByDisplayValue('猫咪洗护')).not.toBeInTheDocument();
  });
});
