// FORM-01 (botões), TIP-01 (Inter), MOV-01 (transições) e MOV-03 (reduce). Ver scripts/identidade/nucleo.mjs.
// --so=botoes,fonte limita as checagens.
import { rodar } from "./identidade/nucleo.mjs"
const so = process.argv.find((a) => a.startsWith("--so="))?.slice(5).split(",")
await rodar(so ?? ["botoes", "fonte", "mov", "reduce"], "FORM-01/TIP-01/MOV-01/MOV-03")
