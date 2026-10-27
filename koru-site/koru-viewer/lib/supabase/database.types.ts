/*
 * Tipos do banco (SUP-03), no formato de `supabase gen types typescript`.
 * Escritos a partir de supabase/migrations; quando o projeto novo existir,
 * regenerar com:
 *   npx supabase gen types typescript --linked --schema public > lib/supabase/database.types.ts
 * e o diff deve sair vazio. Só o schema public é exposto pela API.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Permite ao cliente supabase-js inferir a versão do PostgREST.
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admin_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      audio_tracks: {
        Row: {
          bytes: number | null
          caminho: string
          created_at: string
          criado_por: string | null
          duracao: number | null
          erro: string | null
          estado: Database["public"]["Enums"]["audio_estado"]
          id: string
          lufs: number | null
          mapa: Json | null
          mime: string
          publicada_em: string | null
          slug: string
          updated_at: string
          versao: number
        }
        Insert: {
          bytes?: number | null
          caminho: string
          created_at?: string
          criado_por?: string | null
          duracao?: number | null
          erro?: string | null
          estado?: Database["public"]["Enums"]["audio_estado"]
          id?: string
          lufs?: number | null
          mapa?: Json | null
          mime?: string
          publicada_em?: string | null
          slug: string
          updated_at?: string
          versao: number
        }
        Update: {
          bytes?: number | null
          caminho?: string
          created_at?: string
          criado_por?: string | null
          duracao?: number | null
          erro?: string | null
          estado?: Database["public"]["Enums"]["audio_estado"]
          id?: string
          lufs?: number | null
          mapa?: Json | null
          mime?: string
          publicada_em?: string | null
          slug?: string
          updated_at?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "audio_tracks_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "documents_catalog"
            referencedColumns: ["slug"]
          },
        ]
      }
      characters: {
        Row: {
          ability: string | null
          accent_color: string | null
          created_at: string
          description: string | null
          gradient: string | null
          id: string
          image_url: string | null
          location: string | null
          mark: string | null
          morphology: string | null
          name: string
          order_index: number
          origin: string | null
          quote: string | null
          role: string | null
          slug: string
          species: string | null
          status: string | null
          updated_at: string
        }
        Insert: {
          ability?: string | null
          accent_color?: string | null
          created_at?: string
          description?: string | null
          gradient?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          mark?: string | null
          morphology?: string | null
          name: string
          order_index?: number
          origin?: string | null
          quote?: string | null
          role?: string | null
          slug: string
          species?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          ability?: string | null
          accent_color?: string | null
          created_at?: string
          description?: string | null
          gradient?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          mark?: string | null
          morphology?: string | null
          name?: string
          order_index?: number
          origin?: string | null
          quote?: string | null
          role?: string | null
          slug?: string
          species?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      documents_catalog: {
        Row: {
          caminho: string
          cor_a: string
          cor_b: string
          created_at: string
          estado: Database["public"]["Enums"]["doc_estado"]
          etapa: Database["public"]["Enums"]["doc_etapa"] | null
          href: string
          ordem: number
          palavras: number
          personagem: string | null
          publicado_em: string | null
          publish_at: string | null
          secao: Database["public"]["Enums"]["doc_secao"]
          slug: string
          tipo: Database["public"]["Enums"]["doc_tipo"]
          titulo: string
          updated_at: string
        }
        Insert: {
          caminho: string
          cor_a: string
          cor_b: string
          created_at?: string
          estado?: Database["public"]["Enums"]["doc_estado"]
          etapa?: Database["public"]["Enums"]["doc_etapa"] | null
          href: string
          ordem: number
          palavras?: number
          personagem?: string | null
          publicado_em?: string | null
          publish_at?: string | null
          secao: Database["public"]["Enums"]["doc_secao"]
          slug: string
          tipo: Database["public"]["Enums"]["doc_tipo"]
          titulo: string
          updated_at?: string
        }
        Update: {
          caminho?: string
          cor_a?: string
          cor_b?: string
          created_at?: string
          estado?: Database["public"]["Enums"]["doc_estado"]
          etapa?: Database["public"]["Enums"]["doc_etapa"] | null
          href?: string
          ordem?: number
          palavras?: number
          personagem?: string | null
          publicado_em?: string | null
          publish_at?: string | null
          secao?: Database["public"]["Enums"]["doc_secao"]
          slug?: string
          tipo?: Database["public"]["Enums"]["doc_tipo"]
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          em: string
          event_id: string
          leitora: string
          marco: number | null
          nome: Database["public"]["Enums"]["evento_nome"]
          paragrafo: number | null
          path: string | null
          props: Json
          recebido_em: string
          segundos: number | null
          session_id: string
          slug: string | null
          user_id: string | null
        }
        Insert: {
          em: string
          event_id: string
          leitora: string
          marco?: number | null
          nome: Database["public"]["Enums"]["evento_nome"]
          paragrafo?: number | null
          path?: string | null
          props?: Json
          recebido_em?: string
          segundos?: number | null
          session_id: string
          slug?: string | null
          user_id?: string | null
        }
        Update: {
          em?: string
          event_id?: string
          leitora?: string
          marco?: number | null
          nome?: Database["public"]["Enums"]["evento_nome"]
          paragrafo?: number | null
          path?: string | null
          props?: Json
          recebido_em?: string
          segundos?: number | null
          session_id?: string
          slug?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "documents_catalog"
            referencedColumns: ["slug"]
          },
        ]
      }
      image_positions: {
        Row: {
          key: string
          scale: number
          updated_at: string
          x: number
          y: number
        }
        Insert: {
          key: string
          scale?: number
          updated_at?: string
          x?: number
          y?: number
        }
        Update: {
          key?: string
          scale?: number
          updated_at?: string
          x?: number
          y?: number
        }
        Relationships: []
      }
      koru_chat_conversations: {
        Row: {
          created_at: string
          hidden_at: string | null
          hidden_reason: string | null
          id: string
          is_hidden: boolean
          message_count: number | null
          messages: Json
          session_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          hidden_at?: string | null
          hidden_reason?: string | null
          id?: string
          is_hidden?: boolean
          message_count?: never
          messages?: Json
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hidden_at?: string | null
          hidden_reason?: string | null
          id?: string
          is_hidden?: boolean
          message_count?: never
          messages?: Json
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          analytics_opt_out: boolean
          created_at: string
          id: string
          nome: string | null
          prefs: Json
          role: Database["public"]["Enums"]["papel"]
          updated_at: string
        }
        Insert: {
          analytics_opt_out?: boolean
          created_at?: string
          id: string
          nome?: string | null
          prefs?: Json
          role?: Database["public"]["Enums"]["papel"]
          updated_at?: string
        }
        Update: {
          analytics_opt_out?: boolean
          created_at?: string
          id?: string
          nome?: string | null
          prefs?: Json
          role?: Database["public"]["Enums"]["papel"]
          updated_at?: string
        }
        Relationships: []
      }
      reading_progress: {
        Row: {
          atualizado_em: string
          audio_t: number | null
          created_at: string
          paragrafo: string
          pct: number
          slug: string
          user_id: string
        }
        Insert: {
          atualizado_em: string
          audio_t?: number | null
          created_at?: string
          paragrafo: string
          pct?: number
          slug: string
          user_id: string
        }
        Update: {
          atualizado_em?: string
          audio_t?: number | null
          created_at?: string
          paragrafo?: string
          pct?: number
          slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reading_progress_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "documents_catalog"
            referencedColumns: ["slug"]
          },
        ]
      }
      sessions: {
        Row: {
          aparelho: string | null
          entrada: string | null
          id: string
          iniciada_em: string
          navegador: string | null
          pais: string | null
          referrer_host: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          visitante: string | null
          vista_em: string
        }
        Insert: {
          aparelho?: string | null
          entrada?: string | null
          id: string
          iniciada_em?: string
          navegador?: string | null
          pais?: string | null
          referrer_host?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitante?: string | null
          vista_em?: string
        }
        Update: {
          aparelho?: string | null
          entrada?: string | null
          id?: string
          iniciada_em?: string
          navegador?: string | null
          pais?: string | null
          referrer_host?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitante?: string | null
          vista_em?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          order_index: number
          priority: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consumir_limite: {
        Args: { p_chave: string; p_janela_segundos: number; p_max: number }
        Returns: boolean
      }
      ingest_events: {
        Args: { p_eventos: Json; p_sessao: Json }
        Returns: number
      }
      painel_abandono: {
        Args: { p_periodo: string; p_slug: string }
        Returns: Json
      }
      painel_leitoras: {
        Args: { p_periodo: string }
        Returns: Json
      }
      publicar_audio: {
        Args: { p_id: string }
        Returns: undefined
      }
      registrar_falha: {
        Args: { p_detalhe: string; p_tipo: string }
        Returns: undefined
      }
      registrar_keepalive: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      salt_do_dia: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      salvar_progresso: {
        Args: {
          p_atualizado_em: string
          p_audio_t?: number
          p_paragrafo: string
          p_pct: number
          p_slug: string
        }
        Returns: undefined
      }
      saude_banco: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
    }
    Enums: {
      audio_estado: "enviando" | "preparando" | "pronto" | "publicada" | "falhou" | "arquivada"
      doc_estado: "rascunho" | "agendado" | "no_ar" | "arquivado"
      doc_etapa: "rascunho" | "aprimorar" | "revisar" | "completo" | "arquivar"
      doc_secao: "livro" | "contos" | "biblia"
      doc_tipo: "capitulo" | "epilogo" | "conto" | "biblia"
      evento_nome:
        | "page_viewed"
        | "reading_started"
        | "reading_progressed"
        | "reading_completed"
        | "audio_played"
        | "audio_progressed"
        | "audio_completed"
        | "heartbeat"
        | "next_clicked"
        | "web_vital"
      papel: "leitora" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database["public"]

export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Update"]
export type Enums<T extends keyof DefaultSchema["Enums"]> = DefaultSchema["Enums"][T]
