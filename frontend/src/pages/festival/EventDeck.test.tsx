import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Events } from './Events';

function renderEventsAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events" element={<Events />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Events fanned card deck', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('opens the Management (ASTRA) deck and navigates via arrows, keyboard, and card click', () => {
    renderEventsAt('/events?division=astra');
    expect(screen.getByRole('heading', { level: 1, name: 'Management Events' })).toBeVisible();
    expect(screen.getByRole('button', { name: /Best Manager/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByText('01')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Next event card' }));
    expect(screen.getByRole('button', { name: /Finance/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByText('02')).toBeVisible();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /Best Manager/i })).toHaveAttribute(
      'aria-current',
      'true',
    );

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /Marketing/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByText('07')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /Strategy — Decision Track/i }));
    expect(screen.getByRole('button', { name: /Strategy/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByText('03')).toBeVisible();
  });

  it('opens the Technical (TATVA) deck', () => {
    renderEventsAt('/events?division=tatva');
    expect(screen.getByRole('heading', { level: 1, name: 'Technical Events' })).toBeVisible();
    expect(screen.getByRole('button', { name: /Hackathon/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('opens the Cultural Events deck', () => {
    renderEventsAt('/events?division=cultural');
    expect(screen.getByRole('heading', { level: 1, name: 'Cultural Events' })).toBeVisible();
    expect(screen.getByRole('button', { name: /Classical Dance/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('opens the Management deck directly at /events with division tabs', () => {
    renderEventsAt('/events');
    expect(screen.getByRole('heading', { level: 1, name: 'Management Events' })).toBeVisible();
    expect(screen.getByRole('button', { name: /Best Manager/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('link', { name: 'Cultural' })).toHaveAttribute(
      'href',
      '/events?division=cultural',
    );
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/');
  });

  it('auto-rotates cards from left to right and pauses while hovered', () => {
    vi.useFakeTimers();
    renderEventsAt('/events?division=astra');
    expect(screen.getByRole('button', { name: /Best Manager/i })).toHaveAttribute(
      'aria-current',
      'true',
    );

    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(screen.getByRole('button', { name: /Marketing/i })).toHaveAttribute(
      'aria-current',
      'true',
    );

    const deck = screen.getByRole('region', { name: /Management Events cards/i });
    fireEvent.mouseEnter(deck);
    act(() => {
      vi.advanceTimersByTime(6400);
    });
    expect(screen.getByRole('button', { name: /Marketing/i })).toHaveAttribute(
      'aria-current',
      'true',
    );

    fireEvent.mouseLeave(deck);
    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(screen.getByRole('button', { name: /Human Resources/i })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});
