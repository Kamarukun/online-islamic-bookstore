export const APP_ROLES = [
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
] as const;

export type AppRole = (typeof APP_ROLES)[number];
export const DEV_ROLE_COOKIE = "darul-ilmi-dev-role";

export const ROLE_LABELS: Record<AppRole, string> = {
  guest: "Tamu",
  customer: "Pelanggan",
  wholesale_buyer: "Pembeli Grosir",
  partner_educator: "Mitra Pendidik",
  content_curator: "Kurator Konten",
  catalog_admin: "Admin Katalog",
  warehouse_admin: "Admin Gudang",
  partnership_admin: "Admin Kemitraan",
  finance_admin: "Admin Keuangan",
  customer_service: "Layanan Pelanggan",
  super_admin: "Super Admin",
  business_owner: "Pemilik Bisnis"
};

export const ROLE_PERMISSIONS: Record<AppRole, readonly string[]> = {
  guest: ["catalog:read", "roadmap:read", "analytics:public", "promotion:read", "shipping:estimate"],
  customer: ["catalog:read", "roadmap:read", "order:self", "coin:self", "wishlist:self", "review:create", "tracking:self"],
  wholesale_buyer: ["catalog:read", "order:self", "order:collective", "pricing:wholesale"],
  partner_educator: ["catalog:read", "order:self", "coin:self", "pricing:verified-partner", "partnership:self"],
  content_curator: ["roadmap:manage", "book:relate", "fihris:manage", "curriculum:manage"],
  catalog_admin: ["book:manage", "variant:manage", "price:manage"],
  warehouse_admin: ["stock:manage", "reservation:manage", "packing:manage", "shipment:plan"],
  partnership_admin: ["partnership:review", "partnership:verify", "wholesale:review"],
  finance_admin: ["payment:read", "deposit:manage", "settlement:manage", "refund:manage", "payment:report"],
  customer_service: ["ticket:manage", "consultation:manage"],
  super_admin: ["*"],
  business_owner: ["analytics:business", "report:business"]
};

const authenticatedRoles = APP_ROLES.filter((role) => role !== "guest");

export const PROTECTED_ROUTE_RULES: ReadonlyArray<{
  prefix: string;
  roles: readonly AppRole[];
}> = [
  { prefix: "/dashboard/analytics", roles: ["business_owner", "super_admin"] },
  { prefix: "/dashboard/catalog", roles: ["catalog_admin", "super_admin"] },
  { prefix: "/dashboard/curation", roles: ["content_curator", "super_admin"] },
  { prefix: "/dashboard/warehouse", roles: ["warehouse_admin", "super_admin"] },
  { prefix: "/dashboard/finance", roles: ["finance_admin", "super_admin"] },
  { prefix: "/dashboard/partnerships", roles: ["partnership_admin", "super_admin"] },
  { prefix: "/dashboard/support", roles: ["customer_service", "super_admin"] },
  { prefix: "/dashboard/system", roles: ["super_admin"] },
  { prefix: "/dashboard/account", roles: ["customer", "wholesale_buyer", "partner_educator", "super_admin"] },
  { prefix: "/dashboard", roles: ["business_owner", "super_admin"] },
  { prefix: "/admin/katalog", roles: ["catalog_admin", "super_admin"] },
  { prefix: "/admin/kurasi", roles: ["content_curator", "super_admin"] },
  { prefix: "/admin/gudang", roles: ["warehouse_admin", "super_admin"] },
  { prefix: "/admin/kemitraan", roles: ["partnership_admin", "super_admin"] },
  { prefix: "/admin/keuangan", roles: ["finance_admin", "super_admin"] },
  { prefix: "/admin/layanan", roles: ["customer_service", "super_admin"] },
  { prefix: "/admin/laporan", roles: ["business_owner", "super_admin"] },
  { prefix: "/admin", roles: ["super_admin"] },
  { prefix: "/wholesale", roles: ["wholesale_buyer", "super_admin"] },
  { prefix: "/partner", roles: ["partner_educator", "partnership_admin", "super_admin"] },
  { prefix: "/finance", roles: ["finance_admin", "super_admin"] },
  { prefix: "/warehouse", roles: ["warehouse_admin", "super_admin"] },
  { prefix: "/akun", roles: authenticatedRoles }
];

export const DASHBOARD_NAVIGATION: ReadonlyArray<{
  href: string;
  label: string;
  roles: readonly AppRole[];
}> = [
  { href: "/dashboard/analytics", label: "Analitik bisnis", roles: ["business_owner", "super_admin"] },
  { href: "/dashboard/catalog", label: "Katalog & harga", roles: ["catalog_admin", "super_admin"] },
  { href: "/dashboard/curation", label: "Kurasi & roadmap", roles: ["content_curator", "super_admin"] },
  { href: "/dashboard/warehouse", label: "Gudang & pengiriman", roles: ["warehouse_admin", "super_admin"] },
  { href: "/dashboard/finance", label: "Keuangan", roles: ["finance_admin", "super_admin"] },
  { href: "/dashboard/partnerships", label: "Kemitraan", roles: ["partnership_admin", "super_admin"] },
  { href: "/dashboard/support", label: "Layanan pelanggan", roles: ["customer_service", "super_admin"] },
  { href: "/dashboard/system", label: "Manajemen sistem", roles: ["super_admin"] },
  { href: "/dashboard/account", label: "Akun & pesanan", roles: ["customer", "wholesale_buyer", "partner_educator"] }
];

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && APP_ROLES.includes(value as AppRole);
}

export function canAccessPath(role: AppRole, pathname: string): boolean {
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const rule = [...PROTECTED_ROUTE_RULES]
    .filter(({ prefix }) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];
  return !rule || rule.roles.includes(role);
}

export function getDashboardNavigation(role: AppRole) {
  return DASHBOARD_NAVIGATION.filter((item) => item.roles.includes(role));
}

export function getDashboardLandingPath(role: AppRole): string {
  if (role === "guest") return "/akses-ditolak?reason=guest";
  if (role === "business_owner" || role === "super_admin") return "/dashboard/analytics";
  if (role === "customer" || role === "wholesale_buyer" || role === "partner_educator") {
    return "/dashboard/account";
  }
  const navigationItem = DASHBOARD_NAVIGATION.find((item) => item.roles.includes(role));
  return navigationItem?.href ?? "/akses-ditolak";
}

export function isLocalHostname(hostname: string): boolean {
  return ["localhost", "127.0.0.1", "::1"].includes(hostname.replace(/^\[|\]$/g, "").toLowerCase());
}

export function isLocalRoleSwitcherEnabled(hostname: string): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.DARUL_ILMI_DEV_ROLE_SWITCHER === "true" &&
    isLocalHostname(hostname)
  );
}
