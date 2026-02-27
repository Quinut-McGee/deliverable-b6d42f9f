# Transactions

Transactions are how you modify state on the NEAR blockchain. This guide covers transaction construction, signing, batch operations, and common patterns.

## Transaction Anatomy

Every NEAR transaction contains:

- **Signer** — the account authorizing the transaction
- **Receiver** — the target account
- **Actions** — one or more operations to perform (transfers, function calls, etc.)
- **Public key** — which access key to use for signing
- **Nonce** — sequential number preventing replay attacks
- **Block hash** — ties the transaction to a recent block (validity window)

## Simple Transfers

The most common transaction — sending NEAR tokens:

```typescript
// See src/transactions/transfer.ts
import { Account, JsonRpcProvider, KeyPairString } from "near-api-js";
import { nearToYocto } from "near-api-js";
import { NEAR } from "near-api-js/tokens";

const provider = new JsonRpcProvider({ url: "https://test.rpc.fastnear.com" });
const account = new Account("alice.testnet", provider, "ed25519:..." as KeyPairString);

// Transfer 1 NEAR
await account.transfer({
  receiverId: "bob.testnet",
  amount: NEAR.toUnits("1"),
  token: NEAR,
});
```

## Function Calls

Call a method on a smart contract:

```typescript
// View call (read-only, no signing needed)
const result = await provider.callFunction({
  contractId: "contract.testnet",
  method: "get_greeting",
  args: {},
});

// Change call (modifies state, requires signing)
await account.callFunction({
  contractId: "contract.testnet",
  methodName: "set_greeting",
  args: { greeting: "Hello, NEAR!" },
  gas: teraToGas("30"),
  deposit: nearToYocto("0"),
});
```

## Batch Transactions

NEAR supports multiple actions in a single transaction. All actions execute atomically — if one fails, they all revert:

```typescript
// See src/transactions/batch-actions.ts
import { actions } from "near-api-js";

await account.signAndSendTransaction({
  receiverId: "contract.testnet",
  actions: [
    actions.functionCall(
      "register_user",
      { name: "Alice" },
      teraToGas("10"),
      nearToYocto("0"),
    ),
    actions.transfer(nearToYocto("0.1")),
    actions.functionCall(
      "activate_account",
      {},
      teraToGas("10"),
      nearToYocto("0"),
    ),
  ],
});
```

### Available Actions

```typescript
import { actions } from "near-api-js";

actions.createAccount();                                        // Create a sub-account
actions.transfer(amount);                                       // Send NEAR tokens
actions.deployContract(wasmBytes);                              // Deploy a contract
actions.functionCall(methodName, args, gas, deposit);           // Call a contract method
actions.addFullAccessKey(publicKey);                            // Add a full-access key
actions.addFunctionAccessKey(publicKey, contractId, methods, allowance); // Add a limited key
actions.deleteKey(publicKey);                                   // Remove an access key
actions.deleteAccount(beneficiaryId);                           // Delete account
actions.stake(amount, publicKey);                               // Stake for validation
```

## Manual Transaction Signing

For advanced use cases, you can construct and sign transactions manually:

```typescript
// See src/transactions/sign-verify.ts
import { KeyPairSigner } from "near-api-js";

const signer = KeyPairSigner.fromSecretKey(privateKey);
const account = new Account(accountId, provider);

// Create unsigned transaction
const transaction = await account.createTransaction({
  receiverId: "receiver.testnet",
  actions: [actions.transfer(nearToYocto("0.1"))],
  publicKey: await signer.getPublicKey(),
});

// Sign it
const signResult = await signer.signTransaction(transaction);

// Send the signed transaction
const result = await provider.sendTransaction(signResult.signedTransaction);
```

## Concurrent Transactions

The Account class handles nonce management for parallel transactions:

```typescript
// All three execute in parallel, nonces managed automatically
await Promise.all([
  account.transfer({ amount: nearToYocto(1), receiverId: "user1.testnet" }),
  account.transfer({ amount: nearToYocto(2), receiverId: "user2.testnet" }),
  account.transfer({ amount: nearToYocto(3), receiverId: "user3.testnet" }),
]);
```

## Gas and Fees

NEAR uses gas to meter computation. Key concepts:

| Concept | Value | Notes |
|---------|-------|-------|
| Maximum gas per transaction | 300 TGas | Hard limit |
| Typical function call | 5–30 TGas | Depends on complexity |
| Simple transfer | ~0.45 TGas | Minimal computation |
| Gas price | Dynamic | Adjusts per block |

```typescript
import { teraToGas, gigaToGas } from "near-api-js";

const gas = teraToGas("30");  // 30 TGas — good default for function calls
```

30% of gas fees are burned, and 70% go to the contract account as a reward.

## Error Handling

```typescript
import { AccountDoesNotExistActionError, RpcError } from "near-api-js/rpc-errors";

try {
  await account.transfer({
    amount: nearToYocto(0.01),
    receiverId: "nonexistent.testnet",
  });
} catch (error) {
  if (error instanceof AccountDoesNotExistActionError) {
    console.error(`Recipient ${error.accountId} does not exist`);
  } else if (error instanceof RpcError) {
    console.error("RPC error:", error.message);
  }
}
```

## Code Examples

- **[transfer.ts](../src/transactions/transfer.ts)** — NEAR token transfers
- **[batch-actions.ts](../src/transactions/batch-actions.ts)** — Multi-action transactions
- **[sign-verify.ts](../src/transactions/sign-verify.ts)** — Manual signing patterns

## Next Steps

Continue to [Smart Contracts](./04-smart-contracts.md) to learn how to write contracts in Rust.
