# Smart Contracts

NEAR smart contracts are written in Rust, compiled to WebAssembly, and deployed to accounts on the network. This guide covers contract anatomy, state management, and development patterns using `near-sdk` v5.x.

## Contract Anatomy

A NEAR contract has three parts:

1. **State struct** — data stored on-chain (decorated with `#[near(contract_state)]`)
2. **Methods** — functions that read or modify state
3. **Serialization** — how data moves between the contract and callers

### Minimal Contract

```rust
// See src/contracts/hello-near/src/lib.rs
use near_sdk::near;

#[near(contract_state)]
#[derive(Default)]
pub struct HelloNear {
    greeting: String,
}

#[near]
impl HelloNear {
    // View method — read-only, no gas cost for caller
    pub fn get_greeting(&self) -> &str {
        &self.greeting
    }

    // Change method — modifies state, costs gas
    pub fn set_greeting(&mut self, greeting: String) {
        near_sdk::env::log_str(&format!("Greeting changed to: {greeting}"));
        self.greeting = greeting;
    }
}
```

### Key Macros

| Macro | Purpose |
|-------|---------|
| `#[near(contract_state)]` | Marks the main contract struct |
| `#[near]` | Marks the impl block exposing methods |
| `#[init]` | Constructor — called once at deployment |
| `#[payable]` | Method accepts attached NEAR deposit |
| `#[private]` | Only callable by the contract itself (for callbacks) |
| `#[handle_result]` | Method returns `Result<T, E>` instead of panicking |

## State Management

### Basic State

For contracts with small state (< 100 entries), use standard Rust types:

```rust
#[near(contract_state)]
pub struct Counter {
    count: i64,
}
```

### SDK Collections

For larger datasets, use `near_sdk::store` collections that load data lazily:

```rust
// See src/contracts/counter/src/lib.rs
use near_sdk::store::LookupMap;

#[near(contract_state)]
pub struct Registry {
    records: LookupMap<String, String>,
}
```

**Collection reference:**

| Collection | Iterable | Use Case |
|------------|----------|----------|
| `LookupMap` | No | Fast key-value, no iteration needed |
| `LookupSet` | No | Fast membership checks |
| `IterableMap` | Yes | Key-value with iteration |
| `IterableSet` | Yes | Set with iteration |
| `Vector` | Yes | Ordered list with index access |
| `TreeMap` | Yes | Sorted key-value with range queries |

Each collection needs a unique byte prefix to avoid storage collisions:

```rust
impl Default for Registry {
    fn default() -> Self {
        Self {
            records: LookupMap::new(b"r"),
        }
    }
}
```

## Initialization

Use `#[init]` for contracts that need constructor arguments:

```rust
#[near(contract_state)]
#[derive(PanicOnDefault)] // prevents accidental use without init
pub struct Token {
    owner_id: AccountId,
    total_supply: u128,
}

#[near]
impl Token {
    #[init]
    pub fn new(owner_id: AccountId, total_supply: u128) -> Self {
        Self { owner_id, total_supply }
    }
}
```

## Working with NEAR Tokens

```rust
use near_sdk::{env, near, NearToken};

#[near]
impl Contract {
    #[payable]
    pub fn deposit(&mut self) {
        let deposit = env::attached_deposit();
        require!(deposit >= NearToken::from_millinear(100), "Minimum deposit is 0.1 NEAR");
        // Process deposit...
    }

    pub fn transfer(&mut self, receiver: AccountId, amount: NearToken) {
        require!(env::predecessor_account_id() == self.owner, "Unauthorized");
        Promise::new(receiver).transfer(amount);
    }
}
```

## Environment Functions

Access blockchain context through `near_sdk::env`:

```rust
env::predecessor_account_id()  // Who called this method
env::current_account_id()      // This contract's account
env::attached_deposit()        // NEAR attached to the call
env::prepaid_gas()             // Gas budget for this call
env::used_gas()                // Gas consumed so far
env::block_timestamp()         // Current block timestamp (nanoseconds)
env::block_height()            // Current block height
env::signer_account_id()       // Original transaction signer
env::log_str("message")        // Emit a log message
```

## Security Essentials

### Access Control

Always verify the caller:

```rust
pub fn admin_only(&mut self) {
    require!(
        env::predecessor_account_id() == self.owner,
        "Only the owner can call this method"
    );
}
```

### Deposit Validation

Validate attached deposits for payable methods:

```rust
#[payable]
pub fn purchase(&mut self, item_id: String) {
    let deposit = env::attached_deposit();
    let price = self.prices.get(&item_id).expect("Item not found");
    require!(deposit >= *price, "Insufficient deposit");
}
```

### State-Before-External-Call

Update state before making cross-contract calls to prevent reentrancy:

```rust
pub fn withdraw(&mut self, amount: NearToken) -> Promise {
    let balance = self.balances.get(&env::predecessor_account_id()).unwrap_or(&NearToken::from_near(0));
    require!(*balance >= amount, "Insufficient balance");

    // Update state FIRST
    self.balances.insert(env::predecessor_account_id(), &(*balance - amount));

    // Then make the external call
    Promise::new(env::predecessor_account_id()).transfer(amount)
}
```

## Building and Deploying

```bash
# Create a new contract project
cargo near new my-contract

# Build (debug)
cargo near build

# Build (release, optimized)
cargo near build --release

# Deploy to testnet
cargo near deploy my-contract.testnet without-init-call \
  network-config testnet sign-with-keychain send

# Deploy with initialization
cargo near deploy my-contract.testnet \
  call-function 'new' '{"owner_id": "alice.testnet"}' \
  --prepaid-gas '30 Tgas' --attached-deposit '0 NEAR' \
  network-config testnet sign-with-keychain send
```

## Storage Costs

Contracts pay for their own storage on NEAR:

| Amount | Storage |
|--------|---------|
| 0.01 NEAR | ~1 KB |
| 0.1 NEAR | ~10 KB |
| 1 NEAR | ~100 KB |

## Code Examples

- **[hello-near](../src/contracts/hello-near/)** — Simple greeting contract
- **[counter](../src/contracts/counter/)** — State management with collections
- **[cross-contract](../src/contracts/cross-contract/)** — Cross-contract call patterns

## Next Steps

Continue to [Client Integration](./05-client-integration.md) to learn how to interact with contracts from TypeScript.
