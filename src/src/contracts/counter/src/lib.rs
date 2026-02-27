use near_sdk::near;
use near_sdk::store::LookupMap;
use near_sdk::{env, require, AccountId, NearToken, PanicOnDefault};

/// A counter contract demonstrating state management.
///
/// Features:
/// - Global counter with increment/decrement
/// - Per-user counters using SDK collections
/// - Access control (owner-only reset)
/// - Deposit validation
#[near(contract_state)]
#[derive(PanicOnDefault)]
pub struct Counter {
    /// The global counter value.
    count: i64,
    /// Per-user counter values, stored in a lazy-loading map.
    user_counts: LookupMap<AccountId, i64>,
    /// The account that deployed this contract.
    owner: AccountId,
}

#[near]
impl Counter {
    /// Initialize the contract. Must be called exactly once.
    #[init]
    pub fn new() -> Self {
        Self {
            count: 0,
            user_counts: LookupMap::new(b"u"),
            owner: env::predecessor_account_id(),
        }
    }

    // ── View Methods ─────────────────────────────────────────────

    /// Get the current global count.
    pub fn get_count(&self) -> i64 {
        self.count
    }

    /// Get a specific user's count.
    pub fn get_user_count(&self, account_id: &AccountId) -> i64 {
        self.user_counts.get(account_id).copied().unwrap_or(0)
    }

    /// Get the contract owner.
    pub fn get_owner(&self) -> &AccountId {
        &self.owner
    }

    // ── Change Methods ───────────────────────────────────────────

    /// Increment the global counter by 1.
    /// Also increments the caller's personal counter.
    pub fn increment(&mut self) -> i64 {
        self.count += 1;
        self.increment_user_count();
        env::log_str(&format!("Counter incremented to {}", self.count));
        self.count
    }

    /// Decrement the global counter by 1.
    /// Also decrements the caller's personal counter.
    pub fn decrement(&mut self) -> i64 {
        self.count -= 1;
        self.decrement_user_count();
        env::log_str(&format!("Counter decremented to {}", self.count));
        self.count
    }

    /// Increment by a custom amount. Requires a deposit of at least
    /// 1 yoctoNEAR to prevent spam.
    #[payable]
    pub fn increment_by(&mut self, amount: i64) -> i64 {
        require!(
            env::attached_deposit() >= NearToken::from_yoctonear(1),
            "Requires at least 1 yoctoNEAR deposit"
        );
        require!(amount > 0, "Amount must be positive");
        self.count += amount;
        env::log_str(&format!("Counter incremented by {amount} to {}", self.count));
        self.count
    }

    /// Reset the counter to zero. Only the owner can call this.
    pub fn reset(&mut self) {
        require!(
            env::predecessor_account_id() == self.owner,
            "Only the owner can reset the counter"
        );
        self.count = 0;
        env::log_str("Counter reset to 0");
    }

    // ── Internal Helpers ─────────────────────────────────────────

    fn increment_user_count(&mut self) {
        let caller = env::predecessor_account_id();
        let current = self.user_counts.get(&caller).copied().unwrap_or(0);
        self.user_counts.insert(caller, current + 1);
    }

    fn decrement_user_count(&mut self) {
        let caller = env::predecessor_account_id();
        let current = self.user_counts.get(&caller).copied().unwrap_or(0);
        self.user_counts.insert(caller, current - 1);
    }
}

// ── Unit Tests ───────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use near_sdk::test_utils::VMContextBuilder;
    use near_sdk::testing_env;

    fn setup(predecessor: &str) {
        let context = VMContextBuilder::new()
            .predecessor_account_id(predecessor.parse().unwrap())
            .build();
        testing_env!(context);
    }

    fn setup_with_deposit(predecessor: &str, deposit: NearToken) {
        let context = VMContextBuilder::new()
            .predecessor_account_id(predecessor.parse().unwrap())
            .attached_deposit(deposit)
            .build();
        testing_env!(context);
    }

    #[test]
    fn test_initial_count_is_zero() {
        setup("owner.testnet");
        let contract = Counter::new();
        assert_eq!(contract.get_count(), 0);
    }

    #[test]
    fn test_increment_and_decrement() {
        setup("owner.testnet");
        let mut contract = Counter::new();

        assert_eq!(contract.increment(), 1);
        assert_eq!(contract.increment(), 2);
        assert_eq!(contract.decrement(), 1);
    }

    #[test]
    fn test_user_counts() {
        setup("alice.testnet");
        let mut contract = Counter::new();

        contract.increment();
        contract.increment();

        let alice: AccountId = "alice.testnet".parse().unwrap();
        assert_eq!(contract.get_user_count(&alice), 2);

        let bob: AccountId = "bob.testnet".parse().unwrap();
        assert_eq!(contract.get_user_count(&bob), 0);
    }

    #[test]
    fn test_increment_by_with_deposit() {
        setup_with_deposit("alice.testnet", NearToken::from_yoctonear(1));
        let mut contract = Counter::new();
        assert_eq!(contract.increment_by(5), 5);
    }

    #[test]
    #[should_panic(expected = "Requires at least 1 yoctoNEAR deposit")]
    fn test_increment_by_without_deposit() {
        setup("alice.testnet");
        let mut contract = Counter::new();
        contract.increment_by(5);
    }

    #[test]
    fn test_owner_can_reset() {
        setup("owner.testnet");
        let mut contract = Counter::new();
        contract.increment();
        contract.increment();
        contract.reset();
        assert_eq!(contract.get_count(), 0);
    }

    #[test]
    #[should_panic(expected = "Only the owner can reset the counter")]
    fn test_non_owner_cannot_reset() {
        setup("owner.testnet");
        let mut contract = Counter::new();
        contract.increment();

        // Switch to a different caller
        setup("attacker.testnet");
        contract.reset();
    }
}
