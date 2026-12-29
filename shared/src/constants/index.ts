export const BRAND = {
  festIdentity: 'AJ ASTRIX 2.0',
  codename: 'YUGANTAR',
  devanagariName: 'युगांतर',
  edition: 'Second Edition · 2027',
  institution: 'AJ Institute of Engineering and Technology',
  divisions: {
    ASTRA: 'Management Events',
    TATVA: 'Technical Events',
  },
} as const;

export const PAGINATION = {
  defaultPage: 1,
  defaultLimit: 20,
  maxLimit: 100,
} as const;

export const UPLOAD_LIMITS = {
  receiptMaxBytes: 5 * 1024 * 1024,
  allowedReceiptMimeTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
} as const;
