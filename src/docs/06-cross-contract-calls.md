# Cross-Contract Calls

NEAR contracts can call other contracts through the Promise API. This enables composable, modular contract architectures. This guide covers the patterns, gas management, and callback handling for cross-contract interactions.

## How Cross-Contract Calls Work

When a contract calls another contract, it creates a **Promise** — an asynchronous action executed in a future block. The calling contract can attach a **callback** to handle the result.

```
Contract A calls Contract B → Promise created → B executes → Callback on A
```

Key differences from synchronous calls (like Solidity):

- Calls are **asynchronous** — results come in a separate execution
- Each call is a **separate transaction receipt**
- Gas must be **pre-allocated** for each step
- State changes in the calling contract persist even if the callee fails

## Basic Cross-Contract Call

```rust
// See src/contracts/cross-contract/src/lib.rs
use near_sdk::{near, env, Promise, NearToken, Gas};

#[near(contract_state)]
#[derive(Default)]
pub struct CrossContract {
    last_greeting: String,
}

#[near]
impl CrossContract {
    /// Call get_greeting on another contract and handle the result
    pub fn query_greeting(&self, contract_id: AccountId) -> Promise {
        // Create a cross-contract call
        Promise::new(contract_id)
            .function_call(
                "get_greeting".to_string(),
                b"{}".to_vec(),
                NearToken::from_near(0),
                Gas::from_tgas(5),
            )
            // Attach a callback to process the result
            .then(
                Promise::new(env::current_account_id())
                    .function_call(
                        "on_greeting_received".to_string(),
                        b"{}".to_vec(),
                        NearToken::from_near(0),
                        Gas::from_tgas(5),
                    )
            )
    }

    #[private] // Only callable by this contract (as a callback)
    pub fn on_greeting_received(&mut self) -> String {
        match env::promise_result(0) {
            near_sdk::PromiseResult::Successful(data) => {
                let greeting: String = serde_json::from_slice(&data).unwrap();
                self.last_greeting = greeting.clone();
                greeting
            }
            _ => {
                env::log_str("Cross-contract call failed");
                "Error: call failed".to_string()
            }
        }
    }
}
```

## Gas Management

Gas must be split between the initial call and the callback. A common pattern:

```rust
const CALL_GAS: Gas = Gas::from_tgas(10);
const CALLBACK_GAS: Gas = Gas::from_tgas(10);

pub fn execute_with_callback(&self, target: AccountId) -> Promise {
    Promise::new(target)
        .function_call("method".into(), b"{}".to_vec(), NearToken::from_near(0), CALL_GAS)
        .then(
            Promise::new(env::current_account_id())
                .function_call("on_complete".into(), b"{}".to_vec(), NearToken::from_near(0), CALLBACK_GAS)
        )
}
```

**Gas guidelines:**

| Operation | Typical Gas |
|-----------|-------------|
| Simple view call | 5 TGas |
| Simple state change | 10 TGas |
| Complex computation | 20–30 TGas |
| Callback handling | 5–10 TGas |
| Maximum per transaction | 300 TGas |

## Callback Patterns

### Handling Success and Failure

```rust
#[private]
pub fn on_result(&mut self) -> bool {
    match env::promise_result(0) {
        near_sdk::PromiseResult::Successful(data) => {
            // Parse and use the result
            let value: u64 = serde_json::from_slice(&data).unwrap();
            self.stored_value = value;
            true
        }
        _ => {
            // Revert any optimistic state changes
            env::log_str("External call failed, reverting");
            false
        }
    }
}
```

### Multiple Promise Results

When a callback follows multiple promises:

```rust
#[private]
pub fn on_multiple_results(&mut self) {
    // Check result of first promise
    let result_0 = env::promise_result(0);
    // Check result of second promise
    let result_1 = env::promise_result(1);

    match (result_0, result_1) {
        (PromiseResult::Successful(a), PromiseResult::Successful(b)) => {
            // Both succeeded
        }
        _ => {
            // At least one failed
        }
    }
}
```

## Promise Combinators

### `then` — Sequential Execution

Execute B after A completes:

```rust
Promise::new(contract_a).function_call(...)
    .then(Promise::new(contract_b).function_call(...))
```

### `and` — Parallel Execution

Execute A and B in parallel, then run callback:

```rust
let promise_a = Promise::new(contract_a).function_call(...);
let promise_b = Promise::new(contract_b).function_call(...);

promise_a.and(promise_b).then(
    Promise::new(env::current_account_id())
        .function_call("on_both_complete".into(), b"{}".to_vec(), NearToken::from_near(0), Gas::from_tgas(10))
)
```

## Calling from TypeScript

```typescript
import { teraToGas, nearToYocto } from "near-api-js";

// Trigger a cross-contract call from the client
await account.callFunction({
  contractId: "cross-contract.testnet",
  methodName: "query_greeting",
  args: { contract_id: "hello.near-examples.testnet" },
  gas: teraToGas("60"),  // Enough for call + callback
  deposit: nearToYocto("0"),
});
```

## Common Pitfalls

1. **Insufficient gas** — Always allocate gas for both the call and its callback
2. **Assuming atomicity** — State changes in the caller persist even if the callee fails. Use callbacks to revert if needed
3. **Missing `#[private]`** — Always mark callbacks as `#[private]` to prevent external callers from invoking them
4. **Ignoring failures** — Always handle the failure case in `env::promise_result()`
5. **Reentrancy** — Update state before making external calls, not after

## Code Examples

- **[cross-contract/src/lib.rs](../src/contracts/cross-contract/src/lib.rs)** — Full cross-contract call example
- **[hello-near/src/lib.rs](../src/contracts/hello-near/src/lib.rs)** — Target contract for cross-contract calls

## Next Steps

Continue to [Testing](./07-testing.md) to learn how to test your contracts.
