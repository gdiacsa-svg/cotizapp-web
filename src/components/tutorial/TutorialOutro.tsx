"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Stamp from "@/components/ui/Stamp";
import { trackEvent } from "@/lib/analytics";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/stores";

export default function TutorialOutro() {
  return (
    <section className="bg-ink">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl font-heading text-3xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-4xl"
        >
          Fin del recorrido
        </motion.h2>
        <p className="mt-4 max-w-sm font-body text-base text-white/60">
          Ya conoces CotizApp de arriba a abajo. Ahora solo falta que la uses.
        </p>

        <div className="mt-9 flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href={APP_STORE_URL}
 onClick={() => trackEvent("store_click", { store: "app_store", location: "tutorial_outro" })} target="_blank" rel="noopener noreferrer">
              <img
                src="/App_Store.png"
                alt="Descárgalo en App Store"
                className="h-12 w-auto"
              />
            </a>
            <a href={GOOGLE_PLAY_URL}
 onClick={() => trackEvent("store_click", { store: "google_play", location: "tutorial_outro" })} target="_blank" rel="noopener noreferrer">
              <img
                src="/GooglePlay.png"
                alt="Disponible en Google Play"
                className="h-12 w-auto"
              />
            </a>
            <Link
              href="/planes#planes"
              onClick={() => trackEvent("view_plans_click", { location: "tutorial_outro" })}
              className="inline-flex items-center gap-3 rounded-full border-2 border-white/20 px-7 py-3.5 font-body text-sm font-bold text-white transition-colors hover:border-white/40"
            >
              Ver planes
            </Link>
          </div>
          <Stamp text="Ya sabes cómo" subtext="CotizApp" color="green" rotate={-8} />
        </div>
      </div>
    </section>
  );
}
