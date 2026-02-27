/**
 * Account Information Queries
 *
 * Demonstrates querying account state, balance, and storage
 * using near-api-js.
 */

import { Account, JsonRpcProvider } from "near-api-js";
import { yoctoToNear } from "near-api-js";
import { NEAR } from "near-api-js/tokens";

const TESTNET_RPC = "https://test.rpc.fastnear.com";
const MAINNET_RPC = "https://free.rpc.fastnear.com";

/**
 * Query raw account state from the RPC.
 */
export async function getAccountState(
  provider: JsonRpcProvider,
  accountId: string,
) {
  const state = await provider.viewAccount({ accountId });

  console.log(`Account: ${accountId}`);
  console.log(`  Balance: ${yoctoToNear(state.amount)} NEAR`);
  console.log(`  Locked: ${yoctoToNear(state.locked)} NEAR`);
  console.log(`  Storage used: ${state.storage_usage} bytes`);
  console.log(`  Code hash: ${state.code_hash}`);

  return state;
}

/**
 * Query account state using the Account class (provides parsed balance).
 */
export async function getFormattedAccountInfo(
  provider: JsonRpcProvider,
  accountId: string,
) {
  const account = new Account(accountId, provider);
  const state = await account.getState();

  console.log(`Account: ${accountId}`);
  console.log(`  Total balance: ${state.balance.total}`);
  console.log(`  Available: ${state.balance.available}`);
  console.log(`  Locked (staked): ${state.balance.locked}`);
  console.log(`  Storage used: ${state.storageUsage} bytes`);

  return state;
}

/**
 * Get the NEAR balance for an account.
 */
export async function getNearBalance(
  provider: JsonRpcProvider,
  accountId: string,
): Promise<bigint> {
  const account = new Account(accountId, provider);
  const balance = await account.getBalance();
  return balance;
}

/**
 * Check if an account exists on-chain.
 */
export async function accountExists(
  provider: JsonRpcProvider,
  accountId: string,
): Promise<boolean> {
  try {
    await provider.viewAccount({ accountId });
    return true;
  } catch {
    return false;
  }
}

// --- Example usage ---

async function main() {
  // Query testnet account
  const testnetProvider = new JsonRpcProvider({ url: TESTNET_RPC });
  await getAccountState(testnetProvider, "near.testnet");

  console.log("\n---\n");

  // Query mainnet account
  const mainnetProvider = new JsonRpcProvider({ url: MAINNET_RPC });
  await getFormattedAccountInfo(mainnetProvider, "near");

  // Check account existence
  const exists = await accountExists(testnetProvider, "nonexistent-account-xyz.testnet");
  console.log(`\nAccount exists: ${exists}`);
}

main().catch(console.error);
