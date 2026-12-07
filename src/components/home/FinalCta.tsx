"use client";

import { motion } from "framer-motion";
import Stamp from "@/components/ui/Stamp";
import { trackEvent } from "@/lib/analytics";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/stores";

export default function FinalCta() {
  return (
    <section className="bg-ink">
      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl font-heading text-3xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-4xl"
        >
          No dejes que se te vaya la próxima venta
        </motion.h2>
        <p className="mt-4 max-w-md font-body text-base text-white/60">
          Descarga CotizApp gratis y empieza a cotizar más rápido hoy mismo.
        </p>

        <div className="mt-10 flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href={APP_STORE_URL}
 onClick={() => trackEvent("store_click", { store: "app_store", location: "final_cta" })} target="_blank" rel="noopener noreferrer">
              <img
                src="/App_Store.png"
                alt="Descárgalo en App Store"
                className="h-12 w-auto"
              />
            </a>
            <a href={GOOGLE_PLAY_URL}
 onClick={() => trackEvent("store_click", { store: "google_play", location: "final_cta" })} target="_blank" rel="noopener noreferrer">
              <img
                src="/GooglePlay.png"
                alt="Disponible en Google Play"
                className="h-12 w-auto"
              />
            </a>
          </div>
          <Stamp text="Gratis" subtext="Descárgala hoy" color="green" rotate={-8} />
        </div>
      </div>
    </section>
  );
}
