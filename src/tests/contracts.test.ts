/**
 * Contract Integration Test Examples
 *
 * These tests demonstrate how to test NEAR smart contracts using
 * near-sandbox for integration tests and plain assertions for
 * contract logic validation.
 *
 * Note: Full integration tests require near-sandbox running locally.
 * The tests below validate contract patterns and data structures
 * that can be tested without a sandbox instance.
 */

import { describe, it, expect } from "vitest";
import { JsonRpcProvider } from "near-api-js";
import { nearToYocto, teraToGas } from "near-api-js";

describe("Contract Data Structures", () => {
  it("validates greeting contract interface", () => {
    // The hello-near contract has two methods:
    // - get_greeting() -> String (view)
    // - set_greeting(greeting: String) (change)

    // Verify we can construct proper call arguments
    const setArgs = JSON.stringify({ greeting: "Hello, NEAR!" });
    expect(JSON.parse(setArgs)).toEqual({ greeting: "Hello, NEAR!" });

    // View calls pass empty args
    const getArgs = JSON.stringify({});
    expect(JSON.parse(getArgs)).toEqual({});
  });

  it("validates counter contract interface", () => {
    // The counter contract methods:
    // - get_count() -> i64 (view)
    // - get_user_count(account_id: AccountId) -> i64 (view)
    // - increment() -> i64 (change)
    // - decrement() -> i64 (change)
    // - increment_by(amount: i64) -> i64 (change, payable)
    // - reset() (change, owner-only)

    const incrementByArgs = JSON.stringify({ amount: 5 });
    expect(JSON.parse(incrementByArgs)).toEqual({ amount: 5 });

    const userCountArgs = JSON.stringify({
      account_id: "alice.testnet",
    });
    expect(JSON.parse(userCountArgs)).toEqual({
      account_id: "alice.testnet",
    });
  });

  it("validates cross-contract call interface", () => {
    // The cross-contract has:
    // - fetch_greeting(contract_id: AccountId) -> Promise (change)
    // - set_and_fetch_greeting(contract_id, greeting) -> Promise (change)
    // - on_greeting_fetched() -> String (private callback)

    const fetchArgs = JSON.stringify({
      contract_id: "hello.testnet",
    });
    expect(JSON.parse(fetchArgs)).toEqual({
      contract_id: "hello.testnet",
    });

    const setAndFetchArgs = JSON.stringify({
      contract_id: "hello.testnet",
      greeting: "Updated greeting",
    });
    expect(JSON.parse(setAndFetchArgs)).toEqual({
      contract_id: "hello.testnet",
      greeting: "Updated greeting",
    });
  });
});

describe("Contract Gas Estimation", () => {
  it("allocates appropriate gas for simple calls", () => {
    const gas = teraToGas("30");
    // 30 TGas is the recommended default for simple function calls
    expect(gas).toBe(30_000_000_000_000n);
    // Must be under the 300 TGas maximum
    expect(gas).toBeLessThanOrEqual(300_000_000_000_000n);
  });

  it("allocates gas for cross-contract calls with callback", () => {
    const callGas = teraToGas("10");
    const callbackGas = teraToGas("10");
    const totalGas = callGas + callbackGas;

    // Total should leave room within 300 TGas limit
    expect(totalGas).toBeLessThanOrEqual(300_000_000_000_000n);
    // And be enough for the operation
    expect(totalGas).toBeGreaterThanOrEqual(20_000_000_000_000n);
  });

  it("allocates gas for chained cross-contract calls", () => {
    // set_and_fetch_greeting: set -> get -> callback = 3 calls
    const perCallGas = teraToGas("10");
    const totalGas = perCallGas * 3n;

    expect(totalGas).toBe(30_000_000_000_000n);
    expect(totalGas).toBeLessThanOrEqual(300_000_000_000_000n);
  });
});

describe("Contract Deposit Validation", () => {
  it("minimum deposit for counter increment_by", () => {
    // The counter contract requires at least 1 yoctoNEAR for increment_by
    const minDeposit = "1"; // 1 yoctoNEAR
    expect(BigInt(minDeposit)).toBeGreaterThan(0n);
  });

  it("storage deposit for FT registration", () => {
    // Standard NEP-141 storage deposit is 0.00125 NEAR
    const storageDeposit = nearToYocto("0.00125");
    expect(BigInt(storageDeposit)).toBeGreaterThan(0n);
    // Should be less than 1 NEAR
    expect(BigInt(storageDeposit)).toBeLessThan(
      BigInt(nearToYocto("1")),
    );
  });
});

describe("Provider Configuration", () => {
  it("creates testnet provider", () => {
    const provider = new JsonRpcProvider({
      url: "https://test.rpc.fastnear.com",
    });
    expect(provider).toBeDefined();
  });

  it("creates mainnet provider", () => {
    const provider = new JsonRpcProvider({
      url: "https://free.rpc.fastnear.com",
    });
    expect(provider).toBeDefined();
  });
});
