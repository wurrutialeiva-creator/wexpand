"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import TemplateThumb from "@/components/TemplateThumb";
import {
  CATEGORIAS, LIMITES, PLANES, PLANTILLAS, formatoSoles, nombreCategoria,
  type CategoriaId, type PlanId, type PlantillaId,
} from "@/lib/catalog";
import { YAPE_NUMBER, enlaceWhatsApp } from "@/lib/config";

type Filtro = "todas" | CategoriaId;

type Errores = Partial<Record<"destinatario" | "mensaje" | "musica", string>>;

export default function Tienda() {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [categoria, setCategoria] = useState<CategoriaId>("amor");
  const [plantilla, setPlantilla] = useState<PlantillaId>("sobre-amor");
  const [destinatario, setDestinatario] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [plan, setPlan] = useState<PlanId>("estandar");
  const [conMusica, setConMusica] = useState(false);
  const [musica, setMusica] = useState("");
  const [cliente, setCliente] = useState("");
  const [errores, setErrores] = useState<Errores>({});

  const visibles = useMemo(
    () => (filtro === "todas" ? PLANTILLAS : PLANTILLAS.filter((p) => p.categoria === filtro)),
    [filtro],
  );

  const elegir = (id: PlantillaId) => {
    const p = PLANTILLAS.find((x) => x.id === id)!;
    setPlantilla(id);
    setCategoria(p.categoria);
    document.getElementById("pedido")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validarCampo = (campo: keyof Errores): string | undefined => {
    if (campo === "destinatario" && !destinatario.trim()) return "Escribe el nombre de quien recibirá la tarjeta.";
    if (campo === "mensaje" && !mensaje.trim()) return "Escribe el mensaje que quieres que aparezca.";
    if (campo === "musica" && conMusica && !musica.trim()) return "Cuéntanos qué canción o estilo prefieres.";
    return undefined;
  };

  const onBlur = (campo: keyof Errores) => setErrores((e) => ({ ...e, [campo]: validarCampo(campo) }));
  const limpiar = (campo: keyof Errores) => errores[campo] && setErrores((e) => ({ ...e, [campo]: undefined }));

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const nuevos: Errores = {
      destinatario: validarCampo("destinatario"),
      mensaje: validarCampo("mensaje"),
      musica: validarCampo("musica"),
    };
    setErrores(nuevos);
    const primero = (Object.keys(nuevos) as (keyof Errores)[]).find((k) => nuevos[k]);
    if (primero) {
      document.getElementById(`f-${primero}`)?.focus();
      return;
    }
    const pl = PLANTILLAS.find((p) => p.id === plantilla)!;
    const pn = PLANES.find((p) => p.id === plan)!;
    const lineas = [
      "¡Hola EXPAND! Quiero pedir una tarjeta digital interactiva.",
      "",
      `• Categoría: ${nombreCategoria(categoria)}`,
      `• Diseño: ${pl.nombre} (${pl.id})`,
      `• Para: ${destinatario.trim()}`,
      `• Mensaje: ${mensaje.trim()}`,
      `• Plan: ${pn.nombre} – ${formatoSoles(pn.precio)}`,
      `• Música de fondo: ${conMusica ? `Sí – ${musica.trim()}` : "No"}`,
      cliente.trim() ? `• Mi nombre: ${cliente.trim()}` : "",
      "",
      `Pagaré por Yape al ${YAPE_NUMBER}. ¿Me confirman el pedido?`,
    ].filter((l, i, arr) => l !== "" || arr[i - 1] !== "");
    window.location.assign(enlaceWhatsApp(lineas.join("\n")));
  };

  const plantillasDeCategoria = PLANTILLAS.filter((p) => p.categoria === categoria);
  const inputBase =
    "mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] shadow-sm outline-none transition focus:border-marca focus:ring-2 focus:ring-marca/20";

  return (
    <>
      {/* ------------------------- Catálogo ------------------------- */}
      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">Catálogo</h2>
            <p className="mt-1 text-stone-600">Formato vertical 9:16, pensado para abrirse en el celular.</p>
          </div>
          <Link href="/muestra" className="text-sm font-semibold text-marca hover:underline">
            Probar la muestra gratuita →
          </Link>
        </div>

        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filtrar por categoría">
          {([{ id: "todas", corto: "Todas" }, ...CATEGORIAS] as const).map((c) => {
            const activo = filtro === c.id;
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={activo}
                onClick={() => setFiltro(c.id as Filtro)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-marca ${
                  activo ? "border-tinta bg-tinta text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"
                }`}
              >
                {c.corto}
              </button>
            );
          })}
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {visibles.map((p) => (
            <li key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <Link href={`/muestra?plantilla=${p.id}`} className="block overflow-hidden" aria-label={`Ver demo de ${p.nombre}`}>
                <TemplateThumb id={p.id} className="aspect-[9/16] w-full transition duration-300 group-hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-1 flex-col p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-marca">{nombreCategoria(p.categoria)}</p>
                <h3 className="mt-0.5 font-semibold leading-snug">{p.nombre}</h3>
                <p className="mt-1 line-clamp-3 text-xs text-stone-600">{p.descripcion}</p>
                <div className="mt-auto flex flex-col gap-1.5 pt-3">
                  <Link
                    href={`/muestra?plantilla=${p.id}`}
                    className="flex-1 rounded-lg border border-stone-300 px-2 py-2 text-center text-xs font-semibold hover:bg-stone-50"
                  >
                    Ver demo
                  </Link>
                  <button
                    type="button"
                    onClick={() => elegir(p.id)}
                    className="flex-1 rounded-lg bg-marca px-2 py-2 text-xs font-semibold text-white hover:bg-marca-oscuro"
                  >
                    Elegir
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------- Precios ------------------------- */}
      <section id="precios" className="scroll-mt-20 border-y border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">Precios</h2>
          <p className="mt-1 text-stone-600">Pago único por Yape. Sin suscripciones.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PLANES.map((p) => {
              const destacado = p.id === "premium";
              return (
                <div
                  key={p.id}
                  className={`relative flex flex-col rounded-2xl border p-6 ${destacado ? "border-marca shadow-[0_8px_30px_-12px_rgba(225,29,116,.35)]" : "border-stone-200"}`}
                >
                  {destacado && (
                    <span className="absolute -top-3 left-6 rounded-full bg-marca px-3 py-1 text-xs font-semibold text-white">Más elegido</span>
                  )}
                  <h3 className="font-semibold">{p.nombre}</h3>
                  <p className="mt-2 text-4xl font-extrabold tracking-tight">{formatoSoles(p.precio)}</p>
                  <ul className="mt-4 space-y-2 text-sm text-stone-700">
                    {p.detalle.map((d) => (
                      <li key={d} className="flex gap-2">
                        <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" fill="currentColor" aria-hidden>
                          <path d="M7.6 13.2 4.4 10l-1.2 1.2 4.4 4.4 9.2-9.2-1.2-1.2z" />
                        </svg>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      setPlan(p.id);
                      document.getElementById("pedido")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`mt-6 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      destacado ? "bg-marca text-white hover:bg-marca-oscuro" : "bg-tinta text-white hover:bg-stone-800"
                    }`}
                  >
                    Pedir {p.nombre}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------- Pedido ------------------------- */}
      <section id="pedido" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl font-bold sm:text-4xl">Haz tu pedido</h2>
        <p className="mt-1 text-stone-600">
          Completa los datos y te llevamos a WhatsApp con tu pedido listo. Pagas por Yape al <strong>{YAPE_NUMBER}</strong>.
        </p>

        <form onSubmit={enviar} noValidate className="mt-6 space-y-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="f-categoria" className="text-sm font-medium">Categoría</label>
              <select
                id="f-categoria"
                value={categoria}
                onChange={(e) => {
                  const c = e.target.value as CategoriaId;
                  setCategoria(c);
                  setPlantilla(PLANTILLAS.find((p) => p.categoria === c)!.id);
                }}
                className={`${inputBase} border-stone-300`}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-plantilla" className="text-sm font-medium">Diseño</label>
              <select
                id="f-plantilla"
                value={plantilla}
                onChange={(e) => setPlantilla(e.target.value as PlantillaId)}
                className={`${inputBase} border-stone-300`}
              >
                {plantillasDeCategoria.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
                <optgroup label="Otros estilos">
                  {PLANTILLAS.filter((p) => p.categoria !== categoria).map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="f-destinatario" className="text-sm font-medium">¿Para quién es?</label>
            <input
              id="f-destinatario"
              value={destinatario}
              maxLength={LIMITES.destinatario}
              onChange={(e) => { setDestinatario(e.target.value); limpiar("destinatario"); }}
              onBlur={() => onBlur("destinatario")}
              aria-invalid={!!errores.destinatario}
              aria-describedby={errores.destinatario ? "e-destinatario" : undefined}
              className={`${inputBase} ${errores.destinatario ? "border-red-500" : "border-stone-300"}`}
              autoComplete="off"
            />
            {errores.destinatario && <p id="e-destinatario" className="mt-1 text-sm text-red-600">{errores.destinatario}</p>}
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="f-mensaje" className="text-sm font-medium">Mensaje</label>
              <span className="text-xs text-stone-500">{mensaje.length}/{LIMITES.mensaje}</span>
            </div>
            <textarea
              id="f-mensaje"
              rows={4}
              value={mensaje}
              maxLength={LIMITES.mensaje}
              onChange={(e) => { setMensaje(e.target.value); limpiar("mensaje"); }}
              onBlur={() => onBlur("mensaje")}
              aria-invalid={!!errores.mensaje}
              aria-describedby={errores.mensaje ? "e-mensaje" : undefined}
              className={`${inputBase} resize-y ${errores.mensaje ? "border-red-500" : "border-stone-300"}`}
            />
            {errores.mensaje && <p id="e-mensaje" className="mt-1 text-sm text-red-600">{errores.mensaje}</p>}
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Plan</legend>
            <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
              {PLANES.map((p) => (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${plan === p.id ? "border-marca bg-pink-50/60" : "border-stone-300 hover:border-stone-400"}`}
                >
                  <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="mt-1 accent-[#e11d74]" />
                  <span>
                    <span className="block text-sm font-semibold">{p.nombre} · {formatoSoles(p.precio)}</span>
                    <span className="block text-xs text-stone-600">{p.detalle[1]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-xl border border-stone-200 p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={conMusica}
                onChange={(e) => { setConMusica(e.target.checked); limpiar("musica"); }}
                className="h-4 w-4 accent-[#e11d74]"
              />
              <span className="text-sm font-medium">Quiero música de fondo</span>
            </label>
            {conMusica && (
              <div className="mt-3">
                <label htmlFor="f-musica" className="text-sm text-stone-700">Canción o estilo</label>
                <input
                  id="f-musica"
                  value={musica}
                  maxLength={LIMITES.musica}
                  placeholder="Ej.: romántica instrumental, o “Perfect – Ed Sheeran”"
                  onChange={(e) => { setMusica(e.target.value); limpiar("musica"); }}
                  onBlur={() => onBlur("musica")}
                  aria-invalid={!!errores.musica}
                  aria-describedby={errores.musica ? "e-musica" : undefined}
                  className={`${inputBase} ${errores.musica ? "border-red-500" : "border-stone-300"}`}
                />
                {errores.musica && <p id="e-musica" className="mt-1 text-sm text-red-600">{errores.musica}</p>}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="f-cliente" className="text-sm font-medium">Tu nombre <span className="font-normal text-stone-500">(opcional)</span></label>
            <input
              id="f-cliente"
              value={cliente}
              maxLength={60}
              onChange={(e) => setCliente(e.target.value)}
              className={`${inputBase} border-stone-300`}
              autoComplete="name"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-[#1ebe5b] focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z" />
            </svg>
            Enviar pedido por WhatsApp
          </button>
          <p className="text-center text-xs text-stone-500">
            Coordinamos el pago por Yape al {YAPE_NUMBER} y te enviamos el enlace de tu tarjeta.
          </p>
        </form>
      </section>
    </>
  );
}
