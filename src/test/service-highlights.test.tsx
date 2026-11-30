import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ServiceHighlightCarousel } from '@/components/ServiceHighlightCarousel';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ServiceHighlightCarousel', () => {
  it('rotates the two wash posters automatically and allows manual selection', () => {
    render(<ServiceHighlightCarousel />);
    expect(screen.getByRole('button', { name: '放大查看：清爽精致洗' })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('button', { name: '放大查看：天然草本驱虫香波' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '显示第1张：清爽精致洗' }));
    expect(screen.getByRole('button', { name: '放大查看：清爽精致洗' })).toBeInTheDocument();
  });

  it('does not auto-rotate when reduced motion is requested', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
    render(<ServiceHighlightCarousel />);

    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(screen.getByRole('button', { name: '放大查看：清爽精致洗' })).toBeInTheDocument();
  });

  it('opens and closes an enlarged poster', () => {
    render(<ServiceHighlightCarousel />);
    fireEvent.click(screen.getByRole('button', { name: '放大查看：清爽精致洗' }));
    expect(screen.getByRole('dialog', { name: '清爽精致洗大图' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '关闭推介大图' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
