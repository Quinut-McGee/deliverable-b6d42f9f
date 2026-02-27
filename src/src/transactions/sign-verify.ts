/**
 * Transaction Signing Patterns
 *
 * Demonstrates manual transaction construction, signing, and
 * NEP-413 message signing for off-chain authentication.
 */

import {
  Account,
  JsonRpcProvider,
  KeyPair,
  KeyPairSigner,
  KeyPairString,
  actions,
} from "near-api-js";
import { nearToYocto, teraToGas } from "near-api-js";
import { signMessage, verifyMessage } from "near-api-js/nep413";

const TESTNET_RPC = "https://test.rpc.fastnear.com";

/**
 * Manually construct, sign, and send a transaction.
 *
 * Useful when the signer is separate from the account,
 * or when you need fine-grained control over the process.
 */
export async function manualSignAndSend(
  provider: JsonRpcProvider,
  accountId: string,
  privateKey: KeyPairString,
  receiverId: string,
  amountNear: string,
) {
  const signer = KeyPairSigner.fromSecretKey(privateKey);
  const account = new Account(accountId, provider);

  // 1. Create the unsigned transaction
  const transaction = await account.createTransaction({
    receiverId,
    actions: [actions.transfer(nearToYocto(amountNear))],
    publicKey: await signer.getPublicKey(),
  });

  // 2. Sign it
  const signResult = await signer.signTransaction(transaction);

  // 3. Send the signed transaction
  const result = await provider.sendTransaction(signResult.signedTransaction);

  console.log("Transaction sent:");
  console.log("  Hash:", result.transaction.hash);
  console.log("  Status:", JSON.stringify(result.status));

  return result;
}

/**
 * Sign a message for off-chain authentication (NEP-413).
 *
 * This proves account ownership without creating a blockchain transaction.
 * Commonly used for login/authentication flows.
 */
export async function signAuthMessage(
  account: Account,
  message: string,
  recipient: string,
) {
  const nonce = crypto.getRandomValues(new Uint8Array(32));

  const signed = await signMessage({
    signerAccount: account,
    payload: {
      message,
      recipient,
      nonce,
    },
  });

  console.log("Signed message:");
  console.log("  Message:", message);
  console.log("  Recipient:", recipient);
  console.log("  Signature:", signed.signature);

  return { signed, nonce };
}

/**
 * Verify a signed message (NEP-413).
 *
 * Run this on the server side to verify the user's identity.
 */
export async function verifyAuthMessage(
  provider: JsonRpcProvider,
  signerAccountId: string,
  signerPublicKey: string,
  signature: string,
  message: string,
  recipient: string,
  nonce: Uint8Array,
): Promise<boolean> {
  try {
    await verifyMessage({
      signerAccountId,
      signerPublicKey,
      signature,
      payload: { message, recipient, nonce },
      provider,
    });

    console.log("Message verification: PASSED");
    return true;
  } catch (error) {
    console.error("Message verification: FAILED", error);
    return false;
  }
}

// --- Example usage ---

async function main() {
  const provider = new JsonRpcProvider({ url: TESTNET_RPC });

  // Manual signing
  // const result = await manualSignAndSend(
  //   provider,
  //   "alice.testnet",
  //   "ed25519:..." as KeyPairString,
  //   "bob.testnet",
  //   "0.1",
  // );

  // NEP-413 authentication flow
  // const keyPair = KeyPair.fromRandom();
  // const account = new Account("alice.testnet", provider, new KeyPairSigner(keyPair));
  // const { signed, nonce } = await signAuthMessage(account, "Login to MyApp", "myapp.near");
  // const valid = await verifyAuthMessage(
  //   provider,
  //   "alice.testnet",
  //   keyPair.getPublicKey().toString(),
  //   signed.signature,
  //   "Login to MyApp",
  //   "myapp.near",
  //   nonce,
  // );
}

main().catch(console.error);
