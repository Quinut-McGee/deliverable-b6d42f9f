# Testing

Thorough testing is critical for smart contracts — once deployed, bugs can be costly. This guide covers unit tests, sandbox integration tests, and testing best practices for NEAR development.

## Testing Strategy

| Level | Tool | What It Tests |
|-------|------|---------------|
| Unit tests | `cargo test` | Individual contract functions in isolation |
| Integration tests | `near-sandbox` + `near-api` (Rust) | Full contract interactions on a local chain |
| Client tests | `vitest` + `near-api-js` | TypeScript client-side logic |

## Unit Tests (Rust)

Unit tests run in a simulated NEAR environment. They're fast and test contract logic in isolation.

```rust
#[cfg(test)]
mod tests {
    use super::*;
    use near_sdk::test_utils::VMContextBuilder;
    use near_sdk::testing_env;

    fn get_context(predecessor: AccountId) -> VMContextBuilder {
        let mut builder = VMContextBuilder::new();
        builder.predecessor_account_id(predecessor);
        builder
    }

    #[test]
    fn test_set_and_get_greeting() {
        let alice: AccountId = "alice.testnet".parse().unwrap();
        let context = get_context(alice);
        testing_env!(context.build());

        let mut contract = HelloNear::default();
        contract.set_greeting("Hello!".to_string());
        assert_eq!(contract.get_greeting(), "Hello!");
    }

    #[test]
    fn test_default_greeting() {
        let context = get_context("bob.testnet".parse().unwrap());
        testing_env!(context.build());

        let contract = HelloNear::default();
        assert_eq!(contract.get_greeting(), "");
    }

    #[test]
    #[should_panic(expected = "Unauthorized")]
    fn test_unauthorized_access() {
        let context = get_context("attacker.testnet".parse().unwrap());
        testing_env!(context.build());

        let mut contract = HelloNear::default();
        contract.admin_only_method();
    }
}
```

### Setting Context for Unit Tests

```rust
use near_sdk::test_utils::VMContextBuilder;
use near_sdk::testing_env;

let mut context = VMContextBuilder::new();

// Set caller
context.predecessor_account_id("alice.testnet".parse().unwrap());

// Set attached deposit
context.attached_deposit(NearToken::from_near(1));

// Set block timestamp (nanoseconds)
context.block_timestamp(1_000_000_000);

// Apply context
testing_env!(context.build());
```

## Integration Tests (Rust with near-sandbox)

Integration tests deploy contracts to a local sandbox and test real interactions. Create these in the `tests/` directory of your contract project.

```rust
// tests/test_basics.rs
use near_api::Account;
use near_sandbox::NearSandbox;
use serde_json::json;

#[tokio::test]
async fn test_greeting_contract() -> anyhow::Result<()> {
    // Start a local sandbox
    let sandbox = NearSandbox::start().await?;

    // Create a test account
    let account = sandbox.create_account("alice").await?;

    // Deploy the contract
    let contract = sandbox
        .create_account("hello")
        .await?;
    let wasm = std::fs::read("target/near/hello_near.wasm")?;
    contract.deploy(&wasm).await?;

    // Call a change method
    account
        .call(&contract.account_id(), "set_greeting")
        .args_json(json!({"greeting": "Hello, Sandbox!"}))
        .transact()
        .await?;

    // Call a view method
    let greeting: String = account
        .view(&contract.account_id(), "get_greeting")
        .args_json(json!({}))
        .await?
        .json()?;

    assert_eq!(greeting, "Hello, Sandbox!");
    Ok(())
}
```

### Testing Cross-Contract Calls

```rust
#[tokio::test]
async fn test_cross_contract() -> anyhow::Result<()> {
    let sandbox = NearSandbox::start().await?;

    // Deploy both contracts
    let hello = sandbox.create_account("hello").await?;
    hello.deploy(&std::fs::read("target/near/hello_near.wasm")?).await?;

    let caller = sandbox.create_account("caller").await?;
    caller.deploy(&std::fs::read("target/near/cross_contract.wasm")?).await?;

    // Set a greeting on the hello contract
    let user = sandbox.create_account("user").await?;
    user.call(&hello.account_id(), "set_greeting")
        .args_json(json!({"greeting": "Cross-contract works!"}))
        .transact()
        .await?;

    // Trigger cross-contract call
    let result = user
        .call(&caller.account_id(), "query_greeting")
        .args_json(json!({"contract_id": hello.account_id()}))
        .gas(near_api::Gas::from_tgas(60))
        .transact()
        .await?;

    assert!(result.is_success());
    Ok(())
}
```

### Time Travel

For time-sensitive logic:

```rust
#[tokio::test]
async fn test_time_based_logic() -> anyhow::Result<()> {
    let sandbox = NearSandbox::start().await?;

    // Fast forward 1000 blocks (~17 minutes)
    sandbox.fast_forward(1000).await?;

    // Test time-dependent behavior...
    Ok(())
}
```

## TypeScript Client Tests

Test your client-side code with `vitest`:

```typescript
// See tests/accounts.test.ts
import { describe, it, expect } from "vitest";
import { nearToYocto, yoctoToNear, teraToGas } from "near-api-js";
import { NEAR } from "near-api-js/tokens";
import { formatNear, parseNear } from "../src/utils/format-near";

describe("NEAR unit conversions", () => {
  it("converts NEAR to yoctoNEAR", () => {
    expect(nearToYocto("1")).toBe("1000000000000000000000000");
    expect(NEAR.toUnits("1.5")).toBe(1500000000000000000000000n);
  });

  it("converts yoctoNEAR to NEAR", () => {
    expect(yoctoToNear("1000000000000000000000000")).toBe("1");
    expect(NEAR.toDecimal("1500000000000000000000000")).toBe("1.5");
  });
});
```

## Testing Best Practices

1. **Test all code paths** — cover success, failure, and edge cases
2. **Test access control** — verify unauthorized calls are rejected
3. **Test with realistic values** — use real-world amounts and gas limits
4. **Test edge cases** — zero values, maximum values, empty strings
5. **Test error messages** — use `#[should_panic(expected = "...")]` for unit tests
6. **Profile gas** — monitor gas usage in integration tests to avoid exceeding limits

## Running Tests

```bash
# Rust unit tests
cargo test

# Rust integration tests (requires building first)
cargo near build
cargo test --test test_basics

# TypeScript tests
npm test
```

## Code Examples

- **[accounts.test.ts](../tests/accounts.test.ts)** — Account operation tests
- **[transactions.test.ts](../tests/transactions.test.ts)** — Transaction tests
- **[contracts.test.ts](../tests/contracts.test.ts)** — Contract integration tests

## Next Steps

Continue to [Deployment](./08-deployment.md) for production deployment guidelines.
