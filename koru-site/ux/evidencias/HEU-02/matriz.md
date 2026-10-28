# HEU-02 · matriz telas × estados (rodada 3)

Gerada por tests/e2e/navegacao/heu02-matriz.mjs contra http://localhost:3200. 404 global (/rota-que-nao-existe): 404. Vazio: EstadoVazio desenhado em galeria, perguntas e listas do admin (ver capturas das rodadas anteriores). Manutenção: 390-manutencao.png e 1440-manutencao.png.

| Viewport | Tela | Carregando (loading.tsx em) | Erro (error.tsx em) | 404 | CLS |
|---|---|---|---|---|---|
| 390 | Home | (viewer)\(home) | (viewer) | n/a (rota fixa; 404 global) | 0 |
| 390 | Capítulo | (viewer)\livro\[capitulo] | (viewer)\livro\[capitulo] | /livro/99 → 404 | 0.001 |
| 390 | Conto | (viewer)\contos\[personagem] | (viewer)\contos\[personagem] | /contos/xyz → 404 | 0 |
| 390 | Ficha | (viewer)\personagens\[nome] | (viewer)\personagens\[nome] | /personagens/xyz → 404 | 0 |
| 390 | Bíblia | (viewer)\biblia\[parte] | (viewer)\biblia\[parte] | /biblia/xx → 404 | 0 |
| 390 | Mundo | (viewer)\mundo | (viewer) | n/a (rota fixa; 404 global) | 0 |
| 390 | Galeria | (viewer)\galeria | (viewer)\galeria | n/a (rota fixa; 404 global) | 0 |
| 390 | Perguntas | (viewer)\perguntas-ao-mundo | (viewer)\perguntas-ao-mundo | n/a (rota fixa; 404 global) | 0 |
| 390 | Admin · Escrever | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 390 | Admin · Conversas | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 390 | Admin · Imagens | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 390 | Admin · Leitoras | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 1440 | Home | (viewer)\(home) | (viewer) | n/a (rota fixa; 404 global) | 0.003 |
| 1440 | Capítulo | (viewer)\livro\[capitulo] | (viewer)\livro\[capitulo] | /livro/99 → 404 | 0 |
| 1440 | Conto | (viewer)\contos\[personagem] | (viewer)\contos\[personagem] | /contos/xyz → 404 | 0 |
| 1440 | Ficha | (viewer)\personagens\[nome] | (viewer)\personagens\[nome] | /personagens/xyz → 404 | 0 |
| 1440 | Bíblia | (viewer)\biblia\[parte] | (viewer)\biblia\[parte] | /biblia/xx → 404 | 0 |
| 1440 | Mundo | (viewer)\mundo | (viewer) | n/a (rota fixa; 404 global) | 0 |
| 1440 | Galeria | (viewer)\galeria | (viewer)\galeria | n/a (rota fixa; 404 global) | 0 |
| 1440 | Perguntas | (viewer)\perguntas-ao-mundo | (viewer)\perguntas-ao-mundo | n/a (rota fixa; 404 global) | 0 |
| 1440 | Admin · Escrever | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 1440 | Admin · Conversas | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 1440 | Admin · Imagens | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |
| 1440 | Admin · Leitoras | admin\(protected) | admin\(protected) | n/a (rota fixa; 404 global) | 0 |

CLS máximo: 0.003 (limite 0,05).
