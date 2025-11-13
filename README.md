README.md — Payment Instruction Parser & Executor (Node.js + Express)
📚 Project Overview

This project implements a financial payment instruction parser and executor, similar to the instruction processing layer inside real-world fintech payment engines.

It exposes a single endpoint:

POST /payment-instructions


The API accepts:

A list of accounts

A natural-language-like instruction (e.g., DEBIT 30 USD FROM ACCOUNT a FOR CREDIT TO ACCOUNT b)

It parses, validates, and executes/schedules the transaction

This solution strictly follows:

The official assessment template structure

Zero regex (parser uses only string operations)

Clean, layered architecture

Clear separation of concerns

Accountant-style debit/credit rules

UTC date comparisons

Proper status codes (AP00, CU01, SY03, etc.)

🏗 Architecture: Designed for Humans + AI Code Assistants

This project uses a layered architecture, optimized for AI agents and human collaborators.

Controller (orchestration)
   ↓
Parser Service (NO regex)
   ↓
Validation Service (business rules)
   ↓
Execution Service (update balances or schedule)
   ↓
Response Util (final response format)

🧩 Why this structure is AI-friendly:

Small files, single responsibility → avoids agent confusion

Predictable function names → AI understands context easily

Clear, well-documented data formats → consistent reasoning

Separation of parsing, validation, execution → agents can modify 1 file safely

Explicit error codes & messages centralized → easier automated fixes

📁 Project Structure
backend-assessment/
│
├── src/
│   ├── routes/
│   │   └── paymentRoutes.js               # Route definitions
│   │
│   ├── controllers/
│   │   └── paymentController.js           # Main request handler
│   │
│   ├── services/
│   │   ├── parserService.js               # STRING-ONLY parser (no regex)
│   │   ├── validationService.js           # Business logic checks
│   │   ├── executionService.js            # Execute or schedule a transaction
│   │   └── accountService.js              # Account helpers/lookup
│   │
│   ├── utils/
│   │   ├── dateUtil.js                    # UTC date comparison + validation
│   │   └── responseUtil.js                # Uniform API response builder
│   │
│   ├── middleware/
│   │   └── errorHandler.js                # Express global error handler
│   │
│   └── app.js                             # Express app config
│
├── tests/
│   ├── parser.test.js
│   ├── validation.test.js
│   └── execution.test.js
│
├── README.md
├── package.json
├── server.js
└── .gitignore

⚙️ Tech Stack

Node.js (v18+)

Express.js

JavaScript (Vanilla) — NO TypeScript required

Mocha / Chai (optional, for tests)

Render/Heroku (deployment)

No database is required.

🎯 Project Goals

Build a mini financial processing engine

Support DEBIT and CREDIT instruction formats

Perform strict parsing using string manipulation

Apply business rules & accounting logic

Execute or schedule payments

Return structured, standardised financial responses

🧠 Core Concepts
## 1. Two Supported Instruction Formats
DEBIT Format
DEBIT [amount] [currency] FROM ACCOUNT [A] FOR CREDIT TO ACCOUNT [B] [ON date]

CREDIT Format
CREDIT [amount] [currency] TO ACCOUNT [B] FOR DEBIT FROM ACCOUNT [A] [ON date]


➡ Both perform the same mechanics:
Account A loses money → Account B gains money

## 2. Supported Currencies

NGN

USD

GBP

GHS

Returned as UPPERCASE always.

## 3. Execution Rules

If no ON date → execute now

If ON date <= today → execute now

If date > today → pending

For pending status, balances DO NOT change

## 4. Error Codes
Category	Code	Meaning
Amount Error	AM01	Amount must be positive integer
Currency Error	CU01	Currency mismatch
Currency Error	CU02	Unsupported currency
Account Error	AC01	Insufficient funds
Account Error	AC02	Debit and credit accounts cannot be same
Account Error	AC03	Account not found
Account Error	AC04	Invalid account ID
Date Error	DT01	Invalid date format
Syntax Error	SY01	Missing required keyword
Syntax Error	SY02	Keyword order incorrect
Syntax Error	SY03	Malformed instruction
Success	AP00	Transaction executed
Pending	AP02	Transaction scheduled
🔍 Detailed File Responsibilities
📄 src/services/parserService.js
Rules:

No regular expressions.

Must use:

.indexOf()

.substring()

.slice()

.split(" ")

.trim()

.toLowerCase()

Handle multiple spaces gracefully

Parse fields in exact order

Outputs structured object:
{
  type: "DEBIT",
  amount: 30,
  currency: "USD",
  debitAccount: "a",
  creditAccount: "b",
  executeBy: null
}

On error:
{
  error: true,
  code: "SY03",
  reason: "Malformed instruction"
}

📄 src/services/validationService.js

Validates:

1. Amount
2. Supported currency
3. Same currency between accounts
4. Account existence
5. Same account check
6. Insufficient funds
7. Account ID character rules
8. Date format correctness
9. Keyword order logic

Returns object:

{ error: true, code: "AC01", reason: "Insufficient funds" }

📄 src/services/executionService.js

Handles:

Apply debit/credit

Maintain balance_before

Determine pending vs successful

Preserve original account order

Output:

{
  updatedAccounts,
  status: "successful",
  code: "AP00",
  reason: "Transaction executed successfully"
}

📄 src/utils/dateUtil.js

Provides:

isValidDate("2026-09-20")

compareDateUTC("2026-09-20") → "future" or "pastOrToday"

Uses only UTC dates.

📄 src/utils/responseUtil.js

Builds final response exactly matching required output schema.

🔗 API Endpoint Documentation
POST /payment-instructions
Request Body:
{
  "accounts": [
    { "id": "a", "balance": 230, "currency": "USD" },
    { "id": "b", "balance": 300, "currency": "USD" }
  ],
  "instruction": "DEBIT 30 USD FROM ACCOUNT a FOR CREDIT TO ACCOUNT b"
}

Success Response
{
  "type": "DEBIT",
  "amount": 30,
  "currency": "USD",
  "debit_account": "a",
  "credit_account": "b",
  "execute_by": null,
  "status": "successful",
  "status_reason": "Transaction executed successfully",
  "status_code": "AP00",
  "accounts": [
    {
      "id": "a",
      "balance": 200,
      "balance_before": 230,
      "currency": "USD"
    },
    {
      "id": "b",
      "balance": 330,
      "balance_before": 300,
      "currency": "USD"
    }
  ]
}

Error Response (Example)
{
  "type": "DEBIT",
  "amount": 30,
  "currency": "EUR",
  "debit_account": "a",
  "credit_account": "b",
  "execute_by": null,
  "status": "failed",
  "status_reason": "Unsupported currency. Only NGN, USD, GBP, and GHS are supported",
  "status_code": "CU02",
  "accounts": [
    {
      "id": "a",
      "balance": 230,
      "balance_before": 230,
      "currency": "USD"
    },
    {
      "id": "b",
      "balance": 300,
      "balance_before": 300,
      "currency": "USD"
    }
  ]
}

🧪 Test Cases

All test cases from the assessment are included.
They are present as separate .test.js files:

Valid debit execution

Valid credit format

Case-insensitive keywords

Future date = pending

Past date = execute

Currency mismatch

Insufficient funds

Unsupported currency

Same account

Negative amount

Account not found

Decimal amount

Malformed instruction

Tests follow structure:

describe("Parser Tests", () => {
  it("should parse DEBIT format", () => {});
  it("should detect invalid amount", () => {});
});

🚀 Deployment (Render / Heroku)
Render:

Create a new Web Service

Select GitHub repo

Set build command:

npm install


Start command:

node server.js

Heroku:
heroku create
git push heroku main
heroku open


Test via:

POST https://your-app.onrender.com/payment-instructions

🧩 AI Collaboration Guidelines

To ensure AI tools modify code safely:

1. Always preserve layered architecture
2. Avoid mixing parsing and validation
3. Maintain strict “no regex” rule in parser
4. Ensure ResponseUtil remains the single source of final JSON format
5. When adding features, create new services, do not extend existing ones too much
6. Always run tests before committing
📘 Conclusion

This project provides a clean, scalable, professional financial instruction engine following all assessment rules, with a future-proof structure ideal for human + AI collaboration.