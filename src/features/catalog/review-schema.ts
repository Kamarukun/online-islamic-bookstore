import { z } from "zod";

export const bookReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(10, "Ulasan minimal 10 karakter.").max(1000)
});
