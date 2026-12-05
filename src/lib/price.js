// Masked prices are built from the DIGIT COUNT only, so they can never leak the real price.
export function maskPrice(digits) {
  const count = Number(digits);
  if (!Number.isInteger(count) || count < 4 || count > 9) return 'Price on quote';
  const hidden = '★'.repeat(count - 3);
  // Indian grouping: pairs from the right, ahead of the last three digits.
  const groups = [];
  for (let end = hidden.length; end > 0; end -= 2) groups.unshift(hidden.slice(Math.max(0, end - 2), end));
  return `₹ ${groups.join(',')},999`;
}

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export const formatINR = (amount) => `₹${inr.format(amount)}`;
