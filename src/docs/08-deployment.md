# Deployment

This guide covers deploying your NEAR contracts and applications to testnet and mainnet, including security considerations, upgrade strategies, and production best practices.

## Deployment Checklist

Before deploying to mainnet:

- [ ] All tests pass (`cargo test` and integration tests)
- [ ] Code reviewed for security vulnerabilities
- [ ] `overflow-checks = true` in `Cargo.toml` release profile
- [ ] Access control verified on all sensitive methods
- [ ] Callbacks marked with `#[private]`
- [ ] Deposit validation on all `#[payable]` methods
- [ ] State-before-external-call pattern for cross-contract calls
- [ ] Gas allocations tested with realistic loads
- [ ] Storage costs estimated and funded

## Testnet Deployment

### Create a Testnet Account

```bash
near account create-account sponsor-by-faucet-service \
  my-contract.testnet \
  autogenerate-new-keypair save-to-keychain \
  network-config testnet create
```

### Build and Deploy

```bash
# Build optimized WASM
cargo near build --release

# Deploy without initialization
cargo near deploy my-contract.testnet \
  without-init-call \
  network-config testnet sign-with-keychain send

# Deploy with initialization
cargo near deploy my-contract.testnet \
  call-function 'new' '{"owner_id": "alice.testnet"}' \
  --prepaid-gas '30 Tgas' --attached-deposit '0 NEAR' \
  network-config testnet sign-with-keychain send
```

### Verify Deployment

```bash
# Call a view method
near contract call-function as-read-only \
  my-contract.testnet get_greeting json-args '{}' \
  network-config testnet now

# Check account state
near account view-account-summary my-contract.testnet \
  network-config testnet now
```

## Mainnet Deployment

### Create a Mainnet Account

Mainnet accounts require a funding source (wallet, exchange, etc.):

```bash
near account create-account fund-myself \
  my-contract.near '1 NEAR' \
  autogenerate-new-keypair save-to-keychain \
  sign-as my-account.near \
  network-config mainnet sign-with-keychain send
```

### Deploy to Mainnet

```bash
cargo near deploy my-contract.near \
  without-init-call \
  network-config mainnet sign-with-keychain send
```

## Upgrade Strategies

### Simple Redeployment

If your state struct hasn't changed, you can redeploy directly:

```bash
cargo near deploy my-contract.testnet \
  without-init-call \
  network-config testnet sign-with-keychain send
```

### State Migration

When your contract state changes between versions, implement a migration:

```rust
use near_sdk::{near, env};

// Old state
#[near(contract_state)]
pub struct ContractV1 {
    greeting: String,
}

// New state
#[near(contract_state)]
pub struct ContractV2 {
    greeting: String,
    greet_count: u64,
}

#[near]
impl ContractV2 {
    #[init(ignore_state)]
    pub fn migrate() -> Self {
        let old: ContractV1 = env::state_read().expect("Failed to read old state");
        Self {
            greeting: old.greeting,
            greet_count: 0,
        }
    }
}
```

Deploy and call the migration:

```bash
cargo near deploy my-contract.testnet \
  call-function 'migrate' '{}' \
  --prepaid-gas '100 Tgas' --attached-deposit '0 NEAR' \
  network-config testnet sign-with-keychain send
```

### Versioned State Pattern

For contracts that evolve frequently, use an enum to version state:

```rust
#[derive(BorshSerialize, BorshDeserialize)]
pub enum ContractState {
    V1(ContractV1),
    V2(ContractV2),
}

impl ContractState {
    pub fn migrate(self) -> ContractV2 {
        match self {
            ContractState::V1(v1) => ContractV2 {
                greeting: v1.greeting,
                greet_count: 0,
            },
            ContractState::V2(v2) => v2,
        }
    }
}
```

## Security Hardening for Production

### Lock Down the Contract

After deployment, remove the deploy key to make the contract immutable:

```bash
# Remove full-access key (makes contract non-upgradeable)
near account delete-key my-contract.near 'ed25519:...' \
  network-config mainnet sign-with-keychain send
```

### DAO-Controlled Upgrades

For upgradeable contracts, use a multisig or DAO instead of a single key:

```rust
pub fn upgrade(&self, code: Vec<u8>) {
    // Verify caller is the DAO
    require!(
        env::predecessor_account_id() == self.dao_id,
        "Only the DAO can upgrade this contract"
    );
    Promise::new(env::current_account_id()).deploy_contract(code);
}
```

### Function-Call Access Keys for Services

Deploy service keys with limited permissions:

```bash
near account add-key my-contract.near \
  grant-function-call-access \
  --allowance '1 NEAR' \
  --receiver-account-id my-contract.near \
  --method-names 'process_request' \
  use-manually-provided-public-key 'ed25519:...' \
  network-config mainnet sign-with-keychain send
```

## Monitoring

### On-Chain State

```bash
# View account balance and storage
near account view-account-summary my-contract.near \
  network-config mainnet now

# View contract state (raw)
near contract view-storage my-contract.near all \
  network-config mainnet now
```

### From TypeScript

```typescript
import { JsonRpcProvider } from "near-api-js";

const provider = new JsonRpcProvider({ url: "https://free.rpc.fastnear.com" });

// Monitor account balance
const state = await provider.viewAccount({ accountId: "my-contract.near" });
console.log("Balance:", state.amount);
console.log("Storage:", state.storage_usage, "bytes");
```

## Cost Estimation

| Resource | Cost |
|----------|------|
| Account creation | 0.00182 NEAR |
| Deploy 100 KB contract | ~1 NEAR storage |
| Function call (simple) | ~0.0001 NEAR gas |
| Storage per byte | 0.00001 NEAR |

## Production Tips

1. **Start on testnet** — test everything thoroughly before mainnet
2. **Budget for storage** — ensure the contract account has enough NEAR for storage
3. **Monitor gas usage** — set appropriate gas limits based on testing
4. **Plan for upgrades** — use state versioning from the start
5. **Secure keys** — use hardware wallets or multisig for mainnet deploy keys
6. **Log events** — use NEP-297 structured events for indexing and monitoring
7. **Rate limit** — implement minimum deposit checks to prevent spam

## Summary

You now have the complete toolkit for NEAR development:

1. **Environment setup** — Rust, cargo-near, near-cli, near-api-js
2. **Account model** — named accounts, access keys, key management
3. **Transactions** — transfers, function calls, batch actions
4. **Smart contracts** — Rust development with near-sdk
5. **Client integration** — TypeScript patterns with near-api-js
6. **Cross-contract calls** — Promise API, callbacks, gas management
7. **Testing** — unit tests, sandbox integration tests, client tests
8. **Deployment** — testnet/mainnet deployment and upgrades

Happy building on NEAR!
