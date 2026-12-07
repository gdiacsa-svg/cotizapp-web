"use client";

import { trackEvent } from "@/lib/analytics";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  Wrench,
  Hammer,
  PaintRoller,
  Plug,
  Handshake,
  Briefcase,
  Zap,
  AirVent,
  Cctv,
  type LucideIcon,
} from "lucide-react";
import Folio from "@/components/ui/Folio";
import useInView from "@/hooks/useInView";

type Trade = {
  label: string;
  icon: LucideIcon;
  /** Nombre del @keyframes que anima el icono (ver CSS abajo). */
  anim: string;
  folio: string;
  quoteFolio: string;
  items: [string, number][];
};

const TRADES: Trade[] = [
  {
    label: "Plomeros",
    icon: Wrench,
    anim: "aud-spin",
    folio: "109",
    quoteFolio: "COT-0143",
    items: [
      ["Reparación de fuga en lavabo", 450],
      ["Cambio de llave mezcladora", 650],
      ["Destape de drenaje", 550],
    ],
  },
  {
    label: "Carpinteros",
    icon: Hammer,
    anim: "aud-hammer",
    folio: "110",
    quoteFolio: "COT-0144",
    items: [
      ["Closet de melamina 2 m", 8500],
      ["Instalación de 2 puertas", 1200],
      ["Ajuste de bisagras", 350],
    ],
  },
  {
    label: "Pintores",
    icon: PaintRoller,
    anim: "aud-roll",
    folio: "111",
    quoteFolio: "COT-0145",
    items: [
      ["Pintura de recámara 4×4 m", 2800],
      ["Resanado de muros", 900],
      ["Impermeabilizante 20 m²", 3400],
    ],
  },
  {
    label: "Instaladores",
    icon: Plug,
    anim: "aud-plug",
    folio: "112",
    quoteFolio: "COT-0146",
    items: [
      ["Instalación de calentador", 1200],
      ["Instalación de tinaco 1,100 L", 950],
      ["Material de conexión", 480],
    ],
  },
  {
    label: "Vendedores",
    icon: Handshake,
    anim: "aud-shake",
    folio: "113",
    quoteFolio: "COT-0147",
    items: [
      ["Silla ejecutiva × 4", 7960],
      ["Escritorio en L", 3450],
      ["Envío a domicilio", 350],
    ],
  },
  {
    label: "Freelancers",
    icon: Briefcase,
    anim: "aud-bounce",
    folio: "114",
    quoteFolio: "COT-0148",
    items: [
      ["Diseño de logotipo", 3500],
      ["Tarjetas de presentación", 1200],
      ["10 publicaciones para redes", 2500],
    ],
  },
  {
    label: "Electricistas",
    icon: Zap,
    anim: "aud-blink",
    folio: "115",
    quoteFolio: "COT-0149",
    items: [
      ["Instalación de 6 contactos", 1500],
      ["Cambio de centro de carga", 2200],
      ["Cableado 20 m", 1300],
    ],
  },
  {
    label: "Técnicos de A/C",
    icon: AirVent,
    anim: "aud-blow",
    folio: "116",
    quoteFolio: "COT-0150",
    items: [
      ["Mantenimiento de minisplit", 850],
      ["Recarga de gas R-410A", 1200],
      ["Instalación de minisplit 1 ton", 2500],
    ],
  },
  {
    label: "Instaladores de CCTV y alarmas",
    icon: Cctv,
    anim: "aud-pan",
    folio: "117",
    quoteFolio: "COT-0151",
    items: [
      ["Kit de 4 cámaras 1080p", 4800],
      ["Instalación y cableado", 2400],
      ["2 sensores de movimiento", 1100],
    ],
  },
];

const ROTATE_MS = 3500;

// Formato fijo (sin Intl) para que servidor y cliente generen el mismo texto.
function money(n: number) {
  const [int, dec] = n.toFixed(2).split(".");
  return `$${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export default function Audience() {
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, 0.15);
  const reducedMotion = usePrefersReducedMotion();

  const [selected, setSelected] = useState(0);
  // La rotación automática se apaga para siempre cuando el usuario elige uno.
  const [auto, setAuto] = useState(true);
  const [hovering, setHovering] = useState(false);

  // La entrada escalonada ocurre una sola vez: se "queda" en true.
  const [entered, setEntered] = useState(false);
  if (inView && !entered) setEntered(true);

  useEffect(() => {
    if (!auto || !inView || hovering || reducedMotion) return;
    const id = setInterval(
      () => setSelected((s) => (s + 1) % TRADES.length),
      ROTATE_MS
    );
    return () => clearInterval(id);
  }, [auto, inView, hovering, reducedMotion]);

  function choose(i: number) {
    trackEvent("trade_select", { trade: TRADES[i].label });
    setSelected(i);
    setAuto(false);
  }

  return (
    <section className="bg-white">
      <style>{CSS}</style>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Folio number="006" />
        <h2 className="mt-4 max-w-2xl font-heading text-3xl font-extrabold uppercase leading-tight tracking-tight text-ink sm:text-4xl">
          Para quién es CotizApp
        </h2>
        <p className="mt-4 max-w-xl font-body text-base text-ink/65">
          Para la gente que trabaja con las manos y no tiene tiempo de armar
          cotizaciones en la computadora.
        </p>

        <div className="mt-8 grid gap-5 md:mt-12 md:gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
          <div
            ref={gridRef}
            onPointerEnter={() => setHovering(true)}
            onPointerLeave={() => setHovering(false)}
          >
            <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
              {TRADES.map((t, i) => {
                const Icon = t.icon;
                const isLast = i === TRADES.length - 1;
                return (
                  <li
                    key={t.label}
                    className={`aud-item ${entered ? "is-in" : ""} ${
                      isLast ? "col-span-2 md:col-span-1" : ""
                    }`}
                    style={{ "--d": `${i * 70}ms` } as CSSProperties}
                  >
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      aria-pressed={i === selected}
                      aria-controls="aud-ticket"
                      style={{ "--anim": t.anim } as CSSProperties}
                      className="aud-card group flex h-full w-full flex-row items-center gap-2.5 rounded-md border border-dashed border-ink/20 bg-paper p-2.5 text-left shadow-[3px_3px_0_0_rgba(17,24,39,0.05)] transition-[translate,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1.5 hover:border-brand-blue hover:bg-brand-blue hover:shadow-[5px_8px_0_0_rgba(37,99,235,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 active:-translate-y-1.5 aria-pressed:border-brand-blue aria-pressed:bg-brand-blue md:flex-col md:items-start md:gap-4 md:p-5"
                    >
                      <span className="flex shrink-0 items-start justify-between gap-2 md:w-full">
                        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue transition-colors duration-200 group-hover:bg-white/15 group-hover:text-white group-aria-pressed:bg-white/15 group-aria-pressed:text-white md:h-16 md:w-16">
                          <span className="aud-icon inline-flex">
                            <Icon
                              className="h-5 w-5 md:h-8 md:w-8"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </span>
                          {t.anim === "aud-blow" && (
                            <span className="aud-air" aria-hidden="true">
                              <span />
                              <span />
                              <span />
                            </span>
                          )}
                        </span>
                        <span className="hidden font-ticket text-[10px] uppercase tracking-widest text-ink/35 transition-colors md:inline group-hover:text-white/60 group-aria-pressed:text-white/60">
                          N.º {t.folio}
                        </span>
                      </span>
                      <span className="font-heading text-[13px] font-bold leading-tight text-ink transition-colors group-hover:text-white group-aria-pressed:text-white md:text-base md:leading-snug">
                        {t.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Antes de lg el ticket va arriba de la cuadrícula para que se
              vea junto con las tarjetas; en escritorio queda a la derecha. */}
          <aside className="order-first mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:order-none lg:mx-0">
            <div
              id="aud-ticket"
              aria-live={auto ? "off" : "polite"}
              className="overflow-hidden rounded-md border border-ink/10 bg-white shadow-[6px_6px_0_0_rgba(17,24,39,0.08)] lg:rotate-1"
            >
              {/* Todos los tickets ocupan la misma celda: la altura es la del
                  más alto y no brinca al cambiar de oficio. */}
              <div className="grid">
                {TRADES.map((t, i) => {
                  const isActive = i === selected;
                  const total = t.items.reduce((sum, [, price]) => sum + price, 0);
                  return (
                    <div
                      key={t.label}
                      aria-hidden={!isActive}
                      className={`[grid-area:1/1] ${
                        isActive ? "aud-ticket-in" : "invisible"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 bg-brand-blue px-3 py-2 lg:px-4 lg:py-3">
                        <span className="font-ticket text-[10px] uppercase tracking-widest text-white/90">
                          Ejemplo de cotización
                        </span>
                        <span className="font-ticket text-[10px] uppercase tracking-wide text-white/70">
                          {t.quoteFolio}
                        </span>
                      </div>

                      <div className="px-3 pb-3 pt-2.5 lg:px-4 lg:pb-4 lg:pt-3.5">
                        <p className="font-heading text-sm font-bold leading-tight text-ink lg:text-base">
                          {t.label}
                        </p>

                        <div className="mt-2 lg:mt-3.5">
                          <div className="grid grid-cols-[1fr_auto] gap-x-3 border-b border-ink/10 pb-1 font-body text-[10px] font-semibold uppercase tracking-wide text-ink/40 lg:pb-1.5">
                            <span>Concepto</span>
                            <span className="text-right">Importe</span>
                          </div>
                          {t.items.map(([concept, price]) => (
                            <div
                              key={concept}
                              className="grid grid-cols-[1fr_auto] gap-x-3 border-b border-dashed border-ink/10 py-1.5 font-body text-[13px] leading-snug text-ink/75 lg:py-2 lg:text-sm"
                            >
                              <span>{concept}</span>
                              <span className="text-right font-ticket text-xs font-semibold text-ink">
                                {money(price)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between rounded bg-brand-blue px-3 py-1.5 lg:mt-3 lg:py-2">
                          <span className="font-heading text-xs font-bold uppercase text-white">
                            Total
                          </span>
                          <span className="font-ticket text-sm font-bold text-white">
                            {money(total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="mt-2 text-center font-body text-xs text-ink/45 lg:mt-4 lg:text-left">
              {auto
                ? "Toca un oficio para ver su ejemplo."
                : "Toca otro oficio para cambiar el ejemplo."}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

// Animaciones propias de la sección. La regla global de globals.css para
// prefers-reduced-motion las deja prácticamente instantáneas.
const CSS = `
.aud-item { opacity: 0; }
.aud-item.is-in { animation: aud-rise 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) both; }
@keyframes aud-rise {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}

.aud-card:hover .aud-icon,
.aud-card:focus-visible .aud-icon,
.aud-card[aria-pressed="true"] .aud-icon {
  animation: var(--anim) 0.9s ease-in-out;
}

@keyframes aud-spin { to { transform: rotate(360deg); } }
@keyframes aud-hammer {
  0%, 100% { transform: rotate(0); transform-origin: 80% 80%; }
  30% { transform: rotate(-30deg); transform-origin: 80% 80%; }
  55% { transform: rotate(12deg); transform-origin: 80% 80%; }
  75% { transform: rotate(-4deg); transform-origin: 80% 80%; }
}
@keyframes aud-roll {
  0%, 100% { transform: translateY(0); }
  25% { transform: translateY(-7px); }
  50% { transform: translateY(5px); }
  75% { transform: translateY(-3px); }
}
@keyframes aud-blink {
  0%, 40%, 80%, 100% { opacity: 1; transform: scale(1); }
  20%, 60% { opacity: 0.15; transform: scale(0.92); }
  90% { transform: scale(1.12); }
}
@keyframes aud-blow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}
@keyframes aud-pan {
  0%, 100% { transform: translateX(0) rotate(0); }
  25% { transform: translateX(-5px) rotate(-8deg); }
  75% { transform: translateX(5px) rotate(8deg); }
}
@keyframes aud-plug {
  0%, 100% { transform: translateX(0); }
  35% { transform: translateX(-7px); }
  65% { transform: translateX(3px); }
}
@keyframes aud-shake {
  0%, 100% { transform: rotate(0); }
  20% { transform: rotate(-12deg); }
  45% { transform: rotate(10deg); }
  70% { transform: rotate(-5deg); }
}
@keyframes aud-bounce {
  0%, 100% { transform: translateY(0); }
  30% { transform: translateY(-8px); }
  55% { transform: translateY(0); }
  75% { transform: translateY(-3px); }
}

.aud-air {
  position: absolute; left: 50%; bottom: 5px; transform: translateX(-50%);
  display: flex; gap: 4px; pointer-events: none;
}
.aud-air span {
  width: 2px; height: 6px; border-radius: 1px;
  background: currentColor; opacity: 0;
}
.aud-card:hover .aud-air span,
.aud-card:focus-visible .aud-air span,
.aud-card[aria-pressed="true"] .aud-air span {
  animation: aud-air 0.9s ease-out;
}
.aud-air span:nth-child(2) { animation-delay: 0.12s !important; }
.aud-air span:nth-child(3) { animation-delay: 0.24s !important; }
@keyframes aud-air {
  0% { opacity: 0; transform: translateY(-3px); }
  40% { opacity: 0.9; }
  100% { opacity: 0; transform: translateY(7px); }
}

.aud-ticket-in { animation: aud-ticket-in 0.45s cubic-bezier(0.2, 0.7, 0.2, 1); }
@keyframes aud-ticket-in {
  from { opacity: 0; transform: translateY(10px) rotate(-1.5deg); }
  to { opacity: 1; transform: none; }
}
`;
