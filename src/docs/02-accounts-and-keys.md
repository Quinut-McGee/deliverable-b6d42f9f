# Accounts and Keys

NEAR uses a human-readable account model that differs from address-based chains like Ethereum. This guide covers account creation, the access key system, and key management patterns.

## The NEAR Account Model

Every NEAR account has:

- A **human-readable name** (e.g., `alice.testnet`, `app.near`)
- One or more **access keys** that authorize actions
- An optional **smart contract** deployed to it
- A **balance** in NEAR tokens

### Named vs. Implicit Accounts

**Named accounts** use readable identifiers like `alice.near`. They are created through a transaction from an existing account (or a registrar for top-level accounts).

**Implicit accounts** are derived from a public key — a 64-character hex string. They come into existence when they first receive NEAR:

```typescript
// See src/accounts/create-account.ts for full examples
import { KeyPair } from "near-api-js";
import { keyToImplicitAddress } from "near-api-js";

const keyPair = KeyPair.fromRandom();
const implicitId = keyToImplicitAddress(keyPair.getPublicKey());
// e.g., "a1b2c3d4e5f6..."
```

### Sub-Accounts

Any account can create sub-accounts under its namespace:

- `alice.near` can create `app.alice.near`
- `app.alice.near` can create `v2.app.alice.near`

Sub-accounts are independent — the parent has no special permissions after creation.

## Access Keys

NEAR's access key system is one of its most powerful features. Each account can hold multiple keys, each with different permission levels.

### Full-Access Keys

A full-access key can perform any action: transfer tokens, deploy contracts, create sub-accounts, and manage other keys.

```typescript
// Add a full-access key to your account
await account.addFullAccessKey(newKeyPair.getPublicKey());
```

### Function-Call Access Keys

Function-call keys are restricted to calling specific methods on a specific contract, with an optional allowance:

```typescript
// Add a key that can only call "set_greeting" on "contract.testnet"
await account.addFunctionCallAccessKey({
  publicKey: keyPair.getPublicKey(),
  contractId: "contract.testnet",
  methodNames: ["set_greeting"],
  allowance: nearToYocto("0.25"),
});
```

This is the foundation for NEAR's UX advantages:

- **Gasless interactions** — the app pays gas via the function-call key allowance
- **Session keys** — temporary keys scoped to specific contract methods
- **Secure dApp authorization** — users grant limited access, not full account control

## Key Management

### Generating Key Pairs

```typescript
import { KeyPair } from "near-api-js";

// Random key pair
const keyPair = KeyPair.fromRandom();
console.log("Public:", keyPair.getPublicKey().toString());
console.log("Secret:", keyPair.toString());
```

### Seed Phrases

```typescript
import { generateSeedPhrase, parseSeedPhrase } from "near-api-js/seed-phrase";

// Generate a new 12-word seed phrase
const { seedPhrase, keyPair } = generateSeedPhrase();
console.log("Seed phrase:", seedPhrase);

// Recover key pair from seed phrase
const recovered = parseSeedPhrase("word1 word2 ... word12");
```

### Querying Account Keys

```typescript
// List all access keys for an account
const keys = await provider.viewAccessKeyList({ accountId: "alice.testnet" });
for (const key of keys.keys) {
  console.log(key.public_key, key.access_key.permission);
}
```

### Deleting Keys

```typescript
// Remove a key (requires a different full-access key to sign)
await account.deleteKey("ed25519:...");
```

## Querying Account State

```typescript
// See src/accounts/account-info.ts
const state = await provider.viewAccount({ accountId: "alice.testnet" });
console.log("Balance:", state.amount);           // in yoctoNEAR
console.log("Storage used:", state.storage_usage); // in bytes

// Using the Account class for formatted balance
const account = new Account("alice.testnet", provider);
const accountState = await account.getState();
console.log("Available:", accountState.balance.available);
```

## Code Examples

- **[create-account.ts](../src/accounts/create-account.ts)** — Creating named and implicit accounts
- **[access-keys.ts](../src/accounts/access-keys.ts)** — Managing full-access and function-call keys
- **[account-info.ts](../src/accounts/account-info.ts)** — Querying account state and balances

## Next Steps

Continue to [Transactions](./03-transactions.md) to learn how to construct and send transactions.
