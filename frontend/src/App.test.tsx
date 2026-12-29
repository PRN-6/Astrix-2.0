import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('frontend Phase 0 foundation', () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('connects Earth, India and both dance stages without a page change in the accessible view', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'AJ-ASTRIX 2027' })).toBeVisible();
    for (const name of ['India', 'TATVA', 'Bharatanatyam']) {
      fireEvent.keyDown(window, { key: 'ArrowRight' });
      expect(screen.getByRole('heading', { name })).toBeVisible();
      expect(window.location.pathname).toBe('/');
    }
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { name: 'TATVA' })).toBeVisible();
  });

  it('offers both views of the same gateway without WebGL and cycles with the controls', () => {
    window.history.replaceState(null, '', '/hampi');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Hampi' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('WebGL 2');
    fireEvent.click(screen.getByRole('button', { name: 'Previous location' }));
    expect(screen.getByRole('heading', { name: 'Virupaksha' })).toBeVisible();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { name: 'Hampi' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Next location' }));
    expect(screen.getByRole('heading', { name: 'Virupaksha' })).toBeVisible();
    expect(screen.queryByText('Vittala')).not.toBeInTheDocument();
  });

  it('keeps the Earth page independent of backend health and handles unavailable WebGL', () => {
    window.history.replaceState(null, '', '/earth');
    const fetch = vi.spyOn(globalThis, 'fetch');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Earth' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('WebGL 2');
    expect(screen.queryByRole('slider')).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('renders brand hierarchy and online backend health status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            status: 'ok',
            service: 'astrix-2.0-backend',
            phase: 0,
            environment: 'test',
            uptimeSeconds: 1,
            timestamp: '2026-12-29T08:00:00.000Z',
            database: { configured: false, state: 'disconnected' },
            integrations: { cloudinaryConfigured: false, brevoConfigured: false },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    window.history.replaceState(null, '', '/foundation');
    render(<App />);

    expect(screen.getByRole('heading', { name: /AJ ASTRIX 2.0/i })).toBeInTheDocument();
    expect(screen.getByText(/YUGANTAR/)).toBeInTheDocument();
    expect(screen.getByText('ASTRA')).toBeInTheDocument();
    expect(screen.getByText('TATVA')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/OK \(Phase 0\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/disconnected \(not configured\)/i)).toBeInTheDocument();
  });

  it('gracefully reports when backend is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    window.history.replaceState(null, '', '/foundation');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Backend unreachable \(Network down\)/i)).toBeInTheDocument();
    });
  });
});
