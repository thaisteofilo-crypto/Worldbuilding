"use client"

import * as React from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { FALHA_DE_REDE } from "./acao-segura"

/*
 * Configurações numa página só, em sanfona (ADM-06): Site, Abertura,
 * Chamadas da página inicial e Perguntas ao mundo. Cada controle tem uma
 * linha de ajuda, salva sozinho (ao sair do campo ou ao tocar no
 * interruptor) e o aviso traz Desfazer. Pausar as perguntas não apaga nada
 * e volta com 1 toque (Desfazer), então não pede confirmação; a senha da IA,
 * que é perigosa, só troca com Salvar, pede confirmação e também tem Desfazer.
 * Os textos da home moram aqui; a imagem do topo tem um dono só, os Banners
 * de Arquivo (ADM-01), e a Abertura só aponta para lá com um link de texto.
 * HEU-01: toda queda de rede vira a frase de FALHA_DE_REDE, em português.
 */

export interface CampoConfig {
  chave: string
  rotulo: string
  ajuda: string
  valor: string
  /** 1 = campo de uma linha. */
  linhas?: number
  max?: number
}

export type SecaoConfig = "site" | "abertura" | "chamadas" | "perguntas"

async function gravar(chave: string, valor: string) {
  let res: Response
  try {
    res = await fetch("/api/site-content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: chave, value: valor }),
    })
  } catch {
    throw new Error(FALHA_DE_REDE.erro)
  }
  if (!res.ok) {
    const dados = await res.json().catch(() => ({}))
    throw new Error(dados.error ?? "Não deu para salvar. Tente de novo.")
  }
}

function Campo({ campo }: { campo: CampoConfig }) {
  const [valor, setValor] = React.useState(campo.valor)
  const salvo = React.useRef(campo.valor)
  const [estado, setEstado] = React.useState<"" | "Salvando…" | "Salvo">("")
  const id = `cfg-${campo.chave.replace(/\./g, "-")}`
  const max = campo.max
  const validar = (v: string) =>
    !v.trim() ? "Este texto não pode ficar vazio." : max && v.trim().length > max ? `Use no máximo ${max} letras.` : null

  async function sair() {
    const novo = valor.trim()
    if (validar(novo) || novo === salvo.current) return
    const anterior = salvo.current
    setEstado("Salvando…")
    try {
      await gravar(campo.chave, novo)
      salvo.current = novo
      setEstado("Salvo")
      toast.sucesso(`${campo.rotulo}: salvo.`, {
        desfazer: async () => {
          try {
            await gravar(campo.chave, anterior)
            salvo.current = anterior
            setValor(anterior)
            toast.aviso("Desfeito.")
          } catch (e) {
            toast.erro((e as Error).message)
          }
        },
      })
    } catch (e) {
      setEstado("")
      // HEU-01: a falha traz 1 ação de correção, não só a frase.
      toast.erro((e as Error).message, { tentarDeNovo: () => void sair() })
    }
  }

  const comum = {
    id,
    value: valor,
    "aria-describedby": `${id}-ajuda`,
    validar,
    onBlur: sair,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValor(e.target.value)
      setEstado("")
    },
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-3">
        <Label htmlFor={id}>{campo.rotulo}</Label>
        <span className="ml-auto text-ui" aria-live="polite">
          {estado}
        </span>
      </div>
      <p id={`${id}-ajuda`} className="text-ui">
        {campo.ajuda}
      </p>
      {campo.linhas === 1 ? (
        <Input {...comum} autoComplete="off" />
      ) : (
        <Textarea {...comum} rows={campo.linhas ?? 3} className="font-serif text-read" />
      )}
    </div>
  )
}

function Interruptor({ ligadas: inicial }: { ligadas: boolean }) {
  const [ligadas, setLigadas] = React.useState(inicial)
  const [ocupado, setOcupado] = React.useState(false)

  async function aplicar(novo: boolean, avisar = true) {
    setOcupado(true)
    try {
      await gravar("home.perguntas_ao_mundo", novo ? "ligadas" : "desligadas")
      setLigadas(novo)
      if (avisar) {
        toast.sucesso(novo ? "Perguntas ao mundo ligadas." : "Perguntas ao mundo pausadas.", {
          desfazer: () => void aplicar(!novo, false).then(() => toast.aviso("Desfeito.")),
        })
      }
    } catch (e) {
      toast.erro((e as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span id="rotulo-perguntas" className="flex-1 text-ui font-bold">
          Leitoras podem perguntar ao mundo
        </span>
        {/* UI-02: o interruptor é o Button segmentado com role=switch (marcado = fundo e fio de 2px). */}
        <Button
          type="button"
          variant="segmentado"
          size="compacto"
          role="switch"
          aria-checked={ligadas}
          aria-labelledby="rotulo-perguntas"
          aria-describedby="ajuda-perguntas"
          aria-busy={ocupado || undefined}
          disabled={ocupado}
          data-slot="interruptor-perguntas"
          onClick={() => void aplicar(!ligadas)}
          className="min-w-28"
        >
          {ligadas ? "Ligadas" : "Pausadas"}
        </Button>
      </div>
      <p id="ajuda-perguntas" className="text-ui">
        Ligadas, quem lê pode fazer perguntas sobre Korú e a IA responde com base na bíblia. Pausadas, o campo de perguntas avisa que
        está pausado.
      </p>
    </div>
  )
}

const validarChave = (v: string) =>
  !v.trim()
    ? "Cole a senha."
    : v.trim().startsWith("sk-ant-")
      ? null
      : "Essa não parece a senha da IA. Copie de novo, inteira, da página da sua conta na Anthropic."

function SenhaDaIa({ ligada, podeTrocar }: { ligada: boolean; podeTrocar: boolean }) {
  const [chave, setChave] = React.useState("")
  const [erro, setErro] = React.useState<string | null>(null)
  const [salvando, setSalvando] = React.useState(false)
  const [confirmar, setConfirmar] = React.useState(false)

  async function testar() {
    const res = await fetch("/api/settings/test", { method: "POST" }).catch(() => null)
    const dados = res ? await res.json().catch(() => ({})) : {}
    if (res?.ok && dados.ok) toast.sucesso("A IA respondeu. Está tudo certo.")
    else toast.erro(dados.error ?? "A IA não respondeu. Confira a senha e teste de novo.")
  }

  async function desfazerChave() {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ desfazer: true }),
    }).catch(() => null)
    const dados = res ? await res.json().catch(() => ({})) : {}
    if (res?.ok) toast.aviso("A senha anterior voltou.")
    else toast.erro(dados.error ?? "Não deu para desfazer. Tente de novo.")
  }

  // Valor perigoso: Salvar só abre a confirmação; a troca acontece no diálogo.
  function pedirConfirmacao(e: React.FormEvent) {
    e.preventDefault()
    const problema = validarChave(chave)
    setErro(problema)
    if (problema || salvando) return
    setConfirmar(true)
  }

  async function salvar() {
    setConfirmar(false)
    if (salvando) return
    setSalvando(true)
    let res: Response | null = null
    let dados: { error?: string } = {}
    try {
      res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: chave.trim() }),
      })
      dados = await res.json().catch(() => ({}))
    } catch {
      res = null
    } finally {
      setSalvando(false)
    }
    if (!res?.ok) {
      toast.erro(dados.error ?? "Não deu para salvar. Confira a conexão e tente de novo.")
      return
    }
    setChave("")
    toast.sucesso("Senha salva. Use Testar agora para conferir.", { desfazer: desfazerChave })
  }

  return (
    <div className="flex flex-col gap-4 border-t border-ink pt-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex flex-1 items-center gap-2 text-ui">
          <span
            aria-hidden="true"
            className={ligada ? "size-3 rounded-full border border-ink bg-pinho" : "size-3 rounded-full border border-ink bg-coral"}
          />
          <span>
            IA das respostas: <span className="font-bold">{ligada ? "conectada" : "sem conexão"}</span>
          </span>
        </p>
        <Button variant="secundaria" size="compacto" onClick={testar} aria-describedby="ajuda-testar">
          Testar agora
        </Button>
      </div>
      <p id="ajuda-testar" className="text-ui">
        Testar faz uma pergunta curta à IA e diz se ela respondeu. As leitoras não veem o teste.
      </p>
      {podeTrocar && (
        <form onSubmit={pedirConfirmacao} className="flex flex-col gap-2" noValidate>
          <Label htmlFor="chave-ia">Nova senha da IA</Label>
          <p id="ajuda-chave" className="text-ui">
            Copie a senha na página da sua conta na Anthropic e cole aqui, inteira. Ao salvar, o aviso traz Desfazer, que devolve a
            senha anterior.
          </p>
          <Input
            id="chave-ia"
            type="password"
            autoComplete="off"
            aria-describedby="ajuda-chave"
            value={chave}
            onChange={(e) => setChave(e.target.value)}
            validar={validarChave}
            erro={erro}
          />
          <Button type="submit" variant="secundaria" size="compacto" className="self-start" carregando={salvando}>
            Salvar senha
          </Button>
        </form>
      )}
      <Dialog open={confirmar} onOpenChange={setConfirmar}>
        <DialogContent role="alertdialog" data-slot="confirmar-senha">
          <DialogHeader>
            <DialogTitle>Trocar a senha da IA?</DialogTitle>
            <DialogDescription>
              Com uma senha errada, as perguntas ao mundo param de responder. Se isso acontecer, Desfazer devolve a senha anterior.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              {/* Foco inicial no botão seguro (HEU-03). */}
              <Button variant="secundaria" autoFocus>
                Manter a atual
              </Button>
            </DialogClose>
            <Button onClick={() => void salvar()}>Trocar senha</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface Props {
  titulo: CampoConfig
  abertura: CampoConfig
  chamadas: CampoConfig[]
  perguntasLigadas: boolean
  iaLigada: boolean
  podeTrocarSenha: boolean
  abrir?: SecaoConfig
}

/*
 * R6 rodada 2 (PAR-03, PAR-04, HIE-03): 3 seções, na ordem do que mais muda.
 * Só os textos que o site mostra hoje: a home pública tem a abertura e
 * Personagens; as chamadas de Bíblia, Contos e Livro saíram com as seções.
 * "chamadas" continua aceito em ?abrir= e abre "Página inicial".
 */
const SECOES: { id: SecaoConfig; titulo: string; legenda: string }[] = [
  { id: "abertura", titulo: "Página inicial", legenda: "A frase embaixo do nome Korú, no topo, e a frase da seção Personagens." },
  { id: "site", titulo: "Nome do site e rodapé", legenda: "O nome na aba do navegador e nos links compartilhados, e a linha de direitos no fim de todas as páginas." },
  { id: "perguntas", titulo: "Perguntas ao mundo", legenda: "Ligar ou pausar as perguntas das leitoras e conferir a IA." },
]

const RODAPE = "footer.copyright"

export function Configuracoes({ titulo, abertura, chamadas, perguntasLigadas, iaLigada, podeTrocarSenha, abrir }: Props) {
  const conteudo: Record<SecaoConfig, React.ReactNode> = {
    site: (
      <div className="flex flex-col gap-6">
        <Campo campo={titulo} />
        {chamadas
          .filter((c) => c.chave === RODAPE)
          .map((c) => (
            <Campo key={c.chave} campo={c} />
          ))}
      </div>
    ),
    abertura: (
      <div className="flex flex-col gap-6">
        <Campo campo={abertura} />
        {chamadas
          .filter((c) => c.chave !== RODAPE)
          .map((c) => (
            <Campo key={c.chave} campo={c} />
          ))}
        <p className="text-ui">A imagem grande do topo fica na aba Imagens, logo ao lado.</p>
      </div>
    ),
    chamadas: null,
    perguntas: (
      <div className="flex flex-col gap-4">
        <Interruptor ligadas={perguntasLigadas} />
        <SenhaDaIa ligada={iaLigada} podeTrocar={podeTrocarSenha} />
      </div>
    ),
  }

  return (
    <>
    {/* R6 (PAR-03): tudo recolhido; cada seção abre com 1 toque. A página dá o h2; o Accordion usa h3. */}
    <Accordion defaultValue={abrir ? [abrir === "chamadas" ? "abertura" : abrir] : []} data-slot="configuracoes">
      {SECOES.map((s) => (
        <AccordionItem key={s.id} value={s.id} id={`cfg-${s.id}`}>
          <AccordionTrigger>{s.titulo}</AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4 font-sans text-ui">
            <p className="text-ui">{s.legenda}</p>
            {conteudo[s.id]}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
    </>
  )
}
