-- ════════════════════════════════════════════════════════════════════
-- Korú · seed de produção (idempotente: rodar 2 vezes não duplica nada)
-- Aplicado por `supabase db reset` (local) e por scripts/supabase-setup.mjs.
-- Nunca sobrescreve o que a autora editou: estado, título, ordem e cores
-- do catálogo, fichas de personagem e textos da home só entram se faltarem.
-- Gerado a partir de lib/navigation.ts, lib/characters.ts e content/.
-- ════════════════════════════════════════════════════════════════════

-- ─── Catálogo: 1 linha por arquivo publicável de content/ (SUP-04) ────
-- Todo texto que já está no site entra "no_ar". O que muda na estrutura
-- (arquivo, rota, palavras) é atualizado; o editorial fica como está.
insert into public.documents_catalog
  (slug, secao, tipo, titulo, href, caminho, ordem, personagem, cor_a, cor_b, palavras, estado)
select v.slug, v.secao::public.doc_secao, v.tipo::public.doc_tipo, v.titulo, v.href, v.caminho,
       v.ordem, v.personagem, v.cor_a, v.cor_b, v.palavras, 'no_ar'::public.doc_estado
from (values
  ('livro/01', 'livro', 'capitulo', 'O que ela é', '/livro/01', 'livro/capitulo-01.md', 0, null, 'oru', 'temu', 4707),
  ('livro/02', 'livro', 'capitulo', 'Manhãs', '/livro/02', 'livro/capitulo-02.md', 1, null, 'oru', 'temu', 3044),
  ('livro/03', 'livro', 'capitulo', 'A cidade', '/livro/03', 'livro/capitulo-03.md', 2, null, 'oru', 'temu', 3466),
  ('livro/04', 'livro', 'capitulo', 'A mentira silenciosa', '/livro/04', 'livro/capitulo-04.md', 3, null, 'oru', 'temu', 5181),
  ('livro/05', 'livro', 'capitulo', 'Entre o lilás e o cinza', '/livro/05', 'livro/capitulo-05.md', 4, null, 'oru', 'temu', 4619),
  ('livro/06', 'livro', 'capitulo', 'O que a floresta guarda', '/livro/06', 'livro/capitulo-06.md', 5, null, 'oru', 'temu', 4101),
  ('livro/07', 'livro', 'capitulo', 'O projeto do fim do luto', '/livro/07', 'livro/capitulo-07.md', 6, null, 'oru', 'temu', 3964),
  ('livro/08', 'livro', 'capitulo', 'A chuva', '/livro/08', 'livro/capitulo-08.md', 7, null, 'oru', 'temu', 3175),
  ('livro/09', 'livro', 'capitulo', 'O limiar como morada', '/livro/09', 'livro/capitulo-09.md', 8, null, 'oru', 'temu', 5710),
  ('livro/10', 'livro', 'capitulo', 'A noite antes', '/livro/10', 'livro/capitulo-10.md', 9, null, 'oru', 'temu', 3854),
  ('livro/11', 'livro', 'capitulo', 'O que ela paga', '/livro/11', 'livro/capitulo-11.md', 10, null, 'oru', 'temu', 4444),
  ('livro/12', 'livro', 'capitulo', 'O retorno', '/livro/12', 'livro/capitulo-12.md', 11, null, 'oru', 'temu', 3410),
  ('livro/epilogo', 'livro', 'epilogo', 'Epílogo', '/livro/epilogo', 'livro/epilogo.md', 12, null, 'paper', 'temu', 936),
  ('contos/amara', 'contos', 'conto', 'Amara · Conto de Origem', '/contos/amara', 'contos/conto-amara.md', 0, 'amara', 'azulfrio', 'solido', 3568),
  ('contos/oruku', 'contos', 'conto', 'Oruku · Conto de Origem', '/contos/oruku', 'contos/conto-oruku.md', 1, 'oruku', 'paper', 'azulfrio', 3694),
  ('contos/beku', 'contos', 'conto', 'Beku · Conto de Contexto', '/contos/beku', 'contos/conto-beku.md', 2, 'beku', 'amarelo', 'coral', 3075),
  ('contos/obaru', 'contos', 'conto', 'Obaru · Conto de Contexto', '/contos/obaru', 'contos/conto-obaru.md', 3, 'obaru', 'temu', 'solido', 4025),
  ('contos/kemdi', 'contos', 'conto', 'Kemdi · Conto de Contexto', '/contos/kemdi', 'contos/conto-kemdi.md', 4, 'kemdi', 'bomi', 'pinho', 2619),
  ('contos/temi', 'contos', 'conto', 'Temi · Conto de Contexto', '/contos/temi', 'contos/conto-temi.md', 5, 'temi', 'oru', 'pinho', 2906),
  ('contos/orike', 'contos', 'conto', 'Orike · Conto Especial', '/contos/orike', 'contos/conto-orike.md', 6, 'orike', 'bomi', 'oru', 3243),
  ('contos/temiku', 'contos', 'conto', 'Temiku · Conto de Origem', '/contos/temiku', 'contos/conto-temiku.md', 7, 'temiku', 'azulfrio', 'bomi', 2835),
  ('contos/kairo', 'contos', 'conto', 'Kairo · Conto de Origem', '/contos/kairo', 'contos/conto-kairo.md', 8, 'kairo', 'rosa-palido', 'coral', 2540),
  ('biblia/manifesto', 'biblia', 'biblia', 'Manifesto', '/biblia/manifesto', 'biblia/manifesto.md', 0, null, 'mist-200', 'solido', 233),
  ('biblia/parte-00', 'biblia', 'biblia', 'Introdução · A Língua de Korú', '/biblia/parte-00', 'biblia/parte-00-manifesto.md', 1, null, 'mist-200', 'solido', 333),
  ('biblia/parte-01', 'biblia', 'biblia', 'Física · A Natureza do Akwu', '/biblia/parte-01', 'biblia/parte-01-fisica-cosmologia.md', 2, null, 'mist-200', 'solido', 745),
  ('biblia/parte-02', 'biblia', 'biblia', 'Geografia · Ikwe e seus Lugares', '/biblia/parte-02', 'biblia/parte-02-geografia.md', 3, null, 'mist-200', 'solido', 1898),
  ('biblia/parte-03', 'biblia', 'biblia', 'Ecossistema · O Ciclo da Memória', '/biblia/parte-03', 'biblia/parte-03-ecossistema.md', 4, null, 'mist-200', 'solido', 1986),
  ('biblia/parte-04', 'biblia', 'biblia', 'Criaturas · Os Seres de Korú', '/biblia/parte-04', 'biblia/parte-04-criaturas.md', 5, null, 'mist-200', 'solido', 880),
  ('biblia/parte-05', 'biblia', 'biblia', 'Personagens · Quem Habita', '/biblia/parte-05', 'biblia/parte-05-personagens.md', 6, null, 'mist-200', 'solido', 2510),
  ('biblia/parte-06', 'biblia', 'biblia', 'Regras · Os 13 Acordos', '/biblia/parte-06', 'biblia/parte-06-regras.md', 7, null, 'mist-200', 'solido', 1309),
  ('biblia/parte-07', 'biblia', 'biblia', 'Cultura · Como se Vive', '/biblia/parte-07', 'biblia/parte-07-cultura.md', 8, null, 'mist-200', 'solido', 651),
  ('biblia/parte-08', 'biblia', 'biblia', 'Linha do Tempo · As Seis Eras', '/biblia/parte-08', 'biblia/parte-08-linha-do-tempo.md', 9, null, 'mist-200', 'solido', 1080),
  ('biblia/glossario-de-koru', 'biblia', 'biblia', 'Glossário de Korú', '/biblia/glossario-de-koru', 'biblia/glossario-de-koru.md', 10, null, 'mist-200', 'solido', 3450),
  ('biblia/glossario-de-lugares', 'biblia', 'biblia', 'Glossário de Lugares', '/biblia/glossario-de-lugares', 'biblia/glossario-de-lugares.md', 11, null, 'mist-200', 'solido', 3765)
) as v (slug, secao, tipo, titulo, href, caminho, ordem, personagem, cor_a, cor_b, palavras)
on conflict (slug) do update
  set href = excluded.href,
      caminho = excluded.caminho,
      palavras = excluded.palavras;

-- ─── Personagens ──────────────────────────────────────────────────────
insert into public.characters
  (slug, name, role, gradient, accent_color, morphology, ability, status, origin, species, location, mark, quote, description, order_index)
values
  ('temiku', 'Temiku', 'Ser de limiar, origem de evento', 'linear-gradient(180deg, var(--color-azulfrio) 0%, var(--color-bomi) 100%)', 'var(--color-petroleo)', 'Quadrúpede com chifres. Partes sólidas (herança Onkweri) coexistindo com partes translúcidas (herança Azuri).', 'Equilíbrio de luz instável. Luz baixa = endurece. Luz alta = dissolução acelera.', 'Existindo', 'Emergiu de Bomi Veh saturado pela dissolução de Amara + Luz Limiar de Oruku', 'Limiar', 'Akwu — sem lugar fixo, trânsito entre zonas de luz', 'Marcas na testa e bordas dos olhos, herdadas do evento de origem. Padrão azul-frio sobre superfície translúcida.', 'O equilíbrio não é conforto. É a distância exata entre endurecer e desaparecer.', 'Temiku não nasceu. Emergiu de um evento — a saturação simultânea do Bomi Veh pela dissolução de Amara e pela frequência Limiar de Oruku. Carrega em si duas naturezas opostas: partes que endurecem na ausência de luz e partes que se dissolvem quando há luz demais. Sua contenção emocional não é frieza — é mecanismo de sobrevivência física.', 0),
  ('amara', 'Amara', 'Azuri, dissolvida', 'linear-gradient(180deg, var(--color-azulfrio) 0%, var(--color-solido) 100%)', 'var(--color-azulfrio)', 'Azuri, quadrúpede com chifres, sem mãos. Toque pela testa ou focinho.', 'Dissolução voluntária em Bomi Veh. Única instância de Bomi Veh azul-frio documentada.', 'Dissolvida, frequência preservada no Bomi Veh', 'Azuri. Isilo-Ori na testa e bordas dos olhos.', 'Azuri', 'Dissolvida no Bomi Veh — frequência distribuída no campo', 'Isilo-Ori na testa e bordas dos olhos. Padrão lilás sobre superfície translúcida.', 'Dissolver não é desaparecer. É tornar-se parte do que sustenta tudo.', 'Amara era Azuri — translúcida, com chifres que filtravam luz. Sua dissolução voluntária no Bomi Veh é o único caso documentado que produziu o estado azul-frio no campo de memória. Não morreu: dissolveu-se. Sua frequência persiste no Bomi Veh, e foi parte do evento que gerou Temiku.', 1),
  ('oruku', 'Oruku', 'Onkweri, passagem presa', 'linear-gradient(180deg, var(--color-paper) 0%, var(--color-azulfrio) 100%)', 'var(--color-azul)', 'Onkweri, quadrúpede sólido. Bomi Veh solidificado. Chifres.', 'Luz Limiar (Azuri), altera frequência do ambiente. Nunca aparece visualmente na narrativa.', 'Passagem presa, frequência sem receptor, fora do ciclo', 'Onkweri. Estado atual: anomalia.', 'Onkweri', 'Fora do ciclo — anomalia no Akwu, sem localização fixa', 'Não possui — estado de passagem presa impede manifestação visual', 'Existir sem ser visto é ainda existir. A frequência não precisa de forma.', 'Oruku é Onkweri — sólido, denso, feito de Bomi Veh solidificado. Mas carrega uma anomalia: sua frequência é Luz Limiar, típica dos Azuri. Existe como passagem presa — uma frequência sem receptor, fora do ciclo natural do Akwu. Nunca aparece visualmente na narrativa. Apenas seu rastro persiste: a cor azul-fria nas veias de Temiku.', 2),
  ('beku', 'Beku', 'Azuri', 'linear-gradient(180deg, var(--color-amarelo) 0%, var(--color-coral) 100%)', 'var(--color-oru)', 'Azuri, quadrúpede com chifres.', 'A definir.', 'A definir', 'Azuri.', 'Azuri', 'Akwu — zonas de luz Oru', 'Isilo-Ori na testa e bordas dos olhos.', 'A luz passa. O que fica é o que ela tocou.', 'Beku é Azuri — translúcida, quadrúpede com chifres que filtram e redistribuem a luz do Akwu. Sua história se entrelaça com a de Obaru, num contexto que ainda será revelado nos contos.', 3),
  ('obaru', 'Obaru', 'Onkweri', 'linear-gradient(180deg, var(--color-temu) 0%, var(--color-solido) 100%)', 'var(--color-solido)', 'Onkweri, quadrúpede sólido. Bomi Veh solidificado.', 'A definir.', 'A definir', 'Onkweri.', 'Onkweri', 'Akwu — zonas de luz Temu', 'Isilo-Ori na testa e bordas dos olhos.', 'O que solidifica não esquece. Apenas carrega de outra forma.', 'Obaru é Onkweri — sólido, denso, corpo feito de Bomi Veh solidificado. Conectado a Beku por contexto e a Kemdi por laços que os contos revelarão.', 4),
  ('kemdi', 'Kemdi', 'Onkweri', 'linear-gradient(180deg, var(--color-bomi) 0%, var(--color-pinho) 100%)', 'var(--color-temu)', 'Onkweri, quadrúpede sólido.', 'A definir.', 'A definir', 'Onkweri.', 'Onkweri', 'Akwu — zonas de luz Temu', 'Isilo-Ori na testa e bordas dos olhos.', 'Densidade não é peso. É presença que não se desfaz.', 'Kemdi é Onkweri — sólido, quadrúpede. Sua história conecta-se a Obaru por laços que os contos de contexto revelarão.', 5),
  ('temi', 'Temi', 'Onkweri — nômade, figura de apoio', 'linear-gradient(180deg, var(--color-oru) 0%, var(--color-pinho) 100%)', 'var(--color-pinho)', 'Onkweri, quadrúpede com chifres menores e mais flexíveis que a média. Substância levemente dispersa: camadas de lugares diferentes sobrepostas em ângulos irregulares.', 'Leitura empírica do teto do Akwu e sincronia instintiva com o Ngurui. O passo se move com o pulso do mundo, não contra ele.', 'Em trânsito — vida nômade no Bomi-Weh, a caminho de Orunjó', 'Onkweri. Nômade das planícies do Bomi-Weh.', 'Onkweri', 'Bomi-Weh — planícies abertas, sem dossel de Ariku', 'Isilo-Ori na testa e bordas dos olhos.', 'O presente é o único lugar que se tem. O resto é direção.', 'Temi é Onkweri nômade — substância mais dispersa que a dos Onkweri de cidade, cada lugar onde passou deixou frequência nas camadas do corpo. O nomadismo não é liberdade heroica: é a forma que encontrou de não ter que escolher quando nenhum lugar tinha espaço. No livro, oferece cuidado sem exigência — de quem sabe o que é não ter onde pousar.', 6),
  ('orike', 'Orike', 'Perspectiva do Bomi Veh', 'linear-gradient(180deg, var(--color-bomi) 0%, var(--color-oru) 100%)', 'var(--color-bomi)', 'Bomi Veh, campo de memória fosforescente. Não tem forma física definida.', 'Percepção total do campo de memória do Akwu.', 'Presente, campo ativo', 'O próprio Bomi Veh como entidade.', 'Bomi Veh', 'Todo o Akwu — o próprio campo de memória', 'Não possui — não tem forma física para portar marcas', 'Tudo o que toca o chão, o chão guarda. Não por escolha. Por natureza.', 'Orike não é um ser — é uma perspectiva. O Bomi Veh, campo de memória fosforescente que cobre o chão do Akwu, percebendo a si mesmo. Registra tudo: cada dissolução, cada solidificação, cada frequência que o atravessa. Seu conto será narrado a partir dessa perspectiva única — o solo que lembra.', 7),
  ('kairo', 'Kairo', '', 'linear-gradient(180deg, var(--color-rosa-palido) 0%, var(--color-coral) 100%)', 'var(--color-coral)', '', '', '', '', 'Limiar', '', '', '', '', 8)
on conflict (slug) do nothing;

-- ─── Textos da home (chaves documentadas em lib/site-content.ts) ──────
insert into public.site_content (key, value)
values
  ('hero.tagline', 'Um mundo cuja física é baseada em memória.'),
  ('section.livro.label', 'Livro'),
  ('section.livro.titulo', 'O Peso da Luz'),
  ('section.livro.description', 'A história de Temiku, em capítulos. O fio longo do mundo, do início ao fim, sem atalho. Leia depois dos contos, ou antes, se preferir o caminho largo primeiro.'),
  ('section.contos.label', 'Contos'),
  ('section.contos.titulo', 'Vozes do Akwu'),
  ('section.contos.description', 'Cada conto é um corte rente: uma cena, uma decisão, uma perda. Pequenos textos literários que mostram o mundo por dentro de quem o vive. Comece por Amara e siga na ordem, ou escolha o nome que te chamar.'),
  ('section.biblia.label', 'Bíblia do Mundo'),
  ('section.biblia.titulo', 'O arquivo vivo'),
  ('section.biblia.description', 'A bíblia é a fundação. Aqui o mundo se explica por dentro: a física da memória, os ciclos de luz, as criaturas que habitam o Akwu. Comece por aqui se quiser saber em que terreno está pisando.'),
  ('section.personagens.label', 'Personagens'),
  ('section.personagens.titulo', 'Os seres do Akwu'),
  ('section.personagens.description', 'Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias.'),
  ('footer.copyright', 'Todos os direitos reservados a Thaís Teófilo')
on conflict (key) do nothing;
