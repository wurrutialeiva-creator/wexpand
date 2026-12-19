"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Logo from "@/components/Logo";
import {
  CATEGORIAS, LIMITES, PISTAS, PLANTILLAS, fraseRegalo, nombreCategoria, nombrePlantilla, type CategoriaId,
} from "@/lib/catalog";
import type { Tarjeta } from "@/lib/types";
import { cambiarSinLogo, cerrarSesion, crearTarjeta, eliminarTarjeta, reiniciarVistas, type CrearState } from "./actions";

function mensajeWhatsApp(destinatario: string, categoria: string, slug: string) {
  return `${fraseRegalo(destinatario, categoria)}\n${enlace(slug)}`;
}

function enlace(slug: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
  return `${base}/saludo/${slug}`;
}

export default function AdminPanel({ tarjetas, email, errorCarga }: { tarjetas: Tarjeta[]; email: string; errorCarga: string | null }) {
  const [busqueda, setBusqueda] = useState("");
  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return tarjetas;
    return tarjetas.filter((t) =>
      [t.destinatario, t.slug, t.plantilla, nombreCategoria(t.categoria)].some((v) => v.toLowerCase().includes(q)),
    );
  }, [busqueda, tarjetas]);

  return (
    <div className="min-h-dvh bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">Panel</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-stone-500 sm:inline">{email}</span>
            <form action={cerrarSesion}>
              <button className="rounded-lg border border-stone-300 px-3 py-1.5 font-medium hover:bg-stone-50">Cerrar sesión</button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[380px_1fr]">
        <CrearForm />

        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">Tarjetas</h2>
              <p className="text-xs text-stone-500">{tarjetas.length} en total</p>
            </div>
            <label className="relative block sm:w-72">
              <span className="sr-only">Buscar tarjetas</span>
              <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" fill="currentColor" aria-hidden>
                <path d="M8.5 3a5.5 5.5 0 1 0 3.4 9.8l3.6 3.7 1.1-1.1-3.7-3.6A5.5 5.5 0 0 0 8.5 3zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" />
              </svg>
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nombre, enlace o plantilla"
                className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20"
              />
            </label>
          </div>

          {errorCarga && <p className="m-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorCarga} Recarga la página.</p>}

          {filtradas.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium">{busqueda ? "Ninguna tarjeta coincide con tu búsqueda" : "Aún no hay tarjetas"}</p>
              <p className="mt-1 text-sm text-stone-500">
                {busqueda ? (
                  <button className="font-semibold text-marca hover:underline" onClick={() => setBusqueda("")}>Limpiar búsqueda</button>
                ) : (
                  "Crea la primera con el formulario."
                )}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Destinatario</th>
                    <th className="px-4 py-3 font-semibold">Plantilla</th>
                    <th className="px-4 py-3 font-semibold">Vistas</th>
                    <th className="px-4 py-3 font-semibold">Música</th>
                    <th className="px-4 py-3 font-semibold">Sin logo</th>
                    <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filtradas.map((t) => (
                    <Fila key={t.id} t={t} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Fila({ t }: { t: Tarjeta }) {
  const [pending, start] = useTransition();
  const [copiado, setCopiado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const agotada = t.vistas_actuales > t.max_vistas;

  const run = (fn: () => Promise<void>) =>
    start(async () => {
      setError(null);
      try {
        await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Algo salió mal. Inténtalo de nuevo.");
      }
    });

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensajeWhatsApp(t.destinatario, t.categoria, t.slug));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setError("No se pudo copiar. Copia el enlace manualmente.");
    }
  };

  return (
    <tr className={pending ? "opacity-60" : ""}>
      <td className="px-4 py-3 align-top">
        <p className="font-medium">{t.destinatario}</p>
        <a href={`/saludo/${t.slug}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-stone-500 hover:text-marca" title="Abrir (con tu sesión no cuenta como vista)">
          /saludo/{t.slug}
        </a>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </td>
      <td className="px-4 py-3 align-top">
        <p>{nombrePlantilla(t.plantilla)}</p>
        <p className="text-xs text-stone-500">{nombreCategoria(t.categoria)}</p>
      </td>
      <td className="px-4 py-3 align-top">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
            agotada ? "bg-red-100 text-red-700" : t.vistas_actuales === t.max_vistas ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
          }`}
        >
          {Math.min(t.vistas_actuales, t.max_vistas)}/{t.max_vistas}
          {agotada && " · agotada"}
        </span>
      </td>
      <td className="px-4 py-3 align-top">
        {t.con_musica ? (
          <span className="text-xs font-medium text-emerald-700" title={t.musica_url ?? ""}>Sí</span>
        ) : (
          <span className="text-xs text-stone-400">No</span>
        )}
      </td>
      <td className="px-4 py-3 align-top">
        <button
          type="button"
          role="switch"
          aria-checked={t.sin_logo}
          aria-label={`Sin logo para ${t.destinatario}`}
          disabled={pending}
          onClick={() => run(() => cambiarSinLogo(t.id, !t.sin_logo))}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${t.sin_logo ? "bg-emerald-500" : "bg-stone-300"}`}
        >
          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${t.sin_logo ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </td>
      <td className="px-4 py-3 align-top">
        <div className="flex justify-end gap-1.5">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(mensajeWhatsApp(t.destinatario, t.categoria, t.slug))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#25D366] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1ebe5b]"
          >
            Enviar por WhatsApp
          </a>
          <button type="button" onClick={copiar} className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-stone-50">
            {copiado ? "¡Copiado!" : "Copiar mensaje"}
          </button>
          <button
            type="button"
            disabled={pending || t.vistas_actuales === 0}
            onClick={() => run(() => reiniciarVistas(t.id))}
            className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-stone-50 disabled:opacity-40"
          >
            Reiniciar vistas a 0
          </button>
          {confirmar ? (
            <span className="flex items-center gap-1">
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => eliminarTarjeta(t.id))}
                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Eliminar tarjeta de {t.destinatario}
              </button>
              <button type="button" onClick={() => setConfirmar(false)} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100">
                Cancelar
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmar(true)}
              className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              Eliminar
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function CrearForm() {
  const [state, action, pending] = useActionState<CrearState, FormData>(crearTarjeta, {});
  const [categoria, setCategoria] = useState<CategoriaId>("amor");
  const [plantilla, setPlantilla] = useState<string>("sobre-amor");
  const [conMusica, setConMusica] = useState(false);
  const [fuente, setFuente] = useState<string>(PISTAS[0].id);
  const [mensaje, setMensaje] = useState("");
  const [copiado, setCopiado] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setMensaje("");
      setConMusica(false);
    }
  }, [state]);

  const fe = state.fieldErrors ?? {};
  const input = "mt-1 block w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-marca focus:ring-2 focus:ring-marca/20";
  const borde = (k: string) => (fe[k] ? "border-red-500" : "border-stone-300");

  return (
    <section className="h-fit rounded-2xl border border-stone-200 bg-white p-5 lg:sticky lg:top-6">
      <h2 className="font-semibold">Crear tarjeta</h2>
      <p className="text-xs text-stone-500">El enlace seguro (nombre-xxxxxx) se genera automáticamente.</p>

      {state.ok && state.slug && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
          <p className="font-semibold text-emerald-800">Tarjeta creada</p>
          <p className="mt-1 whitespace-pre-line break-all text-xs text-emerald-900">{mensajeWhatsApp(state.destinatario ?? "", state.categoria ?? "", state.slug)}</p>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(mensajeWhatsApp(state.destinatario ?? "", state.categoria ?? "", state.slug!)).catch(() => {});
              setCopiado(true);
              setTimeout(() => setCopiado(false), 1800);
            }}
            className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            {copiado ? "¡Copiado!" : "Copiar mensaje"}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(mensajeWhatsApp(state.destinatario ?? "", state.categoria ?? "", state.slug))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-block rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1ebe5b]"
          >
            Enviar por WhatsApp
          </a>
        </div>
      )}
      {state.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}

      <form ref={formRef} action={action} className="mt-4 space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="a-categoria" className="text-xs font-medium text-stone-700">Categoría</label>
            <select
              id="a-categoria"
              name="categoria"
              value={categoria}
              onChange={(e) => {
                const c = e.target.value as CategoriaId;
                setCategoria(c);
                setPlantilla(PLANTILLAS.find((p) => p.categoria === c)!.id);
              }}
              className={`${input} ${borde("categoria")}`}
            >
              {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.corto}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="a-plantilla" className="text-xs font-medium text-stone-700">Plantilla</label>
            <select id="a-plantilla" name="plantilla" value={plantilla} onChange={(e) => setPlantilla(e.target.value)} className={`${input} ${borde("plantilla")}`}>
              {PLANTILLAS.filter((p) => p.categoria === categoria).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              <optgroup label="Otras categorías">
                {PLANTILLAS.filter((p) => p.categoria !== categoria).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </optgroup>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="a-destinatario" className="text-xs font-medium text-stone-700">Destinatario</label>
          <input id="a-destinatario" name="destinatario" maxLength={LIMITES.destinatario} className={`${input} ${borde("destinatario")}`} autoComplete="off" />
          {fe.destinatario && <p className="mt-1 text-xs text-red-600">{fe.destinatario}</p>}
        </div>

        <div>
          <div className="flex justify-between">
            <label htmlFor="a-mensaje" className="text-xs font-medium text-stone-700">Mensaje</label>
            <span className="text-xs text-stone-400">{mensaje.length}/{LIMITES.mensaje}</span>
          </div>
          <textarea
            id="a-mensaje"
            name="mensaje"
            rows={4}
            maxLength={LIMITES.mensaje}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className={`${input} resize-y ${borde("mensaje")}`}
          />
          {fe.mensaje && <p className="mt-1 text-xs text-red-600">{fe.mensaje}</p>}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 px-3 py-2.5">
          <span>
            <span className="block text-sm font-medium">Sin logo (Plan S/ 10)</span>
            <span className="block text-xs text-stone-500">El video MP4 sale sin la marca EXPAND.</span>
          </span>
          <input type="checkbox" name="sin_logo" className="h-5 w-5 accent-emerald-600" />
        </label>

        <div className="rounded-xl border border-stone-200 px-3 py-2.5">
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-sm font-medium">Con música</span>
            <input type="checkbox" name="con_musica" checked={conMusica} onChange={(e) => setConMusica(e.target.checked)} className="h-5 w-5 accent-[#e11d74]" />
          </label>
          {conMusica && (
            <div className="mt-3 space-y-2">
              <label htmlFor="a-fuente" className="text-xs font-medium text-stone-700">Pista</label>
              <select id="a-fuente" name="musica_fuente" value={fuente} onChange={(e) => setFuente(e.target.value)} className={`${input} border-stone-300`}>
                {PISTAS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                <option value="url">Enlace propio (https://…)</option>
              </select>
              {fuente === "url" && (
                <input name="musica_url" type="url" placeholder="https://…/cancion.mp3" className={`${input} ${borde("musica")}`} />
              )}
              {fe.musica && <p className="text-xs text-red-600">{fe.musica}</p>}
            </div>
          )}
        </div>

        <button type="submit" disabled={pending} className="w-full rounded-xl bg-marca px-4 py-2.5 font-semibold text-white hover:bg-marca-oscuro disabled:opacity-70">
          {pending ? "Creando…" : "Crear tarjeta"}
        </button>
      </form>
    </section>
  );
}
