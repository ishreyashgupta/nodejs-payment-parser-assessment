import { expect } from "chai";
import { parseInstruction } from "../src/services/parserService.js";

describe("Parser Service", () => {
  it("should parse a valid DEBIT instruction", () => {
    const result = parseInstruction(
      "DEBIT 100 USD FROM ACCOUNT A1 FOR CREDIT TO ACCOUNT B1"
    );

    expect(result.error).to.equal(false);
    expect(result.type).to.equal("DEBIT");
    expect(result.amount).to.equal(100);
    expect(result.currency).to.equal("USD");
    expect(result.debitAccount).to.equal("A1");
    expect(result.creditAccount).to.equal("B1");
  });

  it("should parse a valid CREDIT instruction", () => {
    const result = parseInstruction(
      "CREDIT 200 NGN TO ACCOUNT B2 FOR DEBIT FROM ACCOUNT A2"
    );

    expect(result.error).to.equal(false);
    expect(result.type).to.equal("CREDIT");
    expect(result.amount).to.equal(200);
    expect(result.currency).to.equal("NGN");
    expect(result.debitAccount).to.equal("A2");
    expect(result.creditAccount).to.equal("B2");
  });

  it("should detect malformed instruction missing DEBIT/CREDIT", () => {
    const result = parseInstruction("SEND 100 USD TO ACCOUNT x");
    expect(result.error).to.equal(true);
    expect(result.code).to.equal("SY01");
  });

  it("should detect invalid amount", () => {
    const result = parseInstruction(
      "DEBIT -10 USD FROM ACCOUNT a FOR CREDIT TO ACCOUNT b"
    );
    expect(result.error).to.equal(true);
    expect(result.code).to.equal("AM01");
  });

  it("should detect invalid keyword order", () => {
    const result = parseInstruction(
      "DEBIT 100 USD CREDIT ACCOUNT a FROM ACCOUNT b"
    );
    expect(result.error).to.equal(true);
  });
});
