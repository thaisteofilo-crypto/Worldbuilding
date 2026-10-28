"use client"

import dynamic from "next/dynamic"

/*
 * EstadoTela para os error boundaries (Client Components) (PERF-03): o
 * boundary é baixado em toda página, mas a tela de erro quase nunca aparece.
 * Com o import dinâmico, Ilustracao, next/image e o grafismo saem do JS
 * inicial e só vêm quando um erro de fato acontece.
 */
export const EstadoTelaTardio = dynamic(() => import("./estado-tela").then((m) => m.EstadoTela))
