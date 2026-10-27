import { revalidatePath, revalidateTag } from "next/cache"

/*
 * Invalidação de cache depois de mudanças do admin ou da publicação agendada.
 * Tags: "catalogo" (lista inteira), "doc:<slug>" (uma obra), "audio" (signed
 * URLs das faixas, renovadas quando uma versão nova é publicada).
 */

const AGORA = { expire: 0 }

// Invalida o cache de todas as páginas servidas pelo layout raiz.
// Chamar após qualquer mutação no admin (banners, card-images, characters,
// site-content, editor de MD, gallery) para que a edição apareça no público
// no próximo request, sem esperar redeploy.
export function revalidatePublicSite() {
  try {
    revalidatePath("/", "layout")
  } catch {
    // revalidatePath só funciona em route handlers/server actions; ignora
    // silenciosamente se chamada fora desse contexto.
  }
}

/** Invalida o catálogo e as obras indicadas ("contos/amara", "livro/01"). */
export function revalidarObras(slugs: readonly string[]) {
  try {
    revalidateTag("catalogo", AGORA)
    for (const slug of slugs) {
      revalidateTag(`doc:${slug}`, AGORA)
      revalidatePath(`/${slug}`)
    }
    revalidatePath("/")
  } catch {
    // fora de um contexto de request: nada a invalidar
  }
}

/** Invalida a faixa de áudio de uma obra (nova versão publicada). */
export function revalidarAudio(slug: string) {
  try {
    void slug
    revalidateTag("audio", AGORA)
  } catch {}
}
