/**
 * EXECUTION SERVICE
 * Handles immediate or future (pending) execution.
 *
 * Applies accounting rules:
 * - debit account loses money
 * - credit account gains money
 */

import { compareDateUTC } from "../utils/dateUtil.js";
import { getAccountById } from "./accountService.js";

export const executeTransaction = (parsed, accounts) => {
  const { amount, debitAccount, creditAccount, executeBy, currency } = parsed;

  // Clone accounts deeply (to avoid modifying original input before building response)
  const cloned = accounts.map((acc) => ({
    ...acc,
    balance_before: acc.balance,
  }));

  const debitAcc = getAccountById(debitAccount, cloned);
  const creditAcc = getAccountById(creditAccount, cloned);

  // Determine if execution is immediate or pending
  let shouldExecute = false;

  if (executeBy === null) {
    shouldExecute = true;
  } else {
    const dateStatus = compareDateUTC(executeBy); // "pastOrToday" or "future"
    if (dateStatus === "pastOrToday") shouldExecute = true;
  }

  // PENDING CASE — future date
  if (!shouldExecute) {
    return {
      updatedAccounts: cloned,
      status: "pending",
      code: "AP02",
      reason: "Transaction scheduled for future execution",
    };
  }

  // SUCCESS CASE — immediate execution
  // Apply accounting rules
  debitAcc.balance = debitAcc.balance_before - amount;
  creditAcc.balance = creditAcc.balance_before + amount;

  return {
    updatedAccounts: cloned,
    status: "successful",
    code: "AP00",
    reason: "Transaction executed successfully",
  };
};
