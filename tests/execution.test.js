import { expect } from "chai";
import { executeTransaction } from "../src/services/executionService.js";

describe("Execution Service", () => {

  it("should execute immediate transaction successfully", () => {
    const parsed = {
      amount: 100,
      debitAccount: "a",
      creditAccount: "b",
      executeBy: null
    };

    const accounts = [
      { id: "a", balance: 500, currency: "USD" },
      { id: "b", balance: 200, currency: "USD" }
    ];

    const result = executeTransaction(parsed, accounts);

    expect(result.status).to.equal("successful");
    expect(result.code).to.equal("AP00");
    expect(result.updatedAccounts[0].balance).to.equal(400);
    expect(result.updatedAccounts[1].balance).to.equal(300);
  });

  it("should schedule future transaction", () => {
    const parsed = {
      amount: 100,
      debitAccount: "a",
      creditAccount: "b",
      executeBy: "2999-12-30" // future
    };

    const accounts = [
      { id: "a", balance: 500, currency: "USD" },
      { id: "b", balance: 200, currency: "USD" }
    ];

    const result = executeTransaction(parsed, accounts);

    expect(result.status).to.equal("pending");
    expect(result.code).to.equal("AP02");
    expect(result.updatedAccounts[0].balance).to.equal(500); // unchanged
  });
});
