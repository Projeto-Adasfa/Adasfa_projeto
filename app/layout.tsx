
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: {
    default: "ADASFA | Adoção e Proteção Animal",
    template: "%s | ADASFA",
  },
  description:
    "Conheça a Associação Defensora dos Animais São Francisco de Assis. Apoie a proteção animal, contribua e acompanhe as iniciativas de adoção responsável.",
  applicationName: "ADASFA",
  keywords: [
    "ADASFA",
    "Associação Defensora dos Animais São Francisco de Assis",
    "adoção responsável",
    "proteção animal",
    "adoção de cães e gatos",
    "doação para animais",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "ADASFA",
    title: "ADASFA | Adoção e Proteção Animal",
    description:
      "Apoie a proteção animal e conheça as iniciativas da Associação Defensora dos Animais São Francisco de Assis.",
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? { images: [{ url: "/images/animais-acolhidos.jpg", alt: "Animais acolhidos pela ADASFA" }] }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "ADASFA | Adoção e Proteção Animal",
    description:
      "Apoie a proteção animal e conheça as iniciativas da Associação Defensora dos Animais São Francisco de Assis.",
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? { images: ["/images/animais-acolhidos.jpg"] }
      : {}),
  },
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
