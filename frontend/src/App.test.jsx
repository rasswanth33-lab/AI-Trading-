import { describe, expect, test } from 'vitest';
import { formatPrice, formatPercent } from './lib/formatters.js';

describe('formatters', () => {
  test('formatPrice preserves N/A placeholders', () => {
    expect(formatPrice('N/A')).toBe('N/A');
  });

  test('formatPercent renders signed percentages', () => {
    expect(formatPercent(1.23)).toBe('+1.23%');
    expect(formatPercent(-0.5)).toBe('-0.50%');
  });
});
