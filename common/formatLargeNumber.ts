// Shortens numbers (1.05M), for chart axes. Use formatNumber to show exact values.
export const formatLargeNumber = (number: number): string => {
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(number);
};
