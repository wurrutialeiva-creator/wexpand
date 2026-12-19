import Link from "next/link";
import Logo from "@/components/Logo";
import Tienda from "@/components/Tienda";
import TemplateThumb from "@/components/TemplateThumb";
import { WHATSAPP_NUMBER, YAPE_NUMBER } from "@/lib/config";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-1 text-sm font-medium sm:gap-4">
            <a href="#catalogo" className="hidden px-2 py-1 text-stone-700 hover:text-tinta sm:inline">Catálogo</a>
            <a href="#precios" className="hidden px-2 py-1 text-stone-700 hover:text-tinta sm:inline">Precios</a>
            <a href="#pedido" className="px-2 py-1 text-stone-700 hover:text-tinta">Pedir</a>
            <Link href="/muestra" className="rounded-full bg-tinta px-4 py-2 text-white hover:bg-stone-800">Ver muestra</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-6 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div>
            <p className="inline-flex rounded-full bg-pink-100 px-3 py-1 text-xs font-semibold text-marca-oscuro">
              Tarjetas digitales interactivas · Perú
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.1] sm:text-5xl">
              Una sorpresa que se abre <span className="italic text-marca">con un toque</span>.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-stone-600">
              Tarjetas animadas para el celular: amor, cumpleaños, Navidad, fechas especiales y amistad. Las envías por
              WhatsApp y además te llevas el video en MP4.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#pedido" className="rounded-xl bg-marca px-5 py-3 font-semibold text-white shadow-sm hover:bg-marca-oscuro">
                Pedir mi tarjeta desde S/ 5
              </a>
              <Link href="/muestra" className="rounded-xl border border-stone-300 bg-white px-5 py-3 font-semibold hover:bg-stone-100">
                Ver muestra gratis
              </Link>
            </div>
          </div>
          <div className="relative mx-auto flex h-[420px] w-full max-w-sm items-center justify-center" aria-hidden>
            <div className="absolute left-2 top-10 w-36 -rotate-6 overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5">
              <TemplateThumb id="cumple-vela" className="w-full" eager />
            </div>
            <div className="absolute right-2 top-14 w-36 rotate-6 overflow-hidden rounded-2xl shadow-xl ring-1 ring-black/5">
              <TemplateThumb id="navidad-regalo" className="w-full" eager />
            </div>
            <div className="relative z-10 w-48 overflow-hidden rounded-[1.6rem] border-[6px] border-tinta shadow-2xl">
              <TemplateThumb id="sobre-amor" className="w-full" eager />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <ol className="grid gap-4 sm:grid-cols-3">
            {[
              ["1", "Elige el diseño", "Escoge la ocasión y la plantilla que más te guste."],
              ["2", "Pide por WhatsApp", `Envía tu mensaje y paga por Yape al ${YAPE_NUMBER}.`],
              ["3", "Comparte el enlace", "Recibe tu enlace (3 vistas) y descarga el video MP4."],
            ].map(([n, t, d]) => (
              <li key={n} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tinta text-sm font-bold text-white">{n}</span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-sm text-stone-600">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <Tienda />
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo />
          <p>
            Yape: <strong>{YAPE_NUMBER}</strong> ·{" "}
            <a className="font-medium text-marca hover:underline" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
          <p>© {new Date().getFullYear()} EXPAND</p>
        </div>
      </footer>
    </>
  );
}
