/**
 * Account Creation on NEAR Protocol
 *
 * Demonstrates creating both implicit accounts (derived from key pairs)
 * and named sub-accounts using near-api-js.
 */

import {
  Account,
  JsonRpcProvider,
  KeyPair,
  KeyPairSigner,
  KeyPairString,
  actions,
} from "near-api-js";
import { keyToImplicitAddress } from "near-api-js";
import { nearToYocto, teraToGas } from "near-api-js";

const TESTNET_RPC = "https://test.rpc.fastnear.com";

/**
 * Create an implicit account.
 *
 * Implicit accounts are derived from a public key and come into existence
 * when they receive their first NEAR transfer.
 */
export async function createImplicitAccount(
  provider: JsonRpcProvider,
): Promise<{ accountId: string; keyPair: KeyPair }> {
  // Generate a random key pair
  const keyPair = KeyPair.fromRandom();

  // Derive the implicit account ID from the public key
  const accountId = keyToImplicitAddress(keyPair.getPublicKey());

  console.log("Implicit account ID:", accountId);
  console.log("Public key:", keyPair.getPublicKey().toString());

  // The account doesn't exist on-chain yet — it will be created
  // automatically when it receives its first NEAR transfer.
  return { accountId, keyPair };
}

/**
 * Fund an implicit account to bring it into existence.
 */
export async function fundImplicitAccount(
  funderAccount: Account,
  implicitAccountId: string,
  amountNear: string = "0.1",
): Promise<void> {
  await funderAccount.transfer({
    receiverId: implicitAccountId,
    amount: BigInt(nearToYocto(amountNear)),
  });

  console.log(`Funded ${implicitAccountId} with ${amountNear} NEAR`);
}

/**
 * Create a named sub-account.
 *
 * Any account can create sub-accounts under its namespace.
 * For example, "alice.testnet" can create "app.alice.testnet".
 */
export async function createNamedSubAccount(
  parentAccount: Account,
  subAccountName: string,
  initialBalanceNear: string = "1",
): Promise<{ accountId: string; keyPair: KeyPair }> {
  const newKeyPair = KeyPair.fromRandom();
  const subAccountId = `${subAccountName}.${parentAccount.accountId}`;

  await parentAccount.signAndSendTransaction({
    receiverId: subAccountId,
    actions: [
      actions.createAccount(),
      actions.addFullAccessKey(newKeyPair.getPublicKey()),
      actions.transfer(nearToYocto(initialBalanceNear)),
    ],
  });

  console.log(`Created sub-account: ${subAccountId}`);
  return { accountId: subAccountId, keyPair: newKeyPair };
}

// --- Example usage ---

async function main() {
  const provider = new JsonRpcProvider({ url: TESTNET_RPC });

  // 1. Create an implicit account
  const { accountId: implicitId, keyPair } =
    await createImplicitAccount(provider);

  // 2. Create a named sub-account (requires a funded parent account)
  // Uncomment and provide your credentials:
  // const parent = new Account("your-account.testnet", provider, "ed25519:..." as KeyPairString);
  // const { accountId } = await createNamedSubAccount(parent, "myapp");
}

main().catch(console.error);
