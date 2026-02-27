# Getting Started with NEAR Protocol

This guide walks you through setting up your development environment, creating a testnet account, and deploying your first smart contract.

## Prerequisites

Before you begin, ensure you have:

- **Node.js** v20+ — [Download](https://nodejs.org)
- **Rust** (latest stable) — for smart contract development
- **Git** — for version control

## Install the NEAR Toolchain

### 1. Install Rust and the WASM Target

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

# Add the WebAssembly compilation target
rustup target add wasm32-unknown-unknown
```

### 2. Install cargo-near

`cargo-near` handles building, deploying, and managing NEAR contracts:

```bash
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/near/cargo-near/releases/latest/download/cargo-near-installer.sh | sh
```

### 3. Install near-cli-rs

The NEAR CLI lets you interact with the network from your terminal:

```bash
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/near/near-cli-rs/releases/latest/download/near-cli-rs-installer.sh | sh
```

### 4. Install Node.js Dependencies

For TypeScript client-side development:

```bash
npm install near-api-js
```

## Create a Testnet Account

NEAR testnet accounts are free. Create one using the CLI:

```bash
near account create-account sponsor-by-faucet-service \
  your-name.testnet \
  autogenerate-new-keypair save-to-keychain \
  network-config testnet create
```

This creates an account funded with testnet NEAR tokens for development.

## Your First Smart Contract

### Create a New Project

```bash
cargo near new hello-near
cd hello-near
```

This generates a complete project with `Cargo.toml`, `src/lib.rs`, and integration tests.

### Build

```bash
cargo near build
```

### Deploy to Testnet

```bash
cargo near deploy your-name.testnet \
  without-init-call \
  network-config testnet \
  sign-with-keychain send
```

## Your First Client Application

Create a TypeScript file that interacts with the deployed contract:

```typescript
// See src/accounts/account-info.ts for a complete example
import { Account, JsonRpcProvider } from "near-api-js";

const provider = new JsonRpcProvider({ url: "https://test.rpc.fastnear.com" });

const state = await provider.viewAccount({ accountId: "your-name.testnet" });
console.log("Account state:", state);
```

## Network Endpoints

| Network | RPC URL |
|---------|---------|
| Testnet | `https://rpc.testnet.near.org` |
| Testnet (FastNEAR) | `https://test.rpc.fastnear.com` |
| Mainnet | `https://rpc.mainnet.near.org` |
| Mainnet (FastNEAR) | `https://free.rpc.fastnear.com` |

## Project Structure

This guide is organized as a progressive learning path:

1. **[Accounts and Keys](./02-accounts-and-keys.md)** — NEAR's unique account model
2. **[Transactions](./03-transactions.md)** — Building and sending transactions
3. **[Smart Contracts](./04-smart-contracts.md)** — Writing contracts in Rust
4. **[Client Integration](./05-client-integration.md)** — Frontend patterns with near-api-js
5. **[Cross-Contract Calls](./06-cross-contract-calls.md)** — Composing contracts
6. **[Testing](./07-testing.md)** — Testing strategies
7. **[Deployment](./08-deployment.md)** — Production deployment

Each guide includes conceptual explanations paired with executable code examples in the `src/` directory.

## Next Steps

Continue to [Accounts and Keys](./02-accounts-and-keys.md) to learn about NEAR's account model.
