
import Image from "next/image";
import Link from "next/link";
import {
  PawPrint,
  Heart,
  House,
  HandHeart,
  MapPin,
} from "lucide-react";

import Header from "@/components/Header";

export default function HomePage() {
  return (
    <main className="home-page">

      <Header />

      {/* HERO - APRESENTAÇÃO */}

      <section className="hero container" id="inicio">

        <div className="hero-decoration hero-paw-one">
          <PawPrint />
        </div>

        <div className="hero-gallery">

          <div className="hero-photo hero-photo-main">
            <Image
              src="/images/animais-acolhidos.jpg"
              alt="Animais acolhidos pela associação"
              fill
              priority
              sizes="(max-width: 768px) 90vw, 520px"
            />
          </div>

          <div className="hero-photo hero-photo-secondary">
            <Image
              src="/images/animais-acolhidos.jpg"
              alt="Animais que recebem cuidados da ADFASA"
              fill
              sizes="(max-width: 768px) 75vw, 350px"
            />
          </div>

          <PawPrint className="gallery-paw gallery-paw-one" />
          <PawPrint className="gallery-paw gallery-paw-two" />

        </div>

        <div className="hero-content">

          <span className="hero-label">
            Associação Defensora dos Animais
          </span>

          <h1>
            Abrigamos cerca de <strong>900 vidas</strong> que sonham
            com um lar!
          </h1>

          <p>
            Cada animal merece uma oportunidade, carinho e um
            lugar seguro para viver. Juntos, podemos transformar
            histórias e construir um futuro melhor.
          </p>

          <div className="hero-actions">

            <Link href="/doacoes" className="hero-button donation-button">
              Doações
              <HandHeart size={17} />
            </Link>

            <Link href="/adotar" className="hero-button adoption-button">
              Adote um animal
              <House size={17} />
            </Link>

          </div>

        </div>

      </section>


      {/* QUEM SOMOS */}

      <section className="about-section container" id="quem-somos">

        <div className="about-gallery">

          <div className="section-title">
            <span className="title-line"></span>
            <h2>Quem somos?</h2>
          </div>

          <div className="about-photos">

            <div className="about-photo about-photo-one">
              <Image
                src="/images/animais-acolhidos.jpg"
                alt="Cuidados oferecidos aos animais"
                fill
                sizes="(max-width: 768px) 90vw, 420px"
              />
            </div>

            <div className="about-photo about-photo-two">
              <Image
                src="/images/animais-acolhidos.jpg"
                alt="Animais protegidos pela associação"
                fill
                sizes="(max-width: 768px) 90vw, 420px"
              />
            </div>

          </div>

          <Link href="#localizacao" className="location-button">
            Localização
            <MapPin size={16} />
          </Link>

        </div>


        <div className="about-content">

          <h3>
            Associação Defensora dos Animais São Francisco de Assis
            (ADFASA)
          </h3>

          <p>
            Fundada em 2002 por Maria Antônia e Dona Isabel, a ADFASA
            nasceu para proteger quem não pode pedir ajuda.
          </p>

          <div className="about-information">

            <div className="information-item">
              <PawPrint size={19} />

              <p>
                Somos um ponto seguro para cerca de 900 cães e gatos
                sem condições.
              </p>
            </div>

            <div className="information-item">
              <Heart size={19} />

              <p>
                Uma associação sem fins lucrativos, mantida
                exclusivamente por doações.
              </p>
            </div>

          </div>

          <div className="instagram-information">

            <strong>Siga a ADFASA!</strong>

            <p>
              Acompanhe notícias, histórias de adoção e o dia a dia
              do abrigo no Instagram.
            </p>

            <Link
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              @adfasa.sergipe
            </Link>

          </div>

        </div>

      </section>


      {/* PILARES DA ASSOCIAÇÃO */}

      <section className="pillars-section container" id="pilares">

        <div className="pillar-item">

          <Heart size={34} strokeWidth={2.2} />

          <span>Amor pelos animais</span>

        </div>

        <div className="pillar-item">

          <House size={34} strokeWidth={2.2} />

          <span>Compromisso com a causa</span>

        </div>

        <div className="pillar-item">

          <HandHeart size={34} strokeWidth={2.2} />

          <span>Solidariedade</span>

        </div>

      </section>


      {/* ELEMENTOS DECORATIVOS */}

      <div className="bottom-decoration" aria-hidden="true">
        <PawPrint />
        <PawPrint />
      </div>

    </main>
  );
}
