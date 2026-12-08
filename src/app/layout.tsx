import type { Metadata } from "next";
import { StoreProvider } from "@/providers/store-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Darul Ilmi — Toko Kitab & Pembelajaran Islam",
  description:
    "Temukan kitab, buku Islam, dan panduan belajar pilihan di Darul Ilmi."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
