import { describe, expect, it } from 'vitest';
import { normalizedEmailSchema, paginationQuerySchema, usnSchema } from './index.js';

describe('shared schemas', () => {
  it('normalizes and validates valid USNs', () => {
    expect(usnSchema.parse('  4jk23cs001 ')).toBe('4JK23CS001');
    expect(usnSchema.parse('ext-2027-042')).toBe('EXT-2027-042');
  });

  it('rejects invalid USNs', () => {
    expect(usnSchema.safeParse('ab').success).toBe(false);
    expect(usnSchema.safeParse('4JK 23 CS!').success).toBe(false);
  });

  it('normalizes email addresses to lowercase', () => {
    expect(normalizedEmailSchema.parse('  Student@Example.EDU  ')).toBe('student@example.edu');
    expect(normalizedEmailSchema.safeParse('not-an-email').success).toBe(false);
  });

  it('enforces pagination defaults and maximum limits', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    expect(paginationQuerySchema.parse({ page: '3', limit: '50' })).toEqual({ page: 3, limit: 50 });
    expect(paginationQuerySchema.safeParse({ limit: '250' }).success).toBe(false);
  });
});
