import type { Metadata } from "next";

/** URL publique, surchargeable par l'environnement de déploiement. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://clean-lap.vercel.app";

export const SITE_NAME = "CleanLap";

export const SITE_OPEN_GRAPH = {
  title: "CleanLap — Tableau de bord Formule 1",
  description:
    "Une application pour les fans de Formule 1. Votre tableau de bord F1 clair, rapide et accessible.",
  siteName: SITE_NAME,
  locale: "fr_FR",
  type: "website",
} satisfies Metadata["openGraph"];
