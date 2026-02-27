# NEAR Web3 Development Guide — Deliverable

A comprehensive, cookbook-style guide for building on NEAR Protocol. Covers the full developer journey from environment setup to mainnet deployment with executable TypeScript and Rust examples.

## What's Included

### 8 Documentation Guides (`docs/`)

1. **Getting Started** — Environment setup, Rust/Node.js toolchain, testnet account creation
2. **Accounts and Keys** — NEAR account model, named vs implicit accounts, access key system (full-access + function-call keys), seed phrases
3. **Transactions** — Transaction anatomy, NEAR transfers, function calls, batch actions, concurrent transactions, gas model
4. **Smart Contracts** — Rust contract development with near-sdk v5.x: contract anatomy, state management, SDK collections, initialization, security patterns
5. **Client Integration** — TypeScript patterns with near-api-js v5+: providers, typed contracts with ABI, token operations, NEP-413 authentication, error handling
6. **Cross-Contract Calls** — Promise API, callback patterns with `#[private]`, gas splitting, promise combinators (`then`/`and`), common pitfalls
7. **Testing** — Unit tests with VMContextBuilder, sandbox integration tests with near-sandbox, TypeScript client tests with vitest
8. **Deployment** — Testnet/mainnet deployment, state migration, versioned state pattern, DAO-controlled upgrades, security hardening

### TypeScript Code Examples (`src/`)

- **accounts/** — Account creation (implicit + named), access key management, balance queries
- **transactions/** — NEAR transfers, FT transfers, batch actions, manual signing, NEP-413 message signing
- **utils/** — NEAR/yoctoNEAR conversion utilities, gas estimation and formatting helpers

### Rust Smart Contracts (`src/contracts/`)

- **hello-near** — Simple greeting contract (get/set pattern, view vs change methods)
- **counter** — State management with LookupMap, access control, payable methods, deposit validation
- **cross-contract** — Cross-contract calls via Promise API, `#[private]` callbacks, chained promise patterns

### Test Suite (`tests/`)

- **accounts.test.ts** — Key generation, seed phrases, NEAR unit conversions, format utilities
- **transactions.test.ts** — Gas conversions, constants, formatting, splitting, action construction
- **contracts.test.ts** — Contract interface validation, gas estimation, deposit validation, provider config

## Technical Stack

- **near-api-js v5+** — Latest TypeScript/JavaScript library for NEAR
- **near-sdk v5.6** — Modern Rust SDK with `#[near(contract_state)]` macro syntax
- **Vitest** — TypeScript test runner
- **cargo test** — Rust unit tests embedded in each contract

## File Count

27 files across docs, src, tests, and config — complete deliverable with no TODOs or placeholders.
