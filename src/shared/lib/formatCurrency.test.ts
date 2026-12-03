import { formatCurrency } from './formatCurrency';

describe('formatCurrency', () => {
  it('should format numbers >= 1 with 2 decimal places and thousands separator', () => {
    expect(formatCurrency(65432.1)).toBe('$65,432.10');
    expect(formatCurrency(1)).toBe('$1.00');
    expect(formatCurrency(1234567.89)).toBe('$1,234,567.89');
  });

  it('should format micro-prices < 1 and > 0 up to 6 decimal places without trailing zeros', () => {
    expect(formatCurrency(0.004512)).toBe('$0.004512');
    expect(formatCurrency(0.1)).toBe('$0.1');
  });

  it('should handle invalid values (NaN, Infinity, negative numbers, 0) returning "$0.00"', () => {
    expect(formatCurrency(NaN)).toBe('$0.00');
    expect(formatCurrency(Infinity)).toBe('$0.00');
    expect(formatCurrency(-10)).toBe('$0.00');
    expect(formatCurrency(0)).toBe('$0.00');
  });
});
