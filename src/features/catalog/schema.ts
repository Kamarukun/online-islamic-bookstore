import { z } from "zod";

const optionalText = z.string().trim().max(100).optional();

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: optionalText,
  school: optionalText,
  difficulty: optionalText,
  publisher: optionalText,
  paper: optionalText,
  coverType: optionalText,
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  inStock: z.enum(["true", "false"]).optional(),
  sort: z.enum(["popular", "newest", "price-asc", "price-desc"]).default("popular")
}).refine(
  (filters) =>
    filters.minPrice === undefined ||
    filters.maxPrice === undefined ||
    filters.minPrice <= filters.maxPrice,
  { message: "Harga minimum tidak boleh melebihi harga maksimum." }
);
