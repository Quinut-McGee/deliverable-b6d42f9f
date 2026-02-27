/**
 * Access Key Management on NEAR Protocol
 *
 * Demonstrates full-access keys, function-call access keys,
 * listing keys, and key deletion.
 */

import {
  Account,
  JsonRpcProvider,
  KeyPair,
  KeyPairString,
} from "near-api-js";
import { nearToYocto } from "near-api-js";

const TESTNET_RPC = "https://test.rpc.fastnear.com";

/**
 * Add a new full-access key to an account.
 *
 * Full-access keys can perform any action: transfer tokens,
 * deploy contracts, manage keys, and call any method.
 */
export async function addFullAccessKey(
  account: Account,
): Promise<KeyPair> {
  const newKeyPair = KeyPair.fromRandom();

  await account.addFullAccessKey(newKeyPair.getPublicKey());

  console.log("Added full-access key:", newKeyPair.getPublicKey().toString());
  return newKeyPair;
}

/**
 * Add a function-call access key.
 *
 * Function-call keys are restricted to calling specific methods
 * on a specific contract, with an optional NEAR allowance for gas.
 */
export async function addFunctionCallKey(
  account: Account,
  contractId: string,
  methodNames: string[],
  allowanceNear: string = "0.25",
): Promise<KeyPair> {
  const newKeyPair = KeyPair.fromRandom();

  await account.addFunctionCallAccessKey({
    publicKey: newKeyPair.getPublicKey(),
    contractId,
    methodNames,
    allowance: nearToYocto(allowanceNear),
  });

  console.log(
    `Added function-call key for ${contractId}:`,
    newKeyPair.getPublicKey().toString(),
  );
  console.log("  Methods:", methodNames.join(", ") || "(all methods)");
  console.log("  Allowance:", allowanceNear, "NEAR");

  return newKeyPair;
}

/**
 * List all access keys for an account.
 */
export async function listAccessKeys(
  provider: JsonRpcProvider,
  accountId: string,
): Promise<void> {
  const response = await provider.viewAccessKeyList({ accountId });

  console.log(`\nAccess keys for ${accountId}:`);
  for (const key of response.keys) {
    const permission = key.access_key.permission;
    if (permission === "FullAccess") {
      console.log(`  ${key.public_key} — Full Access`);
    } else {
      const fc = permission.FunctionCall;
      console.log(`  ${key.public_key} — Function Call`);
      console.log(`    Contract: ${fc.receiver_id}`);
      console.log(
        `    Methods: ${fc.method_names.join(", ") || "(all)"}`,
      );
      console.log(`    Allowance: ${fc.allowance || "unlimited"}`);
    }
  }
}

/**
 * Delete an access key from an account.
 */
export async function deleteAccessKey(
  account: Account,
  publicKey: string,
): Promise<void> {
  await account.deleteKey(publicKey);
  console.log("Deleted key:", publicKey);
}

// --- Example usage ---

async function main() {
  const provider = new JsonRpcProvider({ url: TESTNET_RPC });

  // List keys for any account (no signing needed)
  await listAccessKeys(provider, "near.testnet");

  // To add/delete keys, create an Account with a signer:
  // const account = new Account("your-account.testnet", provider, "ed25519:..." as KeyPairString);
  // const fullKey = await addFullAccessKey(account);
  // const fcKey = await addFunctionCallKey(account, "contract.testnet", ["set_greeting"]);
  // await deleteAccessKey(account, fullKey.getPublicKey().toString());
}

main().catch(console.error);
