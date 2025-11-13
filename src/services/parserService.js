/**
 * PARSER SERVICE (NO REGEX ALLOWED)
 * Parses instructions in DEBIT or CREDIT format using only string operations.
 */

export const parseInstruction = (instruction) => {
  if (!instruction || typeof instruction !== "string") {
    return {
      error: true,
      code: "SY03",
      reason: "Malformed instruction: not a valid string",
    };
  }

  // Step A: normalize spacing
  let original = instruction.trim();
  while (original.includes("  ")) {
    original = original.replace("  ", " ");
  }

  const lower = original.toLowerCase();

  // Determine format
  let type = null;
  if (lower.startsWith("debit")) type = "DEBIT";
  else if (lower.startsWith("credit")) type = "CREDIT";
  else
    return {
      error: true,
      code: "SY01",
      reason: "Missing required keyword: DEBIT or CREDIT",
    };

  // Tokenize
  const tokens = original.split(" ");
  if (tokens.length < 6) {
    return {
      error: true,
      code: "SY03",
      reason: "Malformed instruction: insufficient tokens",
    };
  }

  // Extract amount
  const amountStr = tokens[1];
  const amount = Number(amountStr);
  if (!Number.isInteger(amount) || amount <= 0) {
    return {
      error: true,
      code: "AM01",
      reason: "Amount must be a positive integer",
    };
  }

  // Extract currency
  const currency = tokens[2].toUpperCase();

  // Extract date (optional)
  let executeBy = null;
  let instructionWithoutDate = original;

  const onIndex = lower.indexOf(" on ");
  if (onIndex !== -1) {
    executeBy = original.substring(onIndex + 4).trim();
    instructionWithoutDate = original.substring(0, onIndex).trim();

    if (executeBy.length !== 10 || executeBy.split("-").length !== 3) {
      return {
        error: true,
        code: "DT01",
        reason: "Invalid date format",
      };
    }
  }

  const lw = instructionWithoutDate.toLowerCase();

  let debitAccount = null;
  let creditAccount = null;

  if (type === "DEBIT") {
    // FORMAT: DEBIT amt curr FROM ACCOUNT X FOR CREDIT TO ACCOUNT Y

    const fromIdx = lw.indexOf("from account ");
    const forCreditIdx = lw.indexOf("for credit to account ");

    if (fromIdx === -1 || forCreditIdx === -1)
      return {
        error: true,
        code: "SY01",
        reason: "Missing required keywords for DEBIT format",
      };

    if (fromIdx > forCreditIdx)
      return {
        error: true,
        code: "SY02",
        reason: "Invalid keyword order",
      };

    // Extract debit account
    const startA = fromIdx + "from account ".length;
    const endA = lw.indexOf(" for", startA);
    debitAccount = instructionWithoutDate.substring(startA, endA).trim();

    // Extract credit account
    const startB = forCreditIdx + "for credit to account ".length;
    creditAccount = instructionWithoutDate.substring(startB).trim();
  }

  if (type === "CREDIT") {
    // FORMAT: CREDIT amt curr TO ACCOUNT X FOR DEBIT FROM ACCOUNT Y

    const toAccountIdx = lw.indexOf("to account ");
    const forDebitFromIdx = lw.indexOf("for debit from account ");

    if (toAccountIdx === -1 || forDebitFromIdx === -1)
      return {
        error: true,
        code: "SY01",
        reason: "Missing required keywords for CREDIT format",
      };

    if (toAccountIdx > forDebitFromIdx)
      return {
        error: true,
        code: "SY02",
        reason: "Invalid keyword order",
      };

    // Extract credit account
    const startB = toAccountIdx + "to account ".length;
    const endB = lw.indexOf(" for", startB);
    creditAccount = instructionWithoutDate.substring(startB, endB).trim();

    // Extract debit account
    const startA = forDebitFromIdx + "for debit from account ".length;
    debitAccount = instructionWithoutDate.substring(startA).trim();
  }

  // Final check
  if (!debitAccount || !creditAccount) {
    return {
      error: true,
      code: "SY03",
      reason: "Unable to parse account IDs",
    };
  }

  return {
    type,
    amount,
    currency,
    debitAccount,
    creditAccount,
    executeBy,
    error: false,
  };
};
