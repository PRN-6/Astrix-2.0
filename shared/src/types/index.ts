export type EventCategory = 'ASTRA' | 'TATVA';
export type ParticipationType = 'INDIVIDUAL' | 'TEAM';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'REGISTRATION_CLOSED' | 'ARCHIVED';

export type RegistrationStatus =
  'PENDING_PAYMENT' | 'PENDING_VERIFICATION' | 'CONFIRMED' | 'CANCELLED' | 'WAITLISTED';

export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EVENT_MANAGER';

export type EmailLane = 'TRANSACTIONAL' | 'ANNOUNCEMENT';

export type EmailTemplateKey =
  | 'REGISTRATION_RECEIVED'
  | 'PAYMENT_RECEIPT_RECEIVED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'EVENT_REMINDER'
  | 'TEAM_UPDATE'
  | 'GENERAL_ANNOUNCEMENT';

export type EmailJobStatus =
  'QUEUED' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DEAD_LETTER' | 'SKIPPED_UNSUBSCRIBED';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type DatabaseConnectionState = 'disconnected' | 'connected' | 'connecting' | 'disconnecting';

export interface HealthStatusPayload {
  status: 'ok';
  service: string;
  phase: number;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    configured: boolean;
    state: DatabaseConnectionState;
  };
  integrations: {
    cloudinaryConfigured: boolean;
    brevoConfigured: boolean;
  };
}
