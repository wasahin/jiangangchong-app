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
  return screen.getByRole('combobox', { name: '服务类型' });
}

describe('In-place two-layer 热门服务 and booking form on the first page', () => {
  it('shows category-specific layer-1 prices and switches only inside 热门服务 with a back button', () => {
    const { container } = render(<CustomerPage />);
    expect(container.querySelector('.service-category-grid + .popular-price-panel')).not.toBeNull();
    expect(container.querySelector('#booking-form form')).not.toBeNull();
    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.getByText('98')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '猫咪洗护' }));
    expect(screen.getByText('68')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '美容造型' }));
    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('180')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '寄养住宿' }));
    expect(screen.getByText('/天 起')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '价目表' }));
    expect(screen.getByRole('button', { name: '返回热门服务' })).toBeInTheDocument();
    expect(container.querySelector('#booking-form form')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '返回热门服务' }));
    expect(screen.getByText('/天 起')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '单选项目' }));
    expect(screen.queryByRole('button', { name: '价目表' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '返回热门服务' })).not.toBeInTheDocument();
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
