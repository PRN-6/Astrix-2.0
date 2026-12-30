import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { globeProjection, mapWidth, size } from './globeProjection';
import { LoadingScreen } from './LoadingScreen';

describe('LoadingScreen', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders honest status text and clamps progress bounds', () => {
    const { rerender } = render(
      <LoadingScreen progress={0.42} label="Loading textures (3/7)…" done={false} />,
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Loading textures (3/7)… 42%',
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');

    rerender(<LoadingScreen progress={2.5} label="Preparing…" done={false} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '99');

    rerender(<LoadingScreen progress={-0.3} label="Starting…" done={false} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows a small Earth above a bar with no visible logo or text', () => {
    const { container, rerender } = render(
      <LoadingScreen progress={0.75} label="Rendering Earth…" done={false} />,
    );
    expect(container.querySelector('.loading-earth canvas')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe('');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '75');
    const fill = container.querySelector('.loading-screen-fill');
    expect(fill).toHaveStyle({ transform: 'scaleX(0.75)' });
    rerender(<LoadingScreen progress={0.75} label="Ready" done={true} />);
    expect(fill).toHaveStyle({ transform: 'scaleX(1)' });
  });

  it('clips the globe to a disk and samples valid positions in the world map', () => {
    const projection = globeProjection();
    expect(projection[0]).toBe(-1);
    expect(projection[(size * size + size) / 2]).toBeGreaterThan(0);
    const surface = projection.filter((index) => index >= 0);
    expect(surface.length / projection.length).toBeCloseTo(Math.PI / 4, 2);
    expect(surface.every((index) => index < (mapWidth * mapWidth) / 2)).toBe(true);
  });

  it('announces a slow-connection hint if loading takes over 12 seconds', () => {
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
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelector('[role=progressbar]')).toHaveAttribute('aria-valuenow', '100');
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(container.querySelector('.loading-screen')).toBeNull();
  });
});
