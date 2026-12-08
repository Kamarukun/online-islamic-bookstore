import assert from "node:assert/strict";
import test from "node:test";
import { getBooks } from "../src/features/catalog/service";
import { canAccessPath } from "../src/lib/rbac";
import { calculateCoinRedemption } from "../src/lib/inventory-and-coins";

test("pencarian katalog menemukan judul menggunakan huruf Arab dan Latin", () => {
  assert.ok(getBooks({ q: "رياض الصالحين" }).some((book) => book.slug === "riyadhus-shalihin"));
  assert.ok(getBooks({ q: "Riyadhus Shalihin" }).some((book) => book.slug === "riyadhus-shalihin"));
});

test("akses dashboard operasional ditolak bagi role non-admin", () => {
  for (const role of ["guest", "customer", "wholesale_buyer", "partner_educator"] as const) {
    assert.equal(canAccessPath(role, "/dashboard/catalog"), false);
    assert.equal(canAccessPath(role, "/dashboard/finance"), false);
  }
});

test("penukaran Koin Ilmu dibatasi oleh saldo dan persentase total pesanan", () => {
  const redemption = calculateCoinRedemption({
    requestedCoins: 500,
    balance: 100,
    orderTotal: 100_000,
    policy: { rupiahPerCoin: 1_000, maxOrderPercent: 20 }
  });
  assert.deepEqual(redemption, {
    requestedCoins: 500,
    redeemedCoins: 20,
    discountAmount: 20_000,
    remainingBalance: 80
  });
});
