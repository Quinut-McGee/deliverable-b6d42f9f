/**
 * Account Operation Tests
 *
 * Tests for account utilities, key generation, and balance formatting.
 * These validate the TypeScript helpers without requiring network access.
 */

import { describe, it, expect } from "vitest";
import { KeyPair } from "near-api-js";
import { keyToImplicitAddress } from "near-api-js";
import { nearToYocto, yoctoToNear } from "near-api-js";
import { NEAR } from "near-api-js/tokens";
import { generateSeedPhrase, parseSeedPhrase } from "near-api-js/seed-phrase";
import {
  formatToYocto,
  formatFromYocto,
  parseNear,
  displayNear,
  formatNearDisplay,
  formatNearFixed,
} from "../src/utils/format-near";

describe("Key Generation", () => {
  it("generates a random key pair", () => {
    const keyPair = KeyPair.fromRandom();
    const publicKey = keyPair.getPublicKey().toString();

    expect(publicKey).toMatch(/^ed25519:/);
    expect(publicKey.length).toBeGreaterThan(44);
  });

  it("generates unique key pairs", () => {
    const key1 = KeyPair.fromRandom();
    const key2 = KeyPair.fromRandom();

    expect(key1.getPublicKey().toString()).not.toBe(
      key2.getPublicKey().toString(),
    );
  });

  it("derives implicit account ID from public key", () => {
    const keyPair = KeyPair.fromRandom();
    const implicitId = keyToImplicitAddress(keyPair.getPublicKey());

    // Implicit account IDs are 64-char hex strings
    expect(implicitId).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("Seed Phrases", () => {
  it("generates a 12-word seed phrase", () => {
    const { seedPhrase, keyPair } = generateSeedPhrase();

    const words = seedPhrase.split(" ");
    expect(words.length).toBe(12);
    expect(keyPair.getPublicKey().toString()).toMatch(/^ed25519:/);
  });

  it("recovers the same key from a seed phrase", () => {
    const { seedPhrase, keyPair } = generateSeedPhrase();
    const recovered = parseSeedPhrase(seedPhrase);

    expect(recovered.getPublicKey().toString()).toBe(
      keyPair.getPublicKey().toString(),
    );
  });
});

describe("NEAR Unit Conversions", () => {
  it("converts NEAR to yoctoNEAR with nearToYocto", () => {
    expect(nearToYocto("1")).toBe("1000000000000000000000000");
    expect(nearToYocto("0.1")).toBe("100000000000000000000000");
  });

  it("converts yoctoNEAR to NEAR with yoctoToNear", () => {
    expect(yoctoToNear("1000000000000000000000000")).toBe("1");
    expect(yoctoToNear("100000000000000000000000")).toBe("0.1");
  });

  it("converts with NEAR token class", () => {
    expect(NEAR.toUnits("1.5")).toBe(1500000000000000000000000n);
    expect(NEAR.toDecimal("1500000000000000000000000")).toBe("1.5");
  });

  it("handles zero values", () => {
    expect(nearToYocto("0")).toBe("0");
    expect(yoctoToNear("0")).toBe("0");
  });
});

describe("Format Utilities", () => {
  it("formatToYocto converts NEAR string", () => {
    expect(formatToYocto("2.5")).toBe(nearToYocto("2.5"));
  });

  it("formatFromYocto converts yoctoNEAR string", () => {
    expect(formatFromYocto("2500000000000000000000000")).toBe("2.5");
  });

  it("parseNear returns BigInt", () => {
    const result = parseNear("1");
    expect(typeof result).toBe("bigint");
    expect(result).toBe(1000000000000000000000000n);
  });

  it("displayNear formats BigInt to string", () => {
    expect(displayNear(1500000000000000000000000n)).toBe("1.5");
  });

  it("formatNearDisplay adds NEAR suffix", () => {
    expect(formatNearDisplay("1000000000000000000000000")).toBe("1 NEAR");
  });

  it("formatNearFixed controls decimal places", () => {
    expect(formatNearFixed("1500000000000000000000000", 2)).toBe("1.50");
    expect(formatNearFixed("1500000000000000000000000", 4)).toBe("1.5000");
  });
});
