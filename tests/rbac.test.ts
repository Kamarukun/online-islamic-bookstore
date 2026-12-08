import assert from "node:assert/strict";
import test from "node:test";
import {
  APP_ROLES,
  canAccessPath,
  getDashboardLandingPath,
  getDashboardNavigation,
  isLocalHostname
} from "../src/lib/rbac";

test("matriks peran mencakup dua belas role yang diminta", () => {
  assert.equal(APP_ROLES.length, 12);
  assert.deepEqual(APP_ROLES, [
    "guest",
    "customer",
    "wholesale_buyer",
    "partner_educator",
    "content_curator",
    "catalog_admin",
    "warehouse_admin",
    "partnership_admin",
    "finance_admin",
    "customer_service",
    "super_admin",
    "business_owner"
  ]);
});

test("akses sub-rute dashboard dibatasi pada role modul dan super admin", () => {
  assert.equal(canAccessPath("catalog_admin", "/dashboard/catalog"), true);
  assert.equal(canAccessPath("catalog_admin", "/dashboard/catalog/books/edit"), true);
  assert.equal(canAccessPath("catalog_admin", "/dashboard/finance"), false);
  assert.equal(canAccessPath("finance_admin", "/dashboard/finance"), true);
  assert.equal(canAccessPath("business_owner", "/dashboard/analytics"), true);
  assert.equal(canAccessPath("business_owner", "/dashboard/system"), false);
  assert.equal(canAccessPath("super_admin", "/dashboard/system"), true);
  assert.equal(canAccessPath("guest", "/dashboard"), false);
  assert.equal(canAccessPath("customer", "/dashboard/account"), true);
  assert.equal(canAccessPath("customer", "/dashboard/catalog"), false);
});

test("tautan dan rute landing mengikuti role aktif", () => {
  assert.equal(getDashboardLandingPath("customer"), "/dashboard/account");
  assert.equal(getDashboardLandingPath("warehouse_admin"), "/dashboard/warehouse");
  assert.equal(getDashboardLandingPath("guest"), "/akses-ditolak?reason=guest");
  assert.ok(getDashboardNavigation("super_admin").some((item) => item.href === "/dashboard/system"));
  assert.ok(getDashboardNavigation("business_owner").every((item) => item.href === "/dashboard/analytics"));
});

test("host role switcher terbatas ke hostname loopback", () => {
  assert.equal(isLocalHostname("localhost"), true);
  assert.equal(isLocalHostname("127.0.0.1"), true);
  assert.equal(isLocalHostname("[::1]"), true);
  assert.equal(isLocalHostname("example.com"), false);
});
