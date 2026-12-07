"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Pointer } from "lucide-react";
import Stamp from "@/components/ui/Stamp";
import StoreLink from "@/components/ui/StoreLink";
import { trackEvent } from "@/lib/analytics";

type Billing = "mensual" | "anual";

const FREE_ITEMS = [
  "Cotizaciones con límite semanal",
  "Clientes ilimitados",
  "Catálogo de productos",
  "Exportar PDF y JPG",
  "Formatos básicos",
  "Historial de versiones",
];

const PRO_ITEMS = [
  "Cotizaciones ilimitadas",
  "Los 5 formatos de cotización",
  "Módulo de Cobros completo",
  "KPI de cobros en Inicio",
  "Estado de cuenta por cliente",
  "Datos bancarios y comprobante de abono en PDF",
  "Bloqueo con huella",
  "Respaldo y restauración de base de datos",
];

const PRO_MONTHLY = 69;
const PRO_YEARLY = 599;
const SAVINGS = `Ahorra $${PRO_MONTHLY * 12 - PRO_YEARLY}`;

const PRICE = {
  mensual: { label: "Mensual", amount: `$${PRO_MONTHLY}`, suffix: "/ mes", sub: null as string | null },
  anual: {
    label: "Anual",
    amount: `$${PRO_YEARLY}`,
    suffix: "/ año",
    sub: `≈ $${(PRO_YEARLY / 12).toFixed(2)}/mes`,
  },
};

// Orden de las tarjetas del carrusel móvil.
const SLIDES = ["Gratis", "Pro Mensual", "Pro Anual"];
const PERIOD_SLIDE: Record<Billing, number> = { mensual: 1, anual: 2 };
const SWIPE_KEY = "plans_swipe_sent";
const REDUCED = "(prefers-reduced-motion: reduce)";

// Primer gesto de la visita: "swipe" (deslizó) o "tap" (tocó punto o flecha).
// Con cualquiera se oculta la pista; plans_swipe se envía solo con "swipe".
let memoryGesture: string | null = null;
const listeners = new Set<() => void>();

function readGesture() {
  try {
    return sessionStorage.getItem(SWIPE_KEY) ?? memoryGesture;
  } catch {
    return memoryGesture;
  }
}

function saveGesture(kind: "swipe" | "tap") {
  const previous = readGesture();
  if (previous === "swipe" || previous === kind) return;
  memoryGesture = kind;
  try {
    sessionStorage.setItem(SWIPE_KEY, kind);
  } catch {
    // Sin sessionStorage queda en memoria.
  }
  if (kind === "swipe") trackEvent("plans_swipe");
  listeners.forEach((notify) => notify());
}

function subscribeGesture(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

const CARD =
  "relative h-full rounded-md border border-dashed bg-white p-8 shadow-[3px_3px_0_0_rgba(17,24,39,0.05)] max-md:flex max-md:flex-col max-md:px-5 max-md:py-4";
const LIST = "mt-6 space-y-3 max-md:mb-4 max-md:mt-3 max-md:space-y-1";
const BUTTON = "mt-8 block rounded-full px-6 py-3 text-center font-body text-sm font-bold max-md:mt-auto";

function Items({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className={LIST}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 font-body text-sm text-ink/70">
          <Check className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} strokeWidth={2} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Arrow({ side, hidden, onClick }: { side: "left" | "right"; hidden: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  // Cambiar la key reinicia el "pop" en cada toque.
  const [taps, setTaps] = useState(0);
  // La cascada empieza por el chevron de atrás respecto a la dirección.
  const order = side === "left" ? [1, 0] : [0, 1];

  return (
    <button
      type="button"
      aria-label={side === "left" ? "Tarjeta anterior" : "Tarjeta siguiente"}
      onClick={() => {
        setTaps((n) => n + 1);
        onClick();
      }}
      className={`relative -my-1.5 flex h-11 w-11 touch-manipulation items-center justify-center text-brand-blue motion-safe:transition-[opacity,visibility] motion-safe:duration-300 ${
        hidden ? "invisible opacity-0" : ""
      }`}
    >
      <span key={taps} aria-hidden="true" className={taps ? "arrow-pop" : ""}>
        <span className={`flex nudge-${side}`}>
          {order.map((step, i) => (
            <Icon
              key={step}
              className={`h-6 w-6 shrink-0 ${i ? "-ml-3.5" : ""} ${
                step ? "chevron-glow chevron-glow-next" : "chevron-glow"
              }`}
              strokeWidth={3}
            />
          ))}
        </span>
      </span>
    </button>
  );
}

function FreeCard() {
  return (
    <div className={`${CARD} border-ink/20 md:-rotate-1`}>
      <span className="font-ticket text-[10px] uppercase tracking-widest text-ink/35">
        N.º 01 — Gratis
      </span>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-heading text-4xl font-extrabold text-ink">$0</span>
        <span className="font-body text-sm text-ink/50">/ siempre</span>
      </div>
      <Items items={FREE_ITEMS} color="text-brand-blue" />
      <StoreLink
        location="planes_free"
        className={`${BUTTON} border-2 border-ink/15 text-ink transition-colors hover:border-ink/30`}
      >
        Empezar gratis
      </StoreLink>
    </div>
  );
}

function ProCard({ period, fade, pop }: { period: Billing; fade: boolean; pop: boolean }) {
  const price = PRICE[period];

  return (
    <div className={`${CARD} border-brand-blue/40 md:rotate-1`}>
      <span aria-hidden="true" className="shimmer md:hidden" />
      <div className="absolute -right-3 -top-3 max-md:-top-2.5 max-md:right-0 max-md:origin-top-right max-md:scale-75 sm:-right-5 sm:-top-5">
        <Stamp text="Más popular" color="blue" rotate={8} />
      </div>
      <span className="font-ticket text-[10px] uppercase tracking-widest text-ink/35">
        N.º 02 — Pro<span className="md:hidden"> {price.label}</span>
      </span>

      <div className={`mt-3 max-md:mt-2 ${fade ? "price-fade" : ""}`}>
        <div className="flex items-baseline gap-1">
          <span className="font-heading text-4xl font-extrabold text-ink">{price.amount}</span>
          <span className="font-body text-sm text-ink/50">{price.suffix}</span>
        </div>
        {price.sub && (
          <p className="mt-1 flex items-center gap-2 font-body text-xs text-ink/45">
            {price.sub}
            <span
              className={`inline-block rounded-full bg-brand-green/15 px-2 py-0.5 font-ticket text-[10px] font-semibold uppercase tracking-wide text-brand-green md:hidden ${
                pop ? "badge-pop" : ""
              }`}
            >
              {SAVINGS}
            </span>
          </p>
        )}
      </div>

      <Items items={PRO_ITEMS} color="text-brand-green" />
      <StoreLink
        location="planes_pro"
        className={`${BUTTON} bg-brand-blue text-white shadow-lg shadow-brand-blue/20 transition-transform hover:scale-105`}
      >
        Probar Pro
      </StoreLink>
    </div>
  );
}

export default function PlanesPricingCards() {
  const [billing, setBilling] = useState<Billing>("mensual");
  const [changed, setChanged] = useState(false);
  const [active, setActive] = useState(PERIOD_SLIDE.mensual);
  const [visible, setVisible] = useState(false);
  const [hint, setHint] = useState(false);
  const [ready, setReady] = useState(false);
  // En el servidor se da por hecha para que no parpadee al cargar.
  const swiped = useSyncExternalStore(subscribeGesture, () => readGesture() !== null, () => true);
  const touched = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);
  // Tarjeta destino mientras dura un desplazamiento pedido con un botón.
  const target = useRef<number | null>(null);
  // Posición horizontal donde empezó el gesto del usuario.
  const gesture = useRef<number | null>(null);

  const centerOf = (index: number) => {
    const track = trackRef.current!;
    const slide = track.children[index] as HTMLElement;
    return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  };

  // Abre centrado en Pro Mensual (en escritorio no hay scroll y no hace nada).
  // Se repite si cambia el tamaño mientras el usuario no haya intervenido.
  useLayoutEffect(() => {
    const track = trackRef.current!;
    const center = () => {
      if (!touched.current) track.scrollLeft = centerOf(PERIOD_SLIDE.mensual);
    };
    center();
    const observer = new ResizeObserver(() => {
      if (!track.clientWidth) return;
      center();
      setReady(true);
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // Entrada de las tarjetas y pista de deslizar, una sola vez.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setVisible(true);
        if (!touched.current && readGesture() === null) setHint(true);
      },
      { threshold: 0.3 }
    );
    observer.observe(trackRef.current!);
    return () => observer.disconnect();
  }, []);

  function goTo(index: number) {
    const track = trackRef.current!;
    const left = centerOf(index);
    touched.current = true;
    gesture.current = null;
    setHint(false);
    setActive(index);
    const moves = track.scrollWidth > track.clientWidth && Math.abs(track.scrollLeft - left) > 1;
    target.current = moves ? index : null;
    if (index > 0) {
      setBilling(index === PERIOD_SLIDE.anual ? "anual" : "mensual");
      setChanged(true);
    }
    track.scrollTo({ left, behavior: window.matchMedia(REDUCED).matches ? "auto" : "smooth" });
  }

  function onScroll() {
    const track = trackRef.current!;
    const middle = track.scrollLeft + track.clientWidth / 2;
    const distances = Array.from(track.children as HTMLCollectionOf<HTMLElement>, (el) =>
      Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle)
    );
    const index = distances.indexOf(Math.min(...distances));

    if (gesture.current !== null && Math.abs(track.scrollLeft - gesture.current) > 20) {
      gesture.current = null;
      saveGesture("swipe");
    }
    // Al ir hacia una tarjeta no se actualiza con las que va cruzando.
    if (target.current !== null) {
      if (index === target.current) target.current = null;
      return;
    }
    setActive(index);
    // En Gratis el selector conserva la última opción.
    if (index > 0) setBilling(index === PERIOD_SLIDE.anual ? "anual" : "mensual");
  }

  // Puntos y flechas.
  function step(index: number) {
    saveGesture("tap");
    goTo(index);
  }

  function startGesture() {
    touched.current = true;
    target.current = null;
    gesture.current ??= trackRef.current!.scrollLeft;
    setHint(false);
  }

  function slide(index: number, children: ReactNode, desktop = "") {
    return (
      <div
        role="group"
        aria-label={`Plan ${SLIDES[index]}`}
        tabIndex={0}
        className={`rounded-md max-md:w-[83vw] max-md:shrink-0 ${
          ready || index === PERIOD_SLIDE.mensual ? "snap-center" : ""
        } ${
          index === PERIOD_SLIDE.mensual ? "max-md:[scroll-initial-target:nearest]" : ""
        } ${desktop}`}
      >
        <div
          className={`h-full max-md:will-change-transform motion-safe:transition-[scale,opacity,translate,transform-origin] motion-safe:duration-500 max-md:motion-safe:duration-300 ${
            index < active ? "origin-right" : index > active ? "origin-left" : "origin-center"
          } ${active === index ? "" : "max-md:scale-[0.94] max-md:opacity-70"} ${
            visible ? "" : "motion-safe:md:translate-y-[18px] motion-safe:md:opacity-0"
          } ${hint ? "swipe-hint" : ""}`}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section id="planes" className="scroll-mt-16 overflow-x-clip bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 max-md:py-4 sm:px-6 sm:py-20">
          <div className="relative z-10 flex justify-center">
            <div className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-paper p-1">
              {(["mensual", "anual"] as Billing[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={billing === b}
                  onClick={() => {
                    trackEvent("plans_period_select", { period: b });
                    goTo(PERIOD_SLIDE[b]);
                  }}
                  className={`relative flex touch-manipulation items-center gap-2 rounded-full px-5 py-2 font-body text-sm font-bold transition-colors duration-300 max-md:min-h-11 ${
                    billing === b ? "bg-brand-blue text-white" : "text-ink/60 hover:text-ink"
                  } ${billing === b && active === 0 ? "max-md:bg-ink/10 max-md:text-ink/60" : ""}`}
                >
                  {PRICE[b].label}
                  {b === "anual" && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-ticket text-[10px] font-semibold uppercase tracking-wide ${
                        billing === "anual" ? "bg-white/20 text-white" : "bg-brand-green/15 text-brand-green"
                      } ${billing === "anual" && active === 0 ? "max-md:bg-white/60 max-md:text-ink/50" : ""}`}
                    >
                      {SAVINGS}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={trackRef}
            onScroll={onScroll}
            onTouchStart={startGesture}
            onWheel={startGesture}
            className="relative max-md:-mx-4 max-md:mt-1 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-2.5 max-md:overflow-x-auto max-md:overflow-y-hidden max-md:overscroll-x-contain max-md:px-[8.5vw] max-md:pb-1 max-md:pt-4 max-md:[scrollbar-width:none] sm:max-md:-mx-6 md:mt-10 md:grid md:grid-cols-2 md:gap-8"
          >
            {slide(0, <FreeCard />)}
            {slide(
              1,
              <ProCard period="mensual" fade={changed} pop={false} />,
              billing === "mensual" ? "" : "md:hidden"
            )}
            {slide(
              2,
              <ProCard period="anual" fade={changed} pop={active === 2} />,
              billing === "anual" ? "" : "md:hidden"
            )}
          </div>

          <div className="flex items-center justify-center md:hidden">
            <Arrow side="left" hidden={active === 0} onClick={() => step(active - 1)} />
            {SLIDES.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-label={`Ver plan ${name}`}
                aria-current={active === i}
                onClick={() => step(i)}
                className="flex h-6 min-w-6 touch-manipulation items-center justify-center px-1"
              >
                <span
                  className={`h-2 rounded-full motion-safe:transition-all motion-safe:duration-300 ${
                    active === i ? "w-6 bg-brand-blue" : "w-2 bg-ink/20"
                  }`}
                />
              </button>
            ))}
            <Arrow side="right" hidden={active === SLIDES.length - 1} onClick={() => step(active + 1)} />
          </div>

          <p
            aria-hidden={swiped}
            className={`pointer-events-none flex h-4 items-center justify-center gap-3 font-body text-xs text-ink/55 motion-safe:transition-opacity motion-safe:duration-500 md:hidden ${
              swiped ? "opacity-0" : ""
            }`}
          >
            <Pointer aria-hidden="true" className="swipe-finger h-4 w-4 text-brand-blue" strokeWidth={2} />
            Desliza para ver más
          </p>
        </div>
      </section>
    </MotionConfig>
  );
}
