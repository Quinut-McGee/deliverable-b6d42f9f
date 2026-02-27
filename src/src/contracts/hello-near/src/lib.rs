use near_sdk::near;

/// A simple greeting contract.
///
/// Stores a greeting string and provides methods to get and set it.
/// This is the "Hello, World!" of NEAR smart contracts.
#[near(contract_state)]
#[derive(Default)]
pub struct HelloNear {
    greeting: String,
}

#[near]
impl HelloNear {
    /// Returns the current greeting.
    ///
    /// This is a **view method** — it reads state without modifying it.
    /// View methods are free to call (no gas cost to the caller).
    pub fn get_greeting(&self) -> &str {
        &self.greeting
    }

    /// Updates the greeting.
    ///
    /// This is a **change method** — it modifies contract state.
    /// Change methods require a signed transaction and cost gas.
    pub fn set_greeting(&mut self, greeting: String) {
        near_sdk::env::log_str(&format!("Greeting changed to: {greeting}"));
        self.greeting = greeting;
    }
}

// ── Unit Tests ───────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use near_sdk::test_utils::VMContextBuilder;
    use near_sdk::testing_env;

    fn setup_context() {
        let context = VMContextBuilder::new()
            .predecessor_account_id("alice.testnet".parse().unwrap())
            .build();
        testing_env!(context);
    }

    #[test]
    fn test_default_greeting_is_empty() {
        setup_context();
        let contract = HelloNear::default();
        assert_eq!(contract.get_greeting(), "");
    }

    #[test]
    fn test_set_and_get_greeting() {
        setup_context();
        let mut contract = HelloNear::default();
        contract.set_greeting("Hello, NEAR!".to_string());
        assert_eq!(contract.get_greeting(), "Hello, NEAR!");
    }

    #[test]
    fn test_overwrite_greeting() {
        setup_context();
        let mut contract = HelloNear::default();
        contract.set_greeting("First".to_string());
        contract.set_greeting("Second".to_string());
        assert_eq!(contract.get_greeting(), "Second");
    }
}
