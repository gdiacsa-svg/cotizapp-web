"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/stores";

// En computadora (o mientras no se sabe el dispositivo) lleva a los badges
// de tiendas del Hero en la página principal.
export const DOWNLOAD_ANCHOR = "/#descargar";

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  // iPadOS 13+ se reporta como Mac; se distingue por la pantalla táctil.
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  return "desktop";
}

// El dispositivo no cambia mientras la página está abierta: no hay nada que
// escuchar.
const subscribe = () => () => {};

export default function StoreLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  // En el servidor y durante la hidratación React usa getServerSnapshot
  // ("desktop"), así el HTML coincide y no hay error de hidratación. Justo
  // después vuelve a renderizar con el dispositivo real.
  const platform = useSyncExternalStore(
    subscribe,
    detectPlatform,
    () => "desktop" as Platform
  );

  if (platform === "desktop") {
    return (
      <a href={DOWNLOAD_ANCHOR} className={className}>
        {children}
      </a>
    );
  }

  return (
    <a
      href={platform === "ios" ? APP_STORE_URL : GOOGLE_PLAY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
