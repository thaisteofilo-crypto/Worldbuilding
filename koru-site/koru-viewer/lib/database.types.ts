/*
 * Ponte para os tipos do banco. A fonte é lib/supabase/database.types.ts
 * (formato `supabase gen types`, coerente com supabase/migrations).
 * Os aliases abaixo existem só para o admin antigo, que ainda importa daqui;
 * a P8 apaga este arquivo quando não houver mais import.
 */

import type { Tables } from "./supabase/database.types"

export type { Database, Enums, Json, Tables, TablesInsert, TablesUpdate } from "./supabase/database.types"

export type Character = Omit<Tables<"characters">, "order_index"> & { order_index?: number }

export type Task = Omit<Tables<"tasks">, "status" | "category" | "priority"> & {
  status: "todo" | "in_progress" | "done"
  category: "conto" | "capitulo" | "biblia" | "site" | "outro"
  priority: "low" | "normal" | "high"
}

/**
 * @deprecated A tabela `documents` não existe no banco novo (SUP-01): os
 * textos vivem em content/ e o estado editorial em documents_catalog.
 */
export interface Document {
  id: string
  slug: string
  title: string
  section: "biblia" | "livro" | "contos" | "briefing" | "workflow"
  content: string
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}
