import { isStrongPassword, isValidEmail } from './validators.util';

describe('validators.util', () => {
  describe('isValidEmail', () => {
    it('accepts valid email addresses', () => {
      expect(isValidEmail('user@example.com')).toBeTrue();
      expect(isValidEmail('  customer.name+bic@domain.vn  ')).toBeTrue();
    });

    it('rejects malformed email addresses', () => {
      expect(isValidEmail('')).toBeFalse();
      expect(isValidEmail('invalid-email')).toBeFalse();
      expect(isValidEmail('user@')).toBeFalse();
      expect(isValidEmail('@domain.com')).toBeFalse();
    });
  });

  describe('isStrongPassword', () => {
    it('accepts passwords with 8+ chars, upper, lower, digit, and special character', () => {
      expect(isStrongPassword('BicPass#2025')).toBeTrue();
      expect(isStrongPassword('Strong_Pass1!')).toBeTrue();
    });

    it('rejects weak passwords missing required character classes or length', () => {
      expect(isStrongPassword('Short1!')).toBeFalse();
      expect(isStrongPassword('alllowercase1!')).toBeFalse();
      expect(isStrongPassword('ALLUPPERCASE1!')).toBeFalse();
      expect(isStrongPassword('NoDigitsHere!')).toBeFalse();
      expect(isStrongPassword('NoSpecialChar123')).toBeFalse();
    });
  });
});
