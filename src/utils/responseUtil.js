/**
 * Final unified response builder
 */
export const buildResponse = ({ parsed, accounts, status, statusCode, reason }) => {
  if (!parsed) {
    return {
      type: null,
      amount: null,
      currency: null,
      debit_account: null,
      credit_account: null,
      execute_by: null,
      status,
      status_reason: reason,
      status_code: statusCode,
      accounts: [],
    };
  }

  const { type, amount, currency, debitAccount, creditAccount, executeBy } = parsed;

  // Build accounts in original order
  const involved = accounts.filter(
    (a) => a.id === debitAccount || a.id === creditAccount
  );

  return {
    type,
    amount,
    currency,
    debit_account: debitAccount,
    credit_account: creditAccount,
    execute_by: executeBy,
    status,
    status_reason: reason,
    status_code: statusCode,
    accounts: involved.map((acc) => ({
      id: acc.id,
      balance: acc.balance,
      balance_before: acc.balance_before ?? acc.balance,
      currency: acc.currency.toUpperCase(),
    })),
  };
};
