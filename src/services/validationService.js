/**
 * VALIDATION SERVICE
 * Applies all business rules after parsing.
 */

import { getAccountById, isValidAccountId } from "./accountService.js";
import { isValidDate } from "../utils/dateUtil.js";

export const validateTransaction = (parsed, accounts) => {
  if (!parsed) {
    return {
      error: true,
      code: "SY03",
      reason: "Malformed instruction",
    };
  }

  const {
    type,
    amount,
    currency,
    debitAccount,
    creditAccount,
    executeBy,
  } = parsed;

  // 1. Amount validation
  if (!Number.isInteger(amount) || amount <= 0) {
    return {
      error: true,
      code: "AM01",
      reason: "Amount must be a positive integer",
    };
  }

  // 2. Supported currency
  const supported = ["NGN", "USD", "GBP", "GHS"];
  if (!supported.includes(currency)) {
    return {
      error: true,
      code: "CU02",
      reason:
        "Unsupported currency. Only NGN, USD, GBP, and GHS are supported",
    };
  }

  // 3. Debit and credit accounts must differ
  if (debitAccount === creditAccount) {
    return {
      error: true,
      code: "AC02",
      reason: "Debit and credit accounts cannot be the same",
    };
  }

  // 4. Account ID characters check
  if (!isValidAccountId(debitAccount) || !isValidAccountId(creditAccount)) {
    return {
      error: true,
      code: "AC04",
      reason: "Invalid account ID format",
    };
  }

  // 5. Accounts must exist
  const debitAccObj = getAccountById(debitAccount, accounts);
  const creditAccObj = getAccountById(creditAccount, accounts);

  if (!debitAccObj || !creditAccObj) {
    return {
      error: true,
      code: "AC03",
      reason: "Account not found",
    };
  }

  // 6. Currency mismatch between accounts
  if (debitAccObj.currency.toUpperCase() !== creditAccObj.currency.toUpperCase()) {
    return {
      error: true,
      code: "CU01",
      reason: "Account currency mismatch",
    };
  }

  // 7. Insufficient funds
  if (debitAccObj.balance < amount) {
    return {
      error: true,
      code: "AC01",
      reason: `Insufficient funds in debit account ${debitAccount}: has ${debitAccObj.balance} ${currency}, needs ${amount}`,
    };
  }

  // 8. Validate ON date (if provided)
  if (executeBy !== null) {
    if (!isValidDate(executeBy)) {
      return {
        error: true,
        code: "DT01",
        reason: "Invalid date format. Must be YYYY-MM-DD",
      };
    }
  }

  return {
    error: false,
    code: "OK",
  };
};
