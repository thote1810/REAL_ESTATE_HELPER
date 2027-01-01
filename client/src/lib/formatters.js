/**
 * Format an INR price using Indian numbering (Lakhs & Crores).
 * Stored amounts are already in INR — no currency conversion is performed.
 *
 * @param {number|string} amount
 * @param {string} [type] - 'sale' | 'rent'
 * @returns {string}
 */
export function formatPrice(amount, type) {
  if (amount === null || amount === undefined || amount === '') return '—';
  const num = Number(amount);
  if (Number.isNaN(num)) return '—';

  let formatted;
  if (num >= 10000000) {
    formatted = `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    formatted = `₹${(num / 100000).toFixed(2)} L`;
  } else {
    formatted = `₹${new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(Math.round(num))}`;
  }

  if (String(type).toLowerCase() === 'rent') {
    return `${formatted} / mo`;
  }
  return formatted;
}

/**
 * Format area in square feet using Intl.NumberFormat.
 *
 * @param {number|string} sqft
 * @returns {string}
 */
export function formatArea(sqft) {
  if (sqft === null || sqft === undefined || sqft === '') return '—';
  const num = Number(sqft);
  if (Number.isNaN(num)) return '—';
  return `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(num)} sqft`;
}

/**
 * Calculate and format price per square foot in INR.
 * Returns null if either price or area is missing or non-positive.
 *
 * @param {number|string} price
 * @param {number|string} area
 * @returns {string|null}
 */
export function pricePerSqft(price, area) {
  const p = Number(price);
  const a = Number(area);
  if (!price || !area || Number.isNaN(p) || Number.isNaN(a) || p <= 0 || a <= 0) {
    return null;
  }
  const perSqft = Math.round(p / a);
  return `₹${new Intl.NumberFormat('en-IN').format(perSqft)}/sqft`;
}

/**
 * Convert an ISO date string into a human-readable relative time string.
 *
 * @param {string} isoString
 * @returns {string}
 */
export function timeAgo(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const time = date.getTime();
  if (Number.isNaN(time)) return '';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSeconds < 60) return 'just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
  }

  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
}

/**
 * Calculate estimated monthly EMI assuming 20% down payment, 8.5% p.a., 20-year tenure.
 *
 * @param {number|string} price
 * @returns {number}
 */
export function calcEMI(price) {
  const num = Number(price);
  if (!price || Number.isNaN(num) || num <= 0) return 0;

  const principal = num * 0.8;
  const monthlyRate = 8.5 / 12 / 100;
  const months = 20 * 12;
  const factor = Math.pow(1 + monthlyRate, months);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  return Math.round(emi);
}

/**
 * Format calculated monthly EMI using Indian currency formatting.
 *
 * @param {number|string} price
 * @returns {string}
 */
export function formatEMI(price) {
  const emi = calcEMI(price);
  if (!emi) return '—';
  return formatPrice(emi, 'rent');
}
