import '@testing-library/jest-dom/vitest';

// jsdom does not implement HTMLCanvasElement.getContext; returning null mirrors
// a WebGL-unavailable environment cleanly without noisy stderr output.
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});
