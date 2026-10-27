/*
 * /conversar foi fundida em /perguntas-ao-mundo (P3, MUN-05): o campo
 * "Pergunte ao mundo" fica no topo de lá. Redirecionamento permanente (308).
 * Route handler (e não página) para o status sair 308 de verdade, sem
 * passar pelo streaming do loading.tsx do leitor.
 */

function redirecionar(req: Request): Response {
  return new Response(null, {
    status: 308,
    headers: { Location: new URL("/perguntas-ao-mundo", req.url).toString() },
  })
}

export const GET = redirecionar
export const HEAD = redirecionar
