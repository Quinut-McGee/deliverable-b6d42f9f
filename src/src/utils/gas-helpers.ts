/**
 * Gas Estimation and Formatting Utilities
 *
 * NEAR gas is measured in units where 1 TGas (teragas) = 10^12 gas units.
 * The maximum gas per transaction is 300 TGas.
 */

import { teraToGas, gigaToGas } from "near-api-js";

// ── Constants ────────────────────────────────────────────────────────

/** Maximum gas allowed per transaction (300 TGas) */
export const MAX_GAS = teraToGas("300");

/** Default gas for a simple function call (30 TGas) */
export const DEFAULT_CALL_GAS = teraToGas("30");

/** Gas for a simple transfer (~0.45 TGas) */
export const TRANSFER_GAS = teraToGas("0.5");

/** Gas for a cross-contract call + callback (60 TGas) */
export const XCC_GAS = teraToGas("60");

/** Gas for a storage deposit call (5 TGas) */
export const STORAGE_DEPOSIT_GAS = teraToGas("5");

// ── Conversion Helpers ───────────────────────────────────────────────

/**
 * Convert TGas to gas units.
 *
 * @example
 * tgas(30) // 30_000_000_000_000n (30 TGas)
 */
export function tgas(amount: number): bigint {
  return teraToGas(amount.toString());
}

/**
 * Convert GGas to gas units.
 *
 * @example
 * ggas(5) // 5_000_000_000n (5 GGas)
 */
export function ggas(amount: number): bigint {
  return gigaToGas(amount.toString());
}

// ── Display Helpers ──────────────────────────────────────────────────

/**
 * Format gas units to a human-readable string.
 *
 * @example
 * formatGas(30_000_000_000_000n) // "30 TGas"
 * formatGas(5_000_000_000n)      // "5 GGas"
 */
export function formatGas(gas: bigint): string {
  const tgasValue = Number(gas) / 1e12;
  if (tgasValue >= 1) {
    return `${tgasValue} TGas`;
  }
  const ggasValue = Number(gas) / 1e9;
  return `${ggasValue} GGas`;
}

/**
 * Calculate gas cost estimate in NEAR (approximate).
 *
 * Gas price fluctuates per block. This uses a typical value
 * of 1e8 yoctoNEAR per gas unit for estimation.
 */
export function estimateGasCostNear(gas: bigint): string {
  const TYPICAL_GAS_PRICE = 1e8; // yoctoNEAR per gas unit
  const costYocto = Number(gas) * TYPICAL_GAS_PRICE;
  const costNear = costYocto / 1e24;
  return costNear.toFixed(6);
}

// ── Gas Budget Helpers ───────────────────────────────────────────────

/**
 * Split gas budget between a cross-contract call and its callback.
 *
 * @example
 * const { callGas, callbackGas } = splitGas(tgas(60), 0.6);
 * // callGas = 36 TGas, callbackGas = 24 TGas
 */
export function splitGas(
  totalGas: bigint,
  callRatio: number = 0.5,
): { callGas: bigint; callbackGas: bigint } {
  const callGas = BigInt(Math.floor(Number(totalGas) * callRatio));
  const callbackGas = totalGas - callGas;
  return { callGas, callbackGas };
}
