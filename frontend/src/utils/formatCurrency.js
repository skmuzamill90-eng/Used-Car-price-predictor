const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatIndianCurrency(value) {
  return `₹ ${indianNumberFormatter.format(value)}`;
}
