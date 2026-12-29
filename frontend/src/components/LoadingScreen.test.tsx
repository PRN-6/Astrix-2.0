import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoadingScreen } from './LoadingScreen';

describe('LoadingScreen', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders honest status text and clamps progress bounds', () => {
    const { rerender } = render(
      <LoadingScreen progress={0.42} label="Loading textures (3/7)…" done={false} />,
    );

    expect(screen.getByText('Loading textures (3/7)…')).toBeVisible();
    expect(screen.getByText('42%')).toBeVisible();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');

    rerender(<LoadingScreen progress={2.5} label="Preparing…" done={false} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    rerender(<LoadingScreen progress={-0.3} label="Starting…" done={false} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows a slow-connection hint if loading takes over 12 seconds', () => {
    vi.useFakeTimers();
    render(<LoadingScreen progress={0.33} label="Loading Earth textures (1/3)…" done={false} />);

    expect(screen.queryByText(/Still loading/i)).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(12000);
    });

    expect(screen.getByText(/Still loading/i)).toBeVisible();
  });

  it('fades out and unmounts cleanly when done', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <LoadingScreen progress={0.66} label="Loading…" done={false} />,
    );

    rerender(<LoadingScreen progress={1} label="Ready" done={true} />);
    expect(container.querySelector('.loading-screen')).toHaveAttribute('data-done', 'true');

    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(container.querySelector('.loading-screen')).toBeNull();
  });
});
