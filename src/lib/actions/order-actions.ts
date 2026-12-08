"use server";

import { z } from "zod";
import { getAuthorizedActionContext, getErrorMessage } from "@/lib/actions/server-guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const createOrderSchema = z.object({
  items: z.array(z.object({
    variant_id: z.string().uuid(),
    quantity: z.number().int().min(1).max(100)
  })).min(1).max(30),
  shipping_address: z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().regex(/^\+?[0-9]{9,15}$/),
    email: z.email(),
    street: z.string().trim().min(8).max(240),
    city: z.string().trim().min(2).max(80),
    province: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().regex(/^[0-9A-Za-z]{4,10}$/)
  }).strict(),
  shipping_method: z.enum(["regular", "cargo"]),
  distance_km: z.number().finite().min(0).max(6_000),
  payment_plan: z.enum(["full", "down_payment", "pre_order"]),
  coins_to_redeem: z.number().int().min(0).max(1_000_000),
  deposit_percent: z.number().min(1).max(100).optional()
}).superRefine((request, context) => {
  const variantIds = request.items.map((item) => item.variant_id);
  if (new Set(variantIds).size !== variantIds.length) {
    context.addIssue({ code: "custom", path: ["items"], message: "Varian duplikat harus digabung." });
  }
});

export async function createOrderAction(input: unknown) {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data pesanan belum valid." };
  const context = await getAuthorizedActionContext([
    "customer", "wholesale_buyer", "partner_educator", "super_admin"
  ]);
  if (!context.configured) return { ok: false as const, error: "Checkout tersimpan memerlukan konfigurasi Supabase." };
  if (!context.user || !context.profile || context.profile.role === "guest") {
    return { ok: false as const, error: "Masuk diperlukan untuk membuat pesanan." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("create_order_atomic", {
      p_items: parsed.data.items,
      p_shipping_address: parsed.data.shipping_address,
      p_shipping_method: parsed.data.shipping_method,
      p_payment_plan: parsed.data.payment_plan,
      p_distance_km: parsed.data.distance_km,
      p_coins_to_redeem: parsed.data.coins_to_redeem,
      p_deposit_percent: parsed.data.deposit_percent ?? 30
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, orderId: data };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Pesanan tidak dapat dibuat.") };
  }
}

export async function settleOrderAction(input: unknown) {
  const parsed = z.object({
    orderId: z.string().uuid(),
    action: z.enum(["settle", "complete", "cancel", "refund"]),
    amount: z.number().int().min(0).optional()
  }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Instruksi pesanan belum valid." };
  const context = await getAuthorizedActionContext(["finance_admin", "super_admin"]);
  if (!context.configured) return { ok: false as const, error: "Supabase belum dikonfigurasi." };
  if (!context.profile) return { ok: false as const, error: "Akses keuangan diperlukan." };

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("settle_order_dp_or_refund", {
      p_order_id: parsed.data.orderId,
      p_action: parsed.data.action,
      p_amount: parsed.data.amount ?? null
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: getErrorMessage(error, "Perubahan pesanan gagal.") };
  }
}
