// SB-01: abre toda story (ou rota com --rotas) e coleta pageerror, console.error e "render failed". Ver scripts/identidade/nucleo.mjs.
import { rodar } from "./identidade/nucleo.mjs"
await rodar(["erros"], "SB-01 erros")
