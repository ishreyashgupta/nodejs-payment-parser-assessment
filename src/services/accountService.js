/**
 * ACCOUNT SERVICE
 * Utility for finding and validating accounts.
 */

export const getAccountById = (id, accounts) => {
  return accounts.find((a) => a.id === id);
};

export const isValidAccountId = (id) => {
  // Allowed: letters, digits, -, ., @
  for (let char of id) {
    const isValid =
      (char >= "a" && char <= "z") ||
      (char >= "A" && char <= "Z") ||
      (char >= "0" && char <= "9") ||
      char === "-" ||
      char === "." ||
      char === "@";

    if (!isValid) return false;
  }
  return true;
};
