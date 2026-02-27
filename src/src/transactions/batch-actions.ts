/**
 * Batch Transaction Actions
 *
 * Demonstrates constructing transactions with multiple actions.
 * All actions in a batch execute atomically — if one fails, they all revert.
 */

import {
  Account,
  JsonRpcProvider,
  KeyPair,
  KeyPairString,
  actions,
} from "near-api-js";
import { nearToYocto, teraToGas } from "near-api-js";

const TESTNET_RPC = "https://test.rpc.fastnear.com";

/**
 * Create a sub-account, fund it, and add a function-call key — all in one transaction.
 */
export async function createAndSetupAccount(
  parentAccount: Account,
  subName: string,
  contractId: string,
): Promise<{ accountId: string; fullKey: KeyPair; fcKey: KeyPair }> {
  const fullKey = KeyPair.fromRandom();
  const fcKey = KeyPair.fromRandom();
  const subAccountId = `${subName}.${parentAccount.accountId}`;

  await parentAccount.signAndSendTransaction({
    receiverId: subAccountId,
    actions: [
      // Create the sub-account
      actions.createAccount(),
      // Add a full-access key for management
      actions.addFullAccessKey(fullKey.getPublicKey()),
      // Add a function-call key for the contract
      actions.addFunctionAccessKey(
        fcKey.getPublicKey(),
        contractId,
        [],           // empty = all methods
        nearToYocto("1"), // 1 NEAR allowance
      ),
      // Fund the new account
      actions.transfer(nearToYocto("2")),
    ],
  });

  console.log(`Created and setup ${subAccountId}`);
  return { accountId: subAccountId, fullKey, fcKey };
}

/**
 * Deploy a contract and initialize it in one transaction.
 */
export async function deployAndInitialize(
  account: Account,
  wasmBytes: Uint8Array,
  initArgs: Record<string, unknown>,
): Promise<void> {
  await account.signAndSendTransaction({
    receiverId: account.accountId,
    actions: [
      actions.deployContract(wasmBytes),
      actions.functionCall(
        "new",
        initArgs,
        teraToGas("30"),
        nearToYocto("0"),
      ),
    ],
  });

  console.log(`Deployed and initialized contract on ${account.accountId}`);
}

/**
 * Register with a contract and make a deposit in one transaction.
 */
export async function registerAndDeposit(
  account: Account,
  contractId: string,
  depositNear: string,
): Promise<void> {
  await account.signAndSendTransaction({
    receiverId: contractId,
    actions: [
      actions.functionCall(
        "storage_deposit",
        { account_id: account.accountId },
        teraToGas("5"),
        nearToYocto("0.00125"), // Standard storage deposit
      ),
      actions.functionCall(
        "deposit",
        {},
        teraToGas("10"),
        nearToYocto(depositNear),
      ),
    ],
  });

  console.log(`Registered and deposited ${depositNear} NEAR to ${contractId}`);
}

/**
 * Rotate access keys: add a new key and remove the old one atomically.
 */
export async function rotateKey(
  account: Account,
  oldPublicKey: string,
): Promise<KeyPair> {
  const newKeyPair = KeyPair.fromRandom();

  await account.signAndSendTransaction({
    receiverId: account.accountId,
    actions: [
      actions.addFullAccessKey(newKeyPair.getPublicKey()),
      actions.deleteKey(oldPublicKey),
    ],
  });

  console.log("Key rotated successfully");
  console.log("  New key:", newKeyPair.getPublicKey().toString());
  return newKeyPair;
}

// --- Example usage ---

async function main() {
  const provider = new JsonRpcProvider({ url: TESTNET_RPC });

  // Replace with your credentials
  // const account = new Account("your-account.testnet", provider, "ed25519:..." as KeyPairString);

  // Create and setup a sub-account
  // const result = await createAndSetupAccount(account, "myapp", "contract.testnet");

  // Deploy and initialize
  // const wasm = new Uint8Array(await fs.readFile("contract.wasm"));
  // await deployAndInitialize(account, wasm, { owner_id: account.accountId });
}

main().catch(console.error);
