/* Resposta de exemplo da busca (forma de app/api/search). Não é uma story. */
import type { RespostaBusca } from "@/components/busca/tipos"
import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"

export const RESPOSTA_BOMI: RespostaBusca = {
  consulta: "bomi veh",
  grupos: [
    {
      id: "mundo",
      rotulo: "Mundo",
      itens: [
        {
          href: "/biblia/glossario-de-koru#a-c",
          titulo: "Bomi Veh",
          tipo: "Termo",
          cor: CORES_OBRA.mundo[0],
          trecho: [
            { texto: "Bomi Veh", marcado: true },
            { texto: ": solo-memória de Korú, em seis estados, do lilás vivo ao azul-frio.", marcado: false },
          ],
        },
        {
          href: "/personagens/amara",
          titulo: "Amara",
          tipo: "Personagem",
          cor: CORES_PERSONAGEM.amara.dot,
          trecho: [
            { texto: "O círculo azul-frio do ", marcado: false },
            { texto: "Bomi Veh", marcado: true },
            { texto: " guarda onde ela esteve.", marcado: false },
          ],
        },
      ],
    },
    {
      id: "livro",
      rotulo: "Livro",
      itens: [
        {
          href: "/livro/05",
          titulo: "Entre o lilás e o cinza",
          tipo: null,
          cor: CORES_OBRA.livro[0],
          trecho: [
            { texto: "O ", marcado: false },
            { texto: "Bomi Veh", marcado: true },
            { texto: " escureceu sob os cascos dela, denso, como quem fecha uma porta.", marcado: false },
          ],
        },
      ],
    },
    {
      id: "contos",
      rotulo: "Contos",
      itens: [
        {
          href: "/contos/temiku",
          titulo: "Temiku · Conto de Origem",
          tipo: null,
          cor: CORES_PERSONAGEM.temiku.dot,
          trecho: [
            { texto: "Emergiu do ", marcado: false },
            { texto: "Bomi Veh", marcado: true },
            { texto: " saturado. Não lembrava de ter nascido.", marcado: false },
          ],
        },
      ],
    },
  ],
}
