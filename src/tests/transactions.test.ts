/**
 * Transaction Tests
 *
 * Tests for transaction-related utilities: gas helpers, action construction,
 * and unit conversions.
 */

import { describe, it, expect } from "vitest";
import { teraToGas, gigaToGas, actions, nearToYocto } from "near-api-js";
import {
  tgas,
  ggas,
  formatGas,
  estimateGasCostNear,
  splitGas,
  MAX_GAS,
  DEFAULT_CALL_GAS,
  XCC_GAS,
} from "../src/utils/gas-helpers";

describe("Gas Conversions", () => {
  it("converts TGas to gas units", () => {
    expect(teraToGas("1")).toBe(1_000_000_000_000n);
    expect(teraToGas("30")).toBe(30_000_000_000_000n);
  });

  it("converts GGas to gas units", () => {
    expect(gigaToGas("1")).toBe(1_000_000_000n);
    expect(gigaToGas("5")).toBe(5_000_000_000n);
  });

  it("tgas helper works", () => {
    expect(tgas(30)).toBe(teraToGas("30"));
    expect(tgas(1)).toBe(teraToGas("1"));
  });

  it("ggas helper works", () => {
    expect(ggas(5)).toBe(gigaToGas("5"));
  });
});

describe("Gas Constants", () => {
  it("MAX_GAS is 300 TGas", () => {
    expect(MAX_GAS).toBe(teraToGas("300"));
  });

  it("DEFAULT_CALL_GAS is 30 TGas", () => {
    expect(DEFAULT_CALL_GAS).toBe(teraToGas("30"));
  });

  it("XCC_GAS is 60 TGas", () => {
    expect(XCC_GAS).toBe(teraToGas("60"));
  });
});

describe("Gas Formatting", () => {
  it("formats TGas values", () => {
    expect(formatGas(30_000_000_000_000n)).toBe("30 TGas");
    expect(formatGas(1_000_000_000_000n)).toBe("1 TGas");
  });

  it("formats GGas values", () => {
    expect(formatGas(5_000_000_000n)).toBe("5 GGas");
  });

  it("estimates gas cost in NEAR", () => {
    const cost = estimateGasCostNear(tgas(30));
    const costNum = parseFloat(cost);
    expect(costNum).toBeGreaterThan(0);
    expect(costNum).toBeLessThan(1); // 30 TGas should cost << 1 NEAR
  });
});

describe("Gas Splitting", () => {
  it("splits gas evenly by default", () => {
    const total = tgas(60);
    const { callGas, callbackGas } = splitGas(total);
    expect(callGas).toBe(tgas(30));
    expect(callbackGas).toBe(tgas(30));
  });

  it("splits gas by custom ratio", () => {
    const total = tgas(100);
    const { callGas, callbackGas } = splitGas(total, 0.7);
    expect(callGas).toBe(tgas(70));
    expect(callbackGas).toBe(tgas(30));
  });

  it("preserves total gas", () => {
    const total = tgas(60);
    const { callGas, callbackGas } = splitGas(total, 0.6);
    expect(callGas + callbackGas).toBe(total);
  });
});

describe("Actions", () => {
  it("creates a transfer action", () => {
    const action = actions.transfer(nearToYocto("1"));
    expect(action).toBeDefined();
  });

  it("creates a function call action", () => {
    const action = actions.functionCall(
      "set_greeting",
      { greeting: "Hello" },
      teraToGas("30"),
      nearToYocto("0"),
    );
    expect(action).toBeDefined();
  });

  it("creates a createAccount action", () => {
    const action = actions.createAccount();
    expect(action).toBeDefined();
  });

  it("creates a deleteAccount action", () => {
    const action = actions.deleteAccount("beneficiary.testnet");
    expect(action).toBeDefined();
  });
});
