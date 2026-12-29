import { z } from 'zod';
import { PAGINATION } from '../constants/index.js';

export const eventCategorySchema = z.enum(['ASTRA', 'TATVA']);
export const participationTypeSchema = z.enum(['INDIVIDUAL', 'TEAM']);
export const eventStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'REGISTRATION_CLOSED', 'ARCHIVED']);
export const paymentStatusSchema = z.enum(['PENDING', 'VERIFIED', 'REJECTED']);
export const adminRoleSchema = z.enum(['SUPER_ADMIN', 'ADMIN', 'EVENT_MANAGER']);

/**
 * Normalized uppercase USN / university roll identifier.
 * Accepts standard VTU USNs as well as external-college alphanumeric IDs.
 */
export const usnSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(5, 'USN must be at least 5 characters')
  .max(25, 'USN must be at most 25 characters')
  .regex(/^[A-Z0-9-]+$/, 'USN may only contain letters, numbers, and hyphens');

export const normalizedEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address'));

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.defaultPage),
  limit: z.coerce.number().int().min(1).max(PAGINATION.maxLimit).default(PAGINATION.defaultLimit),
});
