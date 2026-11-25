
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const navigation = [
  { name: "Início", href: "/" },
  { name: "Quem somos", href: "/#quem-somos" },
  { name: "Adotados", href: "/adotados" },
  { name: "Denuncie", href: "/#denuncie" },
  { name: "Doe", href: "/doacoes" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">

        <Link href="/" className="brand" aria-label="ADFASA - Início">
          <Image
            src="/images/logo.png"
            alt="Logo ADFASA"
            width={48}
            height={48}
            priority
          />
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`main-navigation ${menuOpen ? "is-open" : ""}`}>
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`navigation-link ${
                item.name === "Denuncie" ? "nav-highlight" : ""
              }`}
              onClick={() => setMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}

          <Link
            href="/#contato"
            className="navigation-contact"
            onClick={() => setMenuOpen(false)}
          >
            Contato
          </Link>
        </nav>

      </div>
    </header>
  );
}
