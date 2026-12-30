import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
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
  });

  it('opens the Management (ASTRA) deck and navigates via arrows, keyboard, and card click', () => {
    renderEventsAt('/events?division=astra');
    expect(screen.getByRole('heading', { level: 1, name: 'Management Events' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Best Manager' })).toBeVisible();
    expect(screen.getByText('01')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Next event card' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Finance' })).toBeVisible();
    expect(screen.getByText('02')).toBeVisible();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { level: 2, name: 'Best Manager' })).toBeVisible();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { level: 2, name: 'Marketing' })).toBeVisible();
    expect(screen.getByText('07')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /Strategy — Decision Track/i }));
    expect(screen.getByRole('heading', { level: 2, name: 'Strategy' })).toBeVisible();
    expect(screen.getByText('03')).toBeVisible();
  });

  it('opens the Technical (TATVA) deck', () => {
    renderEventsAt('/events?division=tatva');
    expect(screen.getByRole('heading', { level: 1, name: 'Technical Events' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Hackathon' })).toBeVisible();
  });

  it('opens the Cultural Events deck', () => {
    renderEventsAt('/events?division=cultural');
    expect(screen.getByRole('heading', { level: 1, name: 'Cultural Events' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Classical Dance' })).toBeVisible();
  });

  it('shows the Cultural deck link on the /events hub page', () => {
    renderEventsAt('/events');
    expect(screen.getByRole('link', { name: /Explore Cultural Events/i })).toHaveAttribute(
      'href',
      '/events?division=cultural',
    );
  });
});
