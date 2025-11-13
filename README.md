# Payment Instruction Parser & Executor  
### Node.js • Express • Financial Engine • Zero-Regex Parser

A modular, predictable, and fully testable **payment instruction processing engine** that parses natural-language-like instructions, validates them using accounting rules, and executes or schedules the resulting transaction.

Built for clarity, correctness, and safe long-term collaboration.

---

## ✨ Highlights

- ✔️ Natural-language-like instruction parsing  
- ✔️ Zero-regex parser (string operations only)  
- ✔️ Strict accounting/validation rules  
- ✔️ Date-based execution & scheduling  
- ✔️ Complete financial error code framework  
- ✔️ Clean multi-layer architecture  
- ✔️ Fully tested (Mocha + Chai)  
- ✔️ Deployment-ready (Render / Heroku)  

---

## 📦 Project Structure

```
backend-assessment/
│
├── src/
│   ├── routes/                # Route definitions
│   ├── controllers/           # Request handlers
│   ├── services/              # Parser, validation, execution
│   ├── utils/                 # Date + response helpers
│   ├── middleware/            # Error handling
│   └── app.js                 # Express configuration
│
├── tests/                     # Parser, validation, execution tests
├── server.js
├── package.json
└── README.md
```

---

## 🔄 Processing Flow

```
Incoming Request
       ↓
Parser Service
       ↓
Validation Service
       ↓
Execution Service
       ↓
Response Formatter
       ↓
Final API Output
```

Each layer has a single responsibility to guarantee predictable behavior and simplify maintenance.

---

## 🧾 Supported Instruction Formats

### DEBIT Format
```
DEBIT [amount] [currency] FROM ACCOUNT [A]
FOR CREDIT TO ACCOUNT [B] [ON date]
```

### CREDIT Format
```
CREDIT [amount] [currency] TO ACCOUNT [B]
FOR DEBIT FROM ACCOUNT [A] [ON date]
```

Both ultimately represent:

```
A (debit) → B (credit)
```

---

## 💱 Supported Currencies

- NGN  
- USD  
- GBP  
- GHS  

Always returned in uppercase.

---

## 🕒 Execution Rules

| Rule | Action |
|------|--------|
| No date provided | Execute immediately |
| Date ≤ today | Execute immediately |
| Date > today | Schedule as pending (AP02), no balance changes |

---

## ❗ Error Codes

| Category | Code | Meaning |
|----------|------|---------|
| Amount | AM01 | Amount must be a positive integer |
| Currency | CU01 | Currency mismatch |
| Currency | CU02 | Unsupported currency |
| Account | AC01 | Insufficient funds |
| Account | AC02 | Debit and credit accounts cannot be the same |
| Account | AC03 | Account not found |
| Account | AC04 | Invalid account ID |
| Date | DT01 | Invalid date format |
| Syntax | SY01 | Missing keyword |
| Syntax | SY02 | Keywords in incorrect order |
| Syntax | SY03 | Malformed instruction |
| Success | AP00 | Executed |
| Pending | AP02 | Scheduled for future |

---

## 🛠 Core Services

### parserService.js  
- Zero regex  
- Uses only `.split()`, `.trim()`, `.slice()`, `.indexOf()`  
- Normalizes spacing  
- Extracts: type, amount, currency, debitAccount, creditAccount, executeBy  

### validationService.js  
Business rules include:
- Amount > 0
- Valid currencies
- Account existence
- Currency consistency
- Insufficient funds
- Account ID rules
- Keyword order correctness
- ISO date format

### executionService.js  
- Applies debit & credit  
- Tracks `balance_before`  
- Determines **successful** vs **pending**  
- Returns updated accounts

### dateUtil.js  
- Validates ISO dates  
- Uses UTC for all comparisons  
- Distinguishes past/today/future dates  

### responseUtil.js  
- Single source of final API response shape  
- Ensures consistent formatting  

---

## 🌐 API Endpoint

### POST `/payment-instructions`

#### Example Request

```json
{
  "accounts": [
    { "id": "a", "balance": 230, "currency": "USD" },
    { "id": "b", "balance": 300, "currency": "USD" }
  ],
  "instruction": "DEBIT 30 USD FROM ACCOUNT a FOR CREDIT TO ACCOUNT b"
}
```

#### Success Example

```json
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
```

---

## 🧪 Test Coverage

Covers:

- Valid debit & credit flows  
- Future-date pending logic  
- Currency mismatches  
- Insufficient funds  
- Unsupported currencies  
- Negative/decimal amounts  
- Missing keywords  
- Incorrect keyword ordering  
- Malformed instructions  
- Parser, validation, and execution layers tested individually  

---

## 🚀 Deployment

### Render

**Build**
```
npm install
```

**Start**
```
node server.js
```

### Heroku
```
heroku create
git push heroku main
heroku open
```

---

## 🔗 Live API

```
POST https://nodejs-payment-parser-assessment.onrender.com/
```

---

## 📘 Collaboration Guidelines

To maintain project stability and predictability:

1. Keep parsing, validation, and execution logic in separate files.  
2. Do not use regex in the parser.  
3. Add new features via new service files if possible.  
4. Maintain consistent error code formatting.  
5. Keep ResponseUtil as the only source for final response structure.  
6. Maintain one responsibility per file.  
7. Run tests before committing any changes.  
8. Preserve the order and format of all output fields.  

---

## 📚 Summary

This project provides a clean, modular, and reliable financial instruction processing engine.  
With its layered design, strict validation rules, predictable execution model, and complete test suite, it is ready for extension, scaling, or integration into a larger financial platform.
