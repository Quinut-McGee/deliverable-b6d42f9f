/**
 * NEAR Token Transfers
 *
 * Demonstrates transferring NEAR tokens between accounts,
 * including simple transfers and FT transfers.
 */

import {
  Account,
  JsonRpcProvider,
  KeyPairString,
} from "near-api-js";
import { nearToYocto } from "near-api-js";
import { NEAR, FungibleToken } from "near-api-js/tokens";

const TESTNET_RPC = "https://test.rpc.fastnear.com";

/**
 * Transfer NEAR tokens to another account.
 */
export async function transferNear(
  account: Account,
  receiverId: string,
  amountNear: string,
): Promise<void> {
  await account.transfer({
    receiverId,
    amount: NEAR.toUnits(amountNear),
    token: NEAR,
  });

  console.log(`Transferred ${amountNear} NEAR to ${receiverId}`);
}

/**
 * Transfer fungible tokens (NEP-141) to another account.
 *
 * The receiver must be registered with the token contract first.
 * See registerReceiver() below.
 */
export async function transferFungibleToken(
  account: Account,
  token: FungibleToken,
  receiverId: string,
  amount: string,
): Promise<void> {
  await account.transfer({
    receiverId,
    amount: token.toUnits(amount),
    token,
  });

  console.log(`Transferred ${amount} ${token.metadata.symbol} to ${receiverId}`);
}

/**
 * Register an account with an FT contract.
 *
 * NEP-141 fungible tokens require the receiver to be registered
 * before they can hold the token. This covers the storage deposit.
 */
export async function registerReceiver(
  fundingAccount: Account,
  token: FungibleToken,
  accountIdToRegister: string,
): Promise<void> {
  await token.registerAccount({
    accountIdToRegister,
    fundingAccount,
  });

  console.log(`Registered ${accountIdToRegister} with ${token.metadata.symbol}`);
}

/**
 * Check NEAR and FT balances.
 */
export async function checkBalances(
  account: Account,
  tokens: FungibleToken[] = [],
): Promise<void> {
  const nearBalance = await account.getBalance();
  console.log(`${account.accountId} NEAR balance: ${NEAR.toDecimal(nearBalance.toString())}`);

  for (const token of tokens) {
    const ftBalance = await account.getBalance(token);
    console.log(
      `${account.accountId} ${token.metadata.symbol} balance: ${token.toDecimal(ftBalance.toString())}`,
    );
  }
}

// --- Example usage ---

async function main() {
  const provider = new JsonRpcProvider({ url: TESTNET_RPC });

  // Replace with your credentials
  // const account = new Account("alice.testnet", provider, "ed25519:..." as KeyPairString);

  // Transfer NEAR
  // await transferNear(account, "bob.testnet", "0.5");

  // Transfer FT (e.g., USDT on testnet)
  // import { USDT } from "near-api-js/tokens/testnet";
  // await registerReceiver(account, USDT, "bob.testnet");
  // await transferFungibleToken(account, USDT, "bob.testnet", "10");
}

main().catch(console.error);
