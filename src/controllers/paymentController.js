import { parseInstruction } from "../services/parserService.js";
import { validateTransaction } from "../services/validationService.js";
import { executeTransaction } from "../services/executionService.js";
import { buildResponse } from "../utils/responseUtil.js";

/**
 * Main controller flow:
 * 1. Parse instruction (no regex)
 * 2. Validate using business rules
 * 3. Execute or schedule
 * 4. Return properly formatted response
 */
export const processPaymentInstruction = (req, res, next) => {
  try {
    const { accounts, instruction } = req.body;

    // Step 1: Parse
    const parsed = parseInstruction(instruction);

    // If parser returns error object
    if (parsed.error) {
      const response = buildResponse({
        parsed: null,
        accounts,
        status: "failed",
        statusCode: parsed.code,
        reason: parsed.reason,
      });
      return res.status(400).json(response);
    }

    // Step 2: Validate business rules
    const validation = validateTransaction(parsed, accounts);

    if (validation.error) {
      const response = buildResponse({
        parsed,
        accounts,
        status: "failed",
        statusCode: validation.code,
        reason: validation.reason,
      });
      return res.status(400).json(response);
    }

    // Step 3: Execute
    const execution = executeTransaction(parsed, accounts);

    const response = buildResponse({
      parsed,
      accounts: execution.updatedAccounts,
      status: execution.status,
      statusCode: execution.code,
      reason: execution.reason,
    });

    return res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};
