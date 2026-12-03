import { safeStorage } from './safeStorage';

describe('safeStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should set and get item successfully', () => {
    safeStorage.setItem('test-key', 'test-value');
    expect(safeStorage.getItem('test-key')).toBe('test-value');
  });

  it('should remove item successfully', () => {
    safeStorage.setItem('test-key', 'test-value');
    safeStorage.removeItem('test-key');
    expect(safeStorage.getItem('test-key')).toBeNull();
  });

  it('should handle missing item gracefully returning null', () => {
    expect(safeStorage.getItem('non-existent')).toBeNull();
  });

  it('should handle localStorage errors safely without throwing', () => {
    const spy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => safeStorage.setItem('key', 'value')).not.toThrow();

    const getSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(safeStorage.getItem('key')).toBeNull();

    spy.mockRestore();
    getSpy.mockRestore();
  });
});
