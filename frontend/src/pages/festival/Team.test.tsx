import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Team } from './Team';

describe('Team directory page', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the HOD section with confirmed names and roles without broken image tags', () => {
    render(<Team />);
    expect(screen.getByRole('heading', { level: 2, name: 'HOD' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Dr. Bruce Mathew' })).toBeVisible();
    expect(screen.getByText('HOD, MCA')).toBeVisible();
    expect(screen.getByRole('heading', { level: 3, name: 'Dr. Prameela S Shetty' })).toBeVisible();
    expect(screen.getByText('HOD, MBA')).toBeVisible();
    expect(document.querySelectorAll('img')).toHaveLength(0);
  });

  it('renders ready-to-fill upcoming sections with honest placeholder cards', () => {
    render(<Team />);
    expect(screen.getByRole('heading', { level: 2, name: 'Faculty Coordinators' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Student Coordinators' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Tech & Design Team' })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 3, name: 'To be announced' })).toHaveLength(6);
  });
});
