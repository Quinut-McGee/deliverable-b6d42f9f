/**
 * NEAR / yoctoNEAR Conversion Utilities
 *
 * NEAR uses yoctoNEAR (1 NEAR = 10^24 yoctoNEAR) as its base unit,
 * similar to how Ethereum uses wei. These utilities help convert between
 * human-readable NEAR amounts and on-chain yoctoNEAR values.
 */

import { nearToYocto, yoctoToNear } from "near-api-js";
import { NEAR } from "near-api-js/tokens";

// ── Constants ────────────────────────────────────────────────────────

/** 1 NEAR in yoctoNEAR */
export const ONE_NEAR = "1000000000000000000000000";

/** Number of decimal places in NEAR */
export const NEAR_DECIMALS = 24;

// ── Conversion Functions ─────────────────────────────────────────────

/**
 * Convert a human-readable NEAR amount to yoctoNEAR string.
 *
 * @example
 * formatToYocto("1.5") // "1500000000000000000000000"
 */
export function formatToYocto(nearAmount: string): string {
  return nearToYocto(nearAmount);
}

/**
 * Convert a yoctoNEAR string to human-readable NEAR.
 *
 * @example
 * formatFromYocto("1500000000000000000000000") // "1.5"
 */
export function formatFromYocto(yoctoAmount: string): string {
  return yoctoToNear(yoctoAmount);
}

/**
 * Convert NEAR to yoctoNEAR as a BigInt (useful for arithmetic).
 *
 * @example
 * parseNear("1.5") // 1500000000000000000000000n
 */
export function parseNear(nearAmount: string): bigint {
  return NEAR.toUnits(nearAmount);
}

/**
 * Format yoctoNEAR BigInt to NEAR string.
 *
 * @example
 * displayNear(1500000000000000000000000n) // "1.5"
 */
export function displayNear(yoctoAmount: bigint): string {
  return NEAR.toDecimal(yoctoAmount.toString());
}

/**
 * Format a NEAR amount with a symbol suffix.
 *
 * @example
 * formatNearDisplay("1500000000000000000000000") // "1.5 NEAR"
 */
export function formatNearDisplay(yoctoAmount: string): string {
  return `${yoctoToNear(yoctoAmount)} NEAR`;
}

/**
 * Format yoctoNEAR with fixed decimal places.
 *
 * @example
 * formatNearFixed("1500000000000000000000000", 2) // "1.50"
 */
export function formatNearFixed(yoctoAmount: string, decimals: number = 2): string {
  const near = parseFloat(yoctoToNear(yoctoAmount));
  return near.toFixed(decimals);
}
