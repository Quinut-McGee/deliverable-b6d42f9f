# NEAR Web3 Development Guide

A comprehensive, cookbook-style guide for building on NEAR Protocol. Covers the full developer journey — from environment setup to mainnet deployment — with executable TypeScript and Rust examples.

## Quick Start

```bash
# Clone and install
git clone <this-repo>
cd near-web3-dev-guide
npm install

# Run tests
npm test

# Build TypeScript
npm run build
```

## Documentation

Start with the guides in `docs/`, designed as a progressive learning path:

| # | Guide | What You'll Learn |
|---|-------|-------------------|
| 1 | [Getting Started](docs/01-getting-started.md) | Environment setup, toolchain installation, testnet account creation |
| 2 | [Accounts and Keys](docs/02-accounts-and-keys.md) | NEAR account model, access keys, key management patterns |
| 3 | [Transactions](docs/03-transactions.md) | Transaction construction, signing, batch operations, gas |
| 4 | [Smart Contracts](docs/04-smart-contracts.md) | Rust contract development with near-sdk v5.x |
| 5 | [Client Integration](docs/05-client-integration.md) | TypeScript patterns with near-api-js v5+ |
| 6 | [Cross-Contract Calls](docs/06-cross-contract-calls.md) | Promise API, callbacks, gas management |
| 7 | [Testing](docs/07-testing.md) | Unit tests, sandbox integration tests, client tests |
| 8 | [Deployment](docs/08-deployment.md) | Testnet/mainnet deployment, upgrades, security hardening |

## Code Examples

### TypeScript (near-api-js)

| File | Description |
|------|-------------|
| [src/accounts/create-account.ts](src/accounts/create-account.ts) | Create implicit and named accounts |
| [src/accounts/access-keys.ts](src/accounts/access-keys.ts) | Full-access and function-call key management |
| [src/accounts/account-info.ts](src/accounts/account-info.ts) | Query account state and balances |
| [src/transactions/transfer.ts](src/transactions/transfer.ts) | NEAR and fungible token transfers |
| [src/transactions/batch-actions.ts](src/transactions/batch-actions.ts) | Multi-action atomic transactions |
| [src/transactions/sign-verify.ts](src/transactions/sign-verify.ts) | Manual signing and NEP-413 authentication |
| [src/utils/format-near.ts](src/utils/format-near.ts) | NEAR/yoctoNEAR conversion utilities |
| [src/utils/gas-helpers.ts](src/utils/gas-helpers.ts) | Gas estimation and formatting helpers |

### Rust Smart Contracts (near-sdk)

| Contract | Description |
|----------|-------------|
| [src/contracts/hello-near/](src/contracts/hello-near/) | Simple greeting contract — the "Hello World" of NEAR |
| [src/contracts/counter/](src/contracts/counter/) | State management with SDK collections, access control |
| [src/contracts/cross-contract/](src/contracts/cross-contract/) | Cross-contract calls with Promise API and callbacks |

### Tests

| File | Description |
|------|-------------|
| [tests/accounts.test.ts](tests/accounts.test.ts) | Key generation, seed phrases, unit conversions |
| [tests/transactions.test.ts](tests/transactions.test.ts) | Gas helpers, actions, transaction patterns |
| [tests/contracts.test.ts](tests/contracts.test.ts) | Contract interfaces, gas estimation, deposits |

## Technology Stack

- **TypeScript** — Client-side examples using [near-api-js](https://github.com/near/near-api-js) v5+
- **Rust** — Smart contracts using [near-sdk](https://docs.rs/near-sdk) v5.x
- **Vitest** — TypeScript test runner
- **cargo test** — Rust unit tests built into each contract

## Network Endpoints

| Network | RPC URL |
|---------|---------|
| Testnet | `https://rpc.testnet.near.org` |
| Testnet (FastNEAR) | `https://test.rpc.fastnear.com` |
| Mainnet | `https://rpc.mainnet.near.org` |
| Mainnet (FastNEAR) | `https://free.rpc.fastnear.com` |

## Resources

- [NEAR Documentation](https://docs.near.org)
- [near-api-js GitHub](https://github.com/near/near-api-js)
- [NEAR SDK Rust Docs](https://docs.rs/near-sdk)
- [NEAR Examples](https://github.com/near-examples)
- [NEAR Enhancement Proposals](https://github.com/near/NEPs)

## License

MIT
