"use client"

import * as React from "react"
import { BookOpenIcon, HeadphonesIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { FloatingButton } from "@/components/ui/floating-button"
import { toast } from "@/components/ui/toast"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CharacterDot } from "@/components/koru/character-dot"
import { CapaGranulada } from "@/components/koru/capa-granulada"
import { SectionHeader } from "@/components/koru/section-header"
import { Ilustracao } from "@/components/koru/ilustracao"
import { CORES_PERSONAGEM, characterOrder } from "@/lib/characters"
import { CATALOGO } from "@/lib/navigation"

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function Primitivos() {
  const [periodo, setPeriodo] = React.useState<"hoje" | "7d" | "30d">("hoje")

  return (
    <main id="conteudo" className="site-container flex flex-col gap-14 py-10">
      <h1 className="font-display text-section md:text-section-lg">Primitivos</h1>

      <section className="flex flex-col gap-4" aria-labelledby="s-botoes">
        <SectionHeader id="s-botoes" titulo="Botões" />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => esperar(1500).then(() => toast.sucesso("Publicado.", { desfazer: () => {} }))}>
            Publicar
          </Button>
          <Button variant="secundaria">Voltar</Button>
          <Button variant="secundaria" disabled>
            Indisponível
          </Button>
          <Button carregando>Salvando</Button>
        </div>
        <Segmented
          label="Período"
          mostrarRotulo
          value={periodo}
          onValueChange={setPeriodo}
          options={[
            { value: "hoje", label: "Hoje" },
            { value: "7d", label: "7 dias" },
            { value: "30d", label: "30 dias" },
          ]}
        />
        <div className="flex gap-2.5">
          <FloatingButton label="Sumário">
            <BookOpenIcon aria-hidden="true" />
          </FloatingButton>
          <FloatingButton label="Ouvir">
            <HeadphonesIcon aria-hidden="true" />
          </FloatingButton>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="s-paineis">
        <SectionHeader id="s-paineis" titulo="Sheet e diálogo" />
        <div className="flex flex-wrap gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secundaria">Abrir sumário</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Sumário</SheetTitle>
                <SheetDescription>Partes deste texto.</SheetDescription>
              </SheetHeader>
              <ul className="px-[18px]">
                {CATALOGO.livro.slice(0, 4).map((o) => (
                  <li key={o.slug} className="border-t border-mist-200">
                    <a href={o.href} className="flex min-h-11 items-center text-ui">
                      {o.titulo}
                    </a>
                  </li>
                ))}
              </ul>
            </SheetContent>
          </Sheet>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secundaria">Excluir para sempre</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Excluir “Amara · Conto de Origem”?</DialogTitle>
                <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secundaria">Cancelar</Button>
                <Button>Excluir</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      <section className="flex max-w-md flex-col gap-3" aria-labelledby="s-campos">
        <SectionHeader id="s-campos" titulo="Campos" />
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          validar={(v) => (v.includes("@") ? null : "Escreva um e-mail com @, como nome@exemplo.com.")}
        />
        <Label htmlFor="nota">Nota</Label>
        <Textarea id="nota" />
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="s-tabela">
        <SectionHeader id="s-tabela" titulo="Tabela" />
        <Table rotulo="Contos">
          <TableHeader>
            <TableRow>
              <TableHead>Personagem</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CATALOGO.contos.slice(0, 4).map((o) => (
              <TableRow key={o.slug}>
                <TableCell>
                  <CharacterDot label={o.personagem ? CORES_PERSONAGEM[o.personagem].rotulo : "Korú"} personagem={o.personagem ?? undefined} mostrarNome />
                </TableCell>
                <TableCell className="font-serif text-obra">{o.titulo}</TableCell>
                <TableCell>
                  <Badge>No ar</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="s-capas">
        <SectionHeader id="s-capas" titulo="Capas e bolinhas" />
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {characterOrder.map((slug) => {
            const c = CORES_PERSONAGEM[slug]
            return (
              <li key={slug} className="flex flex-col gap-1.5">
                <div className="relative aspect-[2/3] overflow-hidden rounded-sm">
                  <CapaGranulada
                    slug={`contos/${slug}`}
                    a={c.capa[0]}
                    b={c.capa[1]}
                    variante={"dissolucao" in c && c.dissolucao ? "dissolucao" : "padrao"}
                  />
                </div>
                <CharacterDot label={c.rotulo} personagem={slug} mostrarNome className="text-ui" />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="s-faq">
        <SectionHeader id="s-faq" titulo="Perguntas" />
        <Accordion>
          <AccordionItem value="a">
            <AccordionTrigger>De onde vem a luz do Akwu?</AccordionTrigger>
            <AccordionContent>Do teto interno. Os Ariku filtram e espalham para os lados.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>O que é o Bomi Veh?</AccordionTrigger>
            <AccordionContent>O solo-memória de Korú.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="s-outros">
        <SectionHeader id="s-outros" titulo="Painel, skeleton e ilustração" />
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Painel</CardTitle>
          </CardHeader>
          <CardContent>Raio de 12px, fio preto.</CardContent>
        </Card>
        <div className="flex max-w-md flex-col gap-2">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Separator />
        <Ilustracao nome="inicio" alt="" className="max-w-md" />
      </section>
    </main>
  )
}
