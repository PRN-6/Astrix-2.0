import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import FestivalPage from './FestivalPage';
import type { FestivalPageName } from './routes';

function renderFestivalPage(page: FestivalPageName, route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <FestivalPage page={page} />
    </MemoryRouter>,
  );
}

describe('FestivalPage back navigation', () => {
  afterEach(() => {
    cleanup();
  });

  it.each<[FestivalPageName, string]>([
    ['Team', '/team'],
    ['About', '/about'],
    ['FAQ', '/faq'],
  ])('renders a Back link to home on the %s page', (page, route) => {
    renderFestivalPage(page, route);
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/');
  });

  it('renders only a single Back link on the Events page', () => {
    renderFestivalPage('Events', '/events');
    const links = screen.getAllByRole('link', { name: 'Back' });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/');
  });
});
