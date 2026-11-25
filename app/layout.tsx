
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ADFASA | Proteção Animal",
  description:
    "Associação Defensora dos Animais São Francisco de Assis. Proteção, cuidado e amor pelos animais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
