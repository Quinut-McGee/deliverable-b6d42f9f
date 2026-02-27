use near_sdk::{near, env, AccountId, Gas, NearToken, Promise, PromiseResult};

const CALL_GAS: Gas = Gas::from_tgas(10);
const CALLBACK_GAS: Gas = Gas::from_tgas(10);

/// A contract that demonstrates cross-contract calls.
///
/// It calls the `hello-near` contract's `get_greeting` method
/// and stores the result locally via a callback.
#[near(contract_state)]
#[derive(Default)]
pub struct CrossContract {
    /// The last greeting fetched from the external contract.
    last_greeting: String,
    /// How many times we've successfully fetched a greeting.
    fetch_count: u64,
}

#[near]
impl CrossContract {
    // ── View Methods ─────────────────────────────────────────────

    /// Get the last greeting fetched from the external contract.
    pub fn get_last_greeting(&self) -> &str {
        &self.last_greeting
    }

    /// Get the total number of successful fetches.
    pub fn get_fetch_count(&self) -> u64 {
        self.fetch_count
    }

    // ── Cross-Contract Calls ─────────────────────────────────────

    /// Fetch the greeting from an external hello-near contract.
    ///
    /// This creates a Promise chain:
    /// 1. Call `get_greeting` on the target contract
    /// 2. Handle the result in `on_greeting_fetched` callback
    pub fn fetch_greeting(&self, contract_id: AccountId) -> Promise {
        // Step 1: Call the external contract
        Promise::new(contract_id)
            .function_call(
                "get_greeting".to_string(),
                b"{}".to_vec(),
                NearToken::from_near(0),
                CALL_GAS,
            )
            // Step 2: Handle the result in our callback
            .then(
                Promise::new(env::current_account_id()).function_call(
                    "on_greeting_fetched".to_string(),
                    b"{}".to_vec(),
                    NearToken::from_near(0),
                    CALLBACK_GAS,
                ),
            )
    }

    /// Set a greeting on an external hello-near contract, then fetch it back.
    ///
    /// Demonstrates chaining multiple cross-contract calls.
    pub fn set_and_fetch_greeting(
        &self,
        contract_id: AccountId,
        greeting: String,
    ) -> Promise {
        let args = serde_json::json!({ "greeting": greeting }).to_string();

        // Step 1: Set the greeting on the external contract
        Promise::new(contract_id.clone())
            .function_call(
                "set_greeting".to_string(),
                args.into_bytes(),
                NearToken::from_near(0),
                CALL_GAS,
            )
            // Step 2: Fetch it back
            .then(
                Promise::new(contract_id).function_call(
                    "get_greeting".to_string(),
                    b"{}".to_vec(),
                    NearToken::from_near(0),
                    CALL_GAS,
                ),
            )
            // Step 3: Handle the final result
            .then(
                Promise::new(env::current_account_id()).function_call(
                    "on_greeting_fetched".to_string(),
                    b"{}".to_vec(),
                    NearToken::from_near(0),
                    CALLBACK_GAS,
                ),
            )
    }

    // ── Callbacks ────────────────────────────────────────────────

    /// Callback: process the result of a greeting fetch.
    ///
    /// Marked `#[private]` so only this contract can call it (as a callback).
    #[private]
    pub fn on_greeting_fetched(&mut self) -> String {
        match env::promise_result(0) {
            PromiseResult::Successful(data) => {
                // Parse the greeting from the external call result
                let greeting: String = match serde_json::from_slice(&data) {
                    Ok(g) => g,
                    Err(_) => {
                        env::log_str("Failed to parse greeting response");
                        return "Error: failed to parse response".to_string();
                    }
                };

                // Update local state
                self.last_greeting = greeting.clone();
                self.fetch_count += 1;

                env::log_str(&format!(
                    "Greeting fetched (#{count}): {greeting}",
                    count = self.fetch_count,
                ));

                greeting
            }
            _ => {
                env::log_str("Cross-contract call to get_greeting failed");
                "Error: cross-contract call failed".to_string()
            }
        }
    }
}

// ── Unit Tests ───────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use near_sdk::test_utils::VMContextBuilder;
    use near_sdk::testing_env;

    fn setup() {
        let context = VMContextBuilder::new()
            .predecessor_account_id("cross-contract.testnet".parse().unwrap())
            .current_account_id("cross-contract.testnet".parse().unwrap())
            .build();
        testing_env!(context);
    }

    #[test]
    fn test_default_state() {
        setup();
        let contract = CrossContract::default();
        assert_eq!(contract.get_last_greeting(), "");
        assert_eq!(contract.get_fetch_count(), 0);
    }

    // Note: cross-contract calls cannot be fully unit-tested because
    // promises execute asynchronously. Use integration tests with
    // near-sandbox for end-to-end testing of cross-contract flows.
    // See tests/contracts.test.ts for integration test examples.
}
