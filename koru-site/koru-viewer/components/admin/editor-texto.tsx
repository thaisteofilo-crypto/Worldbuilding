"use client"

import { EditorContent, useEditor, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Markdown } from "@tiptap/markdown"
import { Table } from "@tiptap/extension-table"
import { TableRow } from "@tiptap/extension-table-row"
import { TableHeader } from "@tiptap/extension-table-header"
import { TableCell } from "@tiptap/extension-table-cell"

/*
 * Editor do texto (Tiptap), carregado só no admin por import dinâmico
 * (ADM-02: nenhum byte de Tiptap no leitor). Sem barra de ferramentas:
 * os atalhos de markdown (## título, **negrito**, > citação, ---) bastam.
 * `onMudar` só dispara em edição de verdade, nunca ao abrir o texto,
 * para o autosave não reescrever um arquivo que ninguém tocou.
 */

export interface EditorTextoProps {
  markdown: string
  rotuloId: string
  onMudar: (markdown: string) => void
}

function paraMarkdown(editor: Editor): string {
  const comMarkdown = editor as Editor & { getMarkdown?: () => string }
  return comMarkdown.getMarkdown?.() ?? editor.getText()
}

export default function EditorTexto({ markdown, rotuloId, onMudar }: EditorTextoProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Markdown,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: markdown,
    contentType: "markdown",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": rotuloId,
        class: [
          "min-h-[50svh] rounded-sm border border-ink bg-paper px-4 py-4 font-serif text-read",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          "[&_h1]:mb-4 [&_h1]:font-serif [&_h1]:text-title [&_h1]:font-medium",
          "[&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-sans [&_h2]:text-ui [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-[0.14em]",
          "[&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-bold",
          "[&_p]:mb-[1.5em] [&_blockquote]:border-l-2 [&_blockquote]:border-ink [&_blockquote]:pl-4",
          "[&_hr]:my-8 [&_hr]:border-ink [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
          "[&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-ink [&_td]:p-2 [&_th]:border [&_th]:border-ink [&_th]:p-2 [&_th]:text-left",
        ].join(" "),
      },
    },
    onUpdate: ({ editor: e }) => onMudar(paraMarkdown(e)),
  })

  if (!editor) {
    return <div aria-hidden="true" className="min-h-[50svh] rounded-sm border border-ink bg-mist-100" />
  }
  return <EditorContent editor={editor} />
}
