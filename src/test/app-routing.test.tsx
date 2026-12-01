import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { cartQuantity, paymentSummary, stockStatus, validEAN13 } from "@/lib/store/domain";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const paths = [
    "/",
    "/change-password",
    "/dashboard",
    "/pos",
    "/sales",
    "/debts",
    "/products",
    "/warehouse",
    "/scanner",
    "/suppliers",
    "/finance",
    "/reports",
    "/notifications",
    "/audit",
    "/settings",
  ];

  it("matches all store routes without falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of paths) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId, path).not.toBe(rootRouteId);
    }
  });
});

describe("Store domain rules", () => {
  it("treats zero as out and stock at or below minimum as low", () => {
    expect(stockStatus(0, 5)).toBe("out");
    expect(stockStatus(5, 5)).toBe("low");
    expect(stockStatus(6, 5)).toBe("ok");
  });

  it("prevents cart quantities below zero or above available stock", () => {
    expect(cartQuantity(1, 2, 5)).toBe(3);
    expect(() => cartQuantity(4, 2, 5)).toThrow();
    expect(() => cartQuantity(0, -1, 5)).toThrow();
  });

  it("splits received cash/card separately from unpaid debt", () => {
    expect(paymentSummary(100000, 40000, 25000)).toEqual({ received: 65000, debt: 35000 });
    expect(() => paymentSummary(100000, 60000, 50000)).toThrow();
  });

  it("validates EAN-13 check digits", () => {
    expect(validEAN13("4006381333931")).toBe(true);
    expect(validEAN13("4006381333932")).toBe(false);
  });
});
