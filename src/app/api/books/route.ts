import { NextRequest, NextResponse } from "next/server";
import { catalogQuerySchema } from "@/features/catalog/schema";
import { getBooks } from "@/features/catalog/service";

export function GET(request: NextRequest) {
  const parsed = catalogQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries())
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter katalog tidak valid.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const filters = {
    ...parsed.data,
    inStock: parsed.data.inStock === "true"
  };
  return NextResponse.json({ data: getBooks(filters), count: getBooks(filters).length });
}
