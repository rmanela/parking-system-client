// פונקציית ולידציה לכרטיס אשראי
export function validateCreditCard(form: {
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  holderName: string;
}) {
  const errors: any = {};
  if (!/^\d{16}$/.test(form.cardNumber)) errors.cardNumber = 'מספר כרטיס לא תקין';
  if (!/^\d{2}$/.test(form.expMonth) || Number(form.expMonth) < 1 || Number(form.expMonth) > 12) errors.expMonth = 'חודש לא תקין';
  if (!/^\d{2}$/.test(form.expYear)) errors.expYear = 'שנה לא תקינה';
  if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = 'CVC לא תקין';
  if (!form.holderName.trim()) errors.holderName = 'יש להזין שם בעל הכרטיס';
  return errors;
}
