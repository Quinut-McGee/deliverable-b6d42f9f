# Client Integration

This guide covers how to interact with NEAR contracts from TypeScript using `near-api-js` v5+. You'll learn provider setup, account management, contract calls, and frontend patterns.

## Provider Setup

The provider is your connection to the NEAR RPC:

```typescript
import { JsonRpcProvider, FailoverRpcProvider } from "near-api-js";

// Single provider
const provider = new JsonRpcProvider({ url: "https://test.rpc.fastnear.com" });

// Failover provider — automatically switches on failure
const provider = new FailoverRpcProvider([
  new JsonRpcProvider({ url: "https://rpc.mainnet.near.org" }),
  new JsonRpcProvider({ url: "https://free.rpc.fastnear.com" }),
]);
```

## Read-Only Queries

View calls don't require signing — use the provider directly:

```typescript
// Query account state
const state = await provider.viewAccount({ accountId: "alice.near" });

// Call a view method on a contract
const greeting = await provider.callFunction({
  contractId: "hello.near-examples.testnet",
  method: "get_greeting",
  args: {},
});

// Query the latest block
const block = await provider.viewBlock({ finality: "final" });
```

## Authenticated Calls

For state-changing operations, create an Account with a signer:

```typescript
import { Account, KeyPairString } from "near-api-js";
import { nearToYocto, teraToGas } from "near-api-js";

const account = new Account(
  "alice.testnet",
  provider,
  "ed25519:5Fg2..." as KeyPairString,
);

await account.callFunction({
  contractId: "hello.near-examples.testnet",
  methodName: "set_greeting",
  args: { greeting: "Hello from TypeScript!" },
  gas: teraToGas("30"),
  deposit: nearToYocto("0"),
});
```

## Typed Contracts with ABI

For type-safe contract interactions, use the Contract class with an ABI definition:

```typescript
import { Contract, AbiRoot } from "near-api-js";

const abi = {
  schema_version: "0.4.0",
  metadata: {},
  body: {
    functions: [
      {
        name: "get_greeting",
        kind: "view",
        result: {
          serialization_type: "json",
          type_schema: { type: "string" },
        },
      },
      {
        name: "set_greeting",
        kind: "call",
        params: {
          serialization_type: "json",
          args: [{ name: "greeting", type_schema: { type: "string" } }],
        },
      },
    ],
    root_schema: {},
  },
} as const satisfies AbiRoot;

const contract = new Contract({
  contractId: "hello.near-examples.testnet",
  provider,
  abi,
});

// Typed view call — return type inferred from ABI
const greeting = await contract.view.get_greeting();

// Typed change call — argument types inferred from ABI
await contract.call.set_greeting({
  account,
  args: { greeting: "Hello!" },
});
```

## Untyped Contract Calls

When you don't have an ABI, specify types with generics:

```typescript
const contract = new Contract({
  contractId: "hello.near-examples.testnet",
  provider,
});

const greeting = await contract.view.get_greeting<string>({ args: {} });
await contract.call.set_greeting<void>({
  account,
  args: { greeting: "Hello!" },
});
```

## Token Operations

### NEAR Transfers

```typescript
import { NEAR } from "near-api-js/tokens";

await account.transfer({
  receiverId: "bob.testnet",
  amount: NEAR.toUnits("1.5"),
  token: NEAR,
});
```

### Fungible Token Transfers

```typescript
import { FungibleToken } from "near-api-js/tokens";
import { USDT } from "near-api-js/tokens/testnet";

// Check balance
const balance = await account.getBalance(USDT);

// Transfer
await account.transfer({
  receiverId: "bob.testnet",
  amount: USDT.toUnits("10"),
  token: USDT,
});

// Custom FT
const REF = new FungibleToken("ref.fakes.testnet", {
  decimals: 18,
  symbol: "REF",
  name: "REF Token",
});
```

### Storage Registration

NEP-141 tokens require receiver registration before transfers:

```typescript
await USDT.registerAccount({
  accountIdToRegister: "bob.testnet",
  fundingAccount: account,
});
```

## Unit Conversion

```typescript
import { nearToYocto, yoctoToNear, teraToGas, gigaToGas } from "near-api-js";
import { NEAR } from "near-api-js/tokens";

// NEAR to yoctoNEAR
nearToYocto("1.5");          // "1500000000000000000000000"
NEAR.toUnits("1.5");         // 1500000000000000000000000n

// yoctoNEAR to NEAR
yoctoToNear("1500000000000000000000000"); // "1.5"
NEAR.toDecimal("1500000000000000000000000"); // "1.5"

// Gas units
teraToGas("30");             // 30 TGas
gigaToGas("5");              // 5 GGas
```

## NEP-413 Message Signing

Sign messages for off-chain authentication without a blockchain transaction:

```typescript
import { signMessage, verifyMessage } from "near-api-js/nep413";

const signed = await signMessage({
  signerAccount: account,
  payload: {
    message: "Authenticate to MyApp",
    recipient: "myapp.near",
    nonce: crypto.getRandomValues(new Uint8Array(32)),
  },
});

// Verify on the server
await verifyMessage({
  signerAccountId: account.accountId,
  signerPublicKey: keyPair.getPublicKey(),
  signature: signed.signature,
  payload: signed.payload,
  provider,
});
```

## Error Handling Patterns

```typescript
import {
  AccountDoesNotExistActionError,
  ContractMethodNotFoundError,
  RpcError,
} from "near-api-js/rpc-errors";

try {
  await account.callFunction({
    contractId: "contract.testnet",
    methodName: "nonexistent_method",
    args: {},
    gas: teraToGas("30"),
    deposit: nearToYocto("0"),
  });
} catch (error) {
  if (error instanceof ContractMethodNotFoundError) {
    console.error("Method does not exist on this contract");
  } else if (error instanceof RpcError) {
    console.error("RPC error:", error.message);
  }
}
```

## Code Examples

- **[format-near.ts](../src/utils/format-near.ts)** — NEAR/yoctoNEAR conversion utilities
- **[gas-helpers.ts](../src/utils/gas-helpers.ts)** — Gas estimation and formatting
- **[account-info.ts](../src/accounts/account-info.ts)** — Querying account state

## Next Steps

Continue to [Cross-Contract Calls](./06-cross-contract-calls.md) to learn how contracts compose with each other.
