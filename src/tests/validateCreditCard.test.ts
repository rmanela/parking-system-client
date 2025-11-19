import { validateCreditCard } from '../utils/validateCreditCard';

describe('validateCreditCard', () => {
  it('should return no errors for valid input', () => {
    const errors = validateCreditCard({
      cardNumber: '1234567812345678',
      expMonth: '12',
      expYear: '30',
      cvc: '123',
      holderName: 'ישראל ישראלי',
    });
    expect(errors).toEqual({});
  });

  it('should catch invalid card number', () => {
    const errors = validateCreditCard({
      cardNumber: '1234',
      expMonth: '12',
      expYear: '30',
      cvc: '123',
      holderName: 'ישראל ישראלי',
    });
    expect(errors.cardNumber).toBeDefined();
  });

  it('should catch invalid month', () => {
    const errors = validateCreditCard({
      cardNumber: '1234567812345678',
      expMonth: '00',
      expYear: '30',
      cvc: '123',
      holderName: 'ישראל ישראלי',
    });
    expect(errors.expMonth).toBeDefined();
  });

  it('should catch invalid year', () => {
    const errors = validateCreditCard({
      cardNumber: '1234567812345678',
      expMonth: '12',
      expYear: 'a1',
      cvc: '123',
      holderName: 'ישראל ישראלי',
    });
    expect(errors.expYear).toBeDefined();
  });

  it('should catch invalid cvc', () => {
    const errors = validateCreditCard({
      cardNumber: '1234567812345678',
      expMonth: '12',
      expYear: '30',
      cvc: '1',
      holderName: 'ישראל ישראלי',
    });
    expect(errors.cvc).toBeDefined();
  });

  it('should catch empty holder name', () => {
    const errors = validateCreditCard({
      cardNumber: '1234567812345678',
      expMonth: '12',
      expYear: '30',
      cvc: '123',
      holderName: '',
    });
    expect(errors.holderName).toBeDefined();
  });
});
