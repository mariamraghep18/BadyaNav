import { describe, expect, it } from 'vitest';
import { validateLoginInput } from '@/utils/validation';

describe('validateLoginInput', () => {
  it('accepts valid university email and password', () => {
    const res = validateLoginInput('student.ali@badya.edu.eg', 'secret123');
    expect(res.isValid).toBe(true);
    expect(res.identifierType).toBe('email');
  });

  it('accepts valid university username/ID and password', () => {
    const res = validateLoginInput('s2026014', 'pass1234');
    expect(res.isValid).toBe(true);
    expect(res.identifierType).toBe('username');
  });

  it('rejects empty identifier and short password', () => {
    const res = validateLoginInput('   ', '123');
    expect(res.isValid).toBe(false);
    expect(res.identifierError).toBe('required');
    expect(res.passwordError).toBe('too-short');
  });

  it('rejects malformed email address', () => {
    const res = validateLoginInput('invalid@bad', 'validpass');
    expect(res.isValid).toBe(false);
    expect(res.identifierError).toBe('invalid-format');
  });
});
