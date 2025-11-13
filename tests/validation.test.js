import { expect } from "chai";
import { validateTransaction } from "../src/services/validationService.js";

describe("Validation Service", () => {
  const accounts = [
    { id: "a", balance: 1000, currency: "USD" },
    { id: "b", balance: 500, currency: "USD" }
  ];

  it("should validate a correct transaction", () => {
    const parsed = {
      amount: 200,
      currency: "USD",
      debitAccount: "a",
      creditAccount: "b",
      executeBy: null
    };

    const result = validateTransaction(parsed, accounts);
    expect(result.error).to.equal(false);
  });

  it("should detect unsupported currency", () => {
    const parsed = {
      amount: 200,
      currency: "EUR",
      debitAccount: "a",
      creditAccount: "b",
      executeBy: null
    };

    const result = validateTransaction(parsed, accounts);
    expect(result.code).to.equal("CU02");
  });

  it("should detect insufficient funds", () => {
    const parsed = {
      amount: 2000,
      currency: "USD",
      debitAccount: "a",
      creditAccount: "b",
      executeBy: null
    };

    const result = validateTransaction(parsed, accounts);
    expect(result.code).to.equal("AC01");
  });

  it("should detect account mismatch currency", () => {
    const acc = [
      { id: "a", balance: 100, currency: "USD" },
      { id: "b", balance: 100, currency: "GBP" }
    ];

    const parsed = {
      amount: 50,
      currency: "USD",
      debitAccount: "a",
      creditAccount: "b",
      executeBy: null
    };

    const result = validateTransaction(parsed, acc);
    expect(result.code).to.equal("CU01");
  });

  it("should detect invalid account ID format", () => {
    const parsed = {
      amount: 100,
      currency: "USD",
      debitAccount: "a!!", // invalid
      creditAccount: "b",
      executeBy: null
    };

    const result = validateTransaction(parsed, accounts);
    expect(result.code).to.equal("AC04");
  });
});
