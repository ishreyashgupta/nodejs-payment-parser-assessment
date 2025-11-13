/**
 * DATE UTILITIES
 * Must use UTC and compare date-only.
 */

export const isValidDate = (str) => {
  if (!str || str.length !== 10) return false;
  const parts = str.split("-");
  if (parts.length !== 3) return false;
  const [y, m, d] = parts;
  if (!y || !m || !d) return false;
  return (
    y.length === 4 &&
    m.length === 2 &&
    d.length === 2 &&
    !isNaN(Number(y)) &&
    !isNaN(Number(m)) &&
    !isNaN(Number(d))
  );
};

export const compareDateUTC = (dateStr) => {
  const today = new Date();
  const todayUTC = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  );

  const [y, m, d] = dateStr.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1, d));

  if (target <= todayUTC) return "pastOrToday";
  return "future";
};
