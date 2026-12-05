"use client"

import * as React from "react"
import {
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpDownIcon,
  CaretUpIcon,
  MagnifyingGlassIcon,
  SlidersHorizontalIcon,
} from "@phosphor-icons/react"
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludesSome,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type Column,
  type ColumnDef,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

/*
 * Tabela de dados sobre o Table e o TanStack Table v9: ordenação (Shift
 * soma critérios), busca global, filtro por coluna, paginação, seleção com
 * ações em massa, colunas visíveis, densidade, vazio, carregando, linhas
 * clicáveis, cabeçalho fixo e formatação de número, moeda e data no locale
 * de useLabels().
 * Visual sem fios: o painel é `surface` com cantos generosos e cada linha é
 * uma faixa de `background` com cantos de controle (border-separate deixa o
 * canto da célula arredondar); hover e seleção trocam só o fundo.
 * No celular a tabela rola na horizontal dentro do painel (nunca a página);
 * com mobileLayout="cards" as linhas viram cartões empilhados abaixo de md.
 * Medidas em tokens/components/data-display.css (--data-table-*).
 */

type DataTableFormat = "text" | "number" | "currency" | "percent" | "date" | "datetime"

/** Metadados de coluna lidos pela DataTable. */
interface DataTableColumnMeta {
  /** Nome da coluna em menus e cartões quando o header não é texto. */
  label?: string
  /** Formata o valor da célula sem `cell` próprio (locale de useLabels). */
  format?: DataTableFormat
  /** Moeda ISO para format="currency". Padrão: BRL. */
  currency?: string
  /** Casas decimais de number/percent/currency. */
  fractionDigits?: number
  /** Alinhamento; números, moeda e porcentagem vão à direita por padrão. */
  align?: "start" | "end" | "center"
  /** Filtro próprio na barra: texto livre ou lista com os valores da coluna. */
  filter?: "text" | "select"
  /** Opções fixas do filtro "select" (padrão: valores distintos dos dados). */
  filterOptions?: readonly { value: string; label: string }[]
  /** Classe extra das células da coluna (largura mínima, peso). */
  className?: string
}

/* Recursos e funções registrados uma vez, fora do componente. */
const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, basic: sortFn_basic, datetime: sortFn_datetime },
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
    arrIncludesSome: filterFn_arrIncludesSome,
  },
  columnMeta: {} as DataTableColumnMeta,
})

type DataTableFeatures = typeof dataTableFeatures
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

/** Ajudante tipado para montar colunas: `dataTableColumns<Order>().accessor(...)`. */
function dataTableColumns<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

type DataTableDensity = "comfortable" | "compact"

interface DataTableProps<TData extends RowData> extends Omit<React.ComponentProps<"div">, "children"> {
  data: readonly TData[]
  columns: DataTableColumn<TData>[]
  /** Nome da tabela: legenda e nome acessível da região rolável. */
  caption: string
  /** Esconde a legenda visualmente (continua para leitor de tela). */
  captionHidden?: boolean
  /** Id estável da linha (padrão: índice). Necessário para manter seleção ao filtrar. */
  getRowId?: (row: TData, index: number) => string
  /** Mostra a busca global. Padrão: true. */
  searchable?: boolean
  /** Linhas por página; 0 desliga a paginação. Padrão: 10. */
  pageSize?: number
  pageSizeOptions?: readonly number[]
  initialSorting?: SortingState
  /** Liga a coluna de seleção. */
  selectable?: boolean
  /** Ações sobre as linhas marcadas (barra aparece com 1+ seleção). */
  bulkActions?: (rows: TData[], clearSelection: () => void) => React.ReactNode
  onSelectionChange?: (rows: TData[]) => void
  /** Torna a linha clicável (clique, Enter ou Espaço). */
  onRowClick?: (row: TData) => void
  /** Nome acessível da linha clicável (ex.: "Abrir pedido 1042"). */
  getRowLabel?: (row: TData) => string
  density?: DataTableDensity
  defaultDensity?: DataTableDensity
  onDensityChange?: (density: DataTableDensity) => void
  /** Mostra o menu de exibição (colunas e densidade). Padrão: true. */
  showViewOptions?: boolean
  loading?: boolean
  /** Altura máxima do corpo; com ela o cabeçalho fica fixo ao rolar. */
  maxHeight?: string
  /** "cards" empilha as linhas como cartões abaixo de md. Padrão: "scroll". */
  mobileLayout?: "scroll" | "cards"
  /** Conteúdo quando não há dados (sem filtro ativo). */
  emptyState?: React.ReactNode
  /** Ações extras na barra (ex.: botão Exportar). */
  toolbarActions?: React.ReactNode
  // Textos (padrão: useLabels()).
  searchLabel?: string
  viewLabel?: string
  columnsLabel?: string
  densityLabel?: string
  comfortableLabel?: string
  compactLabel?: string
  selectAllLabel?: string
  selectRowLabel?: string
  /** "{count}" vira o número de linhas marcadas. */
  selectedLabel?: string
  rowsPerPageLabel?: string
  /** "{from}", "{to}" e "{total}" viram números. */
  rangeLabel?: string
  allLabel?: string
  clearFiltersLabel?: string
  noResultsLabel?: string
}

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""))
}

/** Formata um valor conforme o formato da coluna e o locale. */
function formatValue(value: unknown, meta: DataTableColumnMeta | undefined, locale: string): React.ReactNode {
  if (value === null || value === undefined || value === "") return "—"
  const format = meta?.format ?? "text"
  const digits = meta?.fractionDigits
  switch (format) {
    case "number":
      return new Intl.NumberFormat(locale, { maximumFractionDigits: digits ?? 2, minimumFractionDigits: digits }).format(Number(value))
    case "currency":
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: meta?.currency ?? "BRL",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(Number(value))
    case "percent":
      return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: digits ?? 1, minimumFractionDigits: digits }).format(Number(value))
    case "date":
    case "datetime": {
      const date = value instanceof Date ? value : new Date(String(value))
      if (Number.isNaN(date.getTime())) return String(value)
      return new Intl.DateTimeFormat(locale, format === "date" ? { dateStyle: "medium" } : { dateStyle: "short", timeStyle: "short" }).format(date)
    }
    default:
      return String(value)
  }
}

function alignOf(meta: DataTableColumnMeta | undefined) {
  const align = meta?.align ?? (meta?.format && ["number", "currency", "percent"].includes(meta.format) ? "end" : "start")
  return align === "end" ? "text-right" : align === "center" ? "text-center" : "text-left"
}

function columnLabel<TData extends RowData>(column: Column<DataTableFeatures, TData, unknown>) {
  const header = column.columnDef.header
  return column.columnDef.meta?.label ?? (typeof header === "string" ? header : column.id)
}

const SELECT_ID = "__select"

function DataTable<TData extends RowData>({
  data,
  columns,
  caption,
  captionHidden = false,
  getRowId,
  searchable = true,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50],
  initialSorting = [],
  selectable = false,
  bulkActions,
  onSelectionChange,
  onRowClick,
  getRowLabel,
  density: densityProp,
  defaultDensity = "comfortable",
  onDensityChange,
  showViewOptions = true,
  loading = false,
  maxHeight,
  mobileLayout = "scroll",
  emptyState,
  toolbarActions,
  searchLabel,
  viewLabel: viewLabelProp,
  columnsLabel: columnsLabelProp,
  densityLabel: densityLabelProp,
  comfortableLabel: comfortableLabelProp,
  compactLabel: compactLabelProp,
  selectAllLabel: selectAllLabelProp,
  selectRowLabel: selectRowLabelProp,
  selectedLabel: selectedLabelProp,
  rowsPerPageLabel: rowsPerPageLabelProp,
  rangeLabel: rangeLabelProp,
  allLabel: allLabelProp,
  clearFiltersLabel: clearFiltersLabelProp,
  noResultsLabel,
  className,
  style,
  ...props
}: DataTableProps<TData>) {
  const labels = useLabels()
  const locale = labels.locale
  const viewLabel = viewLabelProp ?? labels.tableView
  const columnsLabel = columnsLabelProp ?? labels.tableColumns
  const densityLabel = densityLabelProp ?? labels.tableDensity
  const comfortableLabel = comfortableLabelProp ?? labels.tableComfortable
  const compactLabel = compactLabelProp ?? labels.tableCompact
  const selectAllLabel = selectAllLabelProp ?? labels.tableSelectAll
  const selectRowLabel = selectRowLabelProp ?? labels.tableSelectRow
  const selectedLabel = selectedLabelProp ?? labels.tableSelected
  const rowsPerPageLabel = rowsPerPageLabelProp ?? labels.tableRowsPerPage
  const rangeLabel = rangeLabelProp ?? labels.tableRange
  const allLabel = allLabelProp ?? labels.tableAll
  const clearFiltersLabel = clearFiltersLabelProp ?? labels.tableClearFilters
  const searchId = React.useId()

  const [densityState, setDensityState] = React.useState<DataTableDensity>(defaultDensity)
  const density = densityProp ?? densityState
  const setDensity = (next: DataTableDensity) => {
    if (densityProp === undefined) setDensityState(next)
    onDensityChange?.(next)
  }

  /* Colunas com meta.format e sem cell próprio ganham a célula formatada;
     a de seleção entra na frente quando `selectable`. */
  const allColumns = React.useMemo<DataTableColumn<TData>[]>(() => {
    const formatted = columns.map((column) =>
      column.meta?.format && !column.cell
        ? ({ ...column, cell: (context: { getValue: () => unknown }) => formatValue(context.getValue(), column.meta, locale) } as DataTableColumn<TData>)
        : column
    )
    if (!selectable) return formatted
    const select: DataTableColumn<TData> = {
      id: SELECT_ID,
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
      header: ({ table }) => (
        <Checkbox
          aria-label={selectAllLabel}
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onChange={(event) => table.toggleAllPageRowsSelected(event.currentTarget.checked)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={getRowLabel ? `${selectRowLabel}: ${getRowLabel(row.original)}` : selectRowLabel}
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onChange={(event) => row.toggleSelected(event.currentTarget.checked)}
          onClick={(event) => event.stopPropagation()}
        />
      ),
      meta: { className: "w-(--data-table-select-width)" },
    }
    return [select, ...formatted]
  }, [columns, locale, selectable, selectAllLabel, selectRowLabel, getRowLabel])

  const paginated = pageSize > 0

  const table = useTable({
    features: dataTableFeatures,
    data: data as TData[],
    columns: allColumns,
    getRowId,
    enableRowSelection: selectable,
    // Primeiro clique sempre crescente (a TanStack começa decrescente em número).
    sortDescFirst: false,
    globalFilterFn: "includesString",
    initialState: {
      sorting: initialSorting,
      pagination: { pageIndex: 0, pageSize: paginated ? pageSize : Number.MAX_SAFE_INTEGER },
    },
  })

  const rowSelection = table.state.rowSelection as RowSelectionState
  const selectedRows = React.useMemo(
    () => table.getSelectedRowModel().rows.map((row) => row.original),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowSelection, data]
  )
  // Avisa a seleção sem refazer o efeito quando o callback muda de identidade.
  const emitSelection = React.useEffectEvent((rows: TData[]) => onSelectionChange?.(rows))
  React.useEffect(() => {
    emitSelection(selectedRows)
  }, [selectedRows])

  const clearSelection = () => table.resetRowSelection(true)
  const globalFilter = (table.state.globalFilter as string | undefined) ?? ""
  const columnFilters = table.state.columnFilters
  const filtered = globalFilter !== "" || columnFilters.length > 0
  const filterColumns = table.getAllLeafColumns().filter((column) => column.columnDef.meta?.filter && column.getIsVisible())
  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide())

  const rows = table.getRowModel().rows
  const total = table.getFilteredRowModel().rows.length
  const { pageIndex, pageSize: currentPageSize } = table.state.pagination
  const from = total === 0 ? 0 : pageIndex * currentPageSize + 1
  const to = Math.min(total, (pageIndex + 1) * currentPageSize)
  const visibleColumnCount = table.getVisibleLeafColumns().length
  const skeletonRows = Math.min(paginated ? currentPageSize : 5, 5)

  const selectOptions = (column: Column<DataTableFeatures, TData, unknown>) => {
    const meta = column.columnDef.meta
    if (meta?.filterOptions) return meta.filterOptions
    const values = new Set<string>()
    table.getCoreRowModel().rows.forEach((row) => {
      const value = row.getValue(column.id)
      if (value !== null && value !== undefined && value !== "") values.add(String(value))
    })
    return [...values].sort((a, b) => a.localeCompare(b, locale)).map((value) => ({ value, label: value }))
  }

  const rowInteraction = (row: Row<DataTableFeatures, TData>) =>
    onRowClick
      ? {
          tabIndex: 0,
          "aria-label": getRowLabel?.(row.original),
          onClick: () => onRowClick(row.original),
          onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
            if (event.target !== event.currentTarget) return
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              onRowClick(row.original)
            }
          },
        }
      : {}

  const renderCell = (cell: ReturnType<Row<DataTableFeatures, TData>["getVisibleCells"]>[number]) => {
    if (cell.column.columnDef.cell) return <table.FlexRender cell={cell} />
    return formatValue(cell.getValue(), cell.column.columnDef.meta, locale)
  }

  const emptyContent = filtered ? (
    <Empty className="p-6 md:p-8">
      <EmptyHeader>
        <EmptyTitle>{noResultsLabel ?? labels.noResults}</EmptyTitle>
        <EmptyDescription>
          <Button
            variant="link"
            onClick={() => {
              table.resetGlobalFilter(true)
              table.resetColumnFilters(true)
            }}
          >
            {clearFiltersLabel}
          </Button>
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ) : (
    (emptyState ?? (
      <Empty className="p-6 md:p-8">
        <EmptyHeader>
          <EmptyTitle>{labels.empty}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    ))
  )

  const selectedCount = Object.keys(rowSelection).length
  const showToolbar = searchable || filterColumns.length > 0 || showViewOptions || toolbarActions

  return (
    <div
      data-slot="data-table"
      data-density={density}
      data-mobile-layout={mobileLayout}
      className={cn(
        "flex min-w-0 flex-col gap-(--data-table-gap) rounded-(--data-table-radius) bg-surface p-(--data-table-padding)",
        // Linha sem fio: só a 1ª e a última célula arredondam a faixa.
        "[&_[data-slot=table-body]_td:first-child]:rounded-l-(--data-table-row-radius) [&_[data-slot=table-body]_td:last-child]:rounded-r-(--data-table-row-radius)",
        className
      )}
      style={{ ...(maxHeight ? ({ "--data-table-max-height": maxHeight } as React.CSSProperties) : null), ...style }}
      {...props}
    >
      {/* Título visível acima dos filtros; o nome acessível fica no caption. */}
      {!captionHidden && (
        <p data-slot="data-table-title" aria-hidden="true" className="px-2 text-ui font-medium text-foreground">
          {caption}
        </p>
      )}

      {showToolbar && (
        <div data-slot="data-table-toolbar" className="flex flex-wrap items-center gap-2">
          {searchable && (
            <div className="relative min-w-0 flex-1 basis-(--data-table-search-min)">
              <label htmlFor={searchId} className="sr-only">
                {searchLabel ?? labels.search}
              </label>
              <MagnifyingGlassIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
                type="search"
                value={globalFilter}
                placeholder={searchLabel ?? labels.search}
                onChange={(event) => table.setGlobalFilter(event.currentTarget.value)}
                className="h-(--field-height-sm) border-transparent bg-background pl-10"
              />
            </div>
          )}
          {filterColumns.map((column) => {
            const meta = column.columnDef.meta!
            const label = columnLabel(column)
            const value = (column.getFilterValue() as string | undefined) ?? ""
            return meta.filter === "select" ? (
              <div key={column.id} className="w-auto min-w-(--data-table-filter-min)">
                <NativeSelect
                  size="sm"
                  aria-label={label}
                  value={value}
                  onChange={(event) => column.setFilterValue(event.currentTarget.value || undefined)}
                  className="border-transparent bg-background"
                >
                  <NativeSelectOption value="">{`${label}: ${allLabel}`}</NativeSelectOption>
                  {selectOptions(column).map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            ) : (
              <div key={column.id} className="min-w-(--data-table-filter-min) flex-1 sm:flex-none">
                <Input
                  aria-label={label}
                  placeholder={label}
                  value={value}
                  onChange={(event) => column.setFilterValue(event.currentTarget.value || undefined)}
                  className="h-(--field-height-sm) border-transparent bg-background"
                />
              </div>
            )
          })}
          {(showViewOptions || toolbarActions) && (
            <div className="ml-auto flex items-center gap-2">
              {toolbarActions}
              {showViewOptions && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="bg-background">
                      <SlidersHorizontalIcon aria-hidden="true" />
                      {viewLabel}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {hideableColumns.length > 0 && (
                      <>
                        <DropdownMenuLabel>{columnsLabel}</DropdownMenuLabel>
                        {hideableColumns.map((column) => (
                          <DropdownMenuCheckboxItem
                            key={column.id}
                            checked={column.getIsVisible()}
                            onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                            onSelect={(event) => event.preventDefault()}
                          >
                            {columnLabel(column)}
                          </DropdownMenuCheckboxItem>
                        ))}
                        <DropdownMenuSeparator />
                      </>
                    )}
                    <DropdownMenuLabel>{densityLabel}</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={density} onValueChange={(value) => setDensity(value as DataTableDensity)}>
                      <DropdownMenuRadioItem value="comfortable">{comfortableLabel}</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="compact">{compactLabel}</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>
      )}

      {selectable && selectedCount > 0 && bulkActions && (
        <div
          data-slot="data-table-bulk-actions"
          className="flex flex-wrap items-center gap-2 rounded-(--data-table-row-radius) bg-surface-active px-3 py-1.5"
        >
          <span className="mr-auto text-ui font-medium" aria-live="polite">
            {fill(selectedLabel, { count: selectedCount })}
          </span>
          {bulkActions(selectedRows, clearSelection)}
          <Button variant="ghost" size="sm" onClick={clearSelection}>
            {labels.clearSelection}
          </Button>
        </div>
      )}

      <div
        className={cn(
          "min-w-0",
          maxHeight && "[&>[data-slot=table-container]]:max-h-(--data-table-max-height)",
          mobileLayout === "cards" && "hidden md:block"
        )}
      >
        <Table
          label={caption}
          size={density === "compact" ? "sm" : "md"}
          aria-busy={loading || undefined}
          aria-rowcount={loading ? undefined : total + 1}
          className="min-w-(--data-table-min-width) caption-top border-separate border-spacing-x-0 border-spacing-y-(--data-table-row-gap)"
        >
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-0">
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta
                  const sorted = header.column.getIsSorted()
                  const canSort = header.column.getCanSort()
                  const SortIcon = sorted === "asc" ? CaretUpIcon : sorted === "desc" ? CaretDownIcon : CaretUpDownIcon
                  return (
                    <TableHead
                      key={header.id}
                      aria-sort={canSort ? (sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none") : undefined}
                      className={cn(
                        "whitespace-nowrap",
                        maxHeight && "sticky top-0 z-sticky bg-surface",
                        alignOf(meta),
                        header.column.id === SELECT_ID && "pb-0 align-middle",
                        meta?.className
                      )}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            "focus-ring -mx-1 inline-flex min-h-(--touch-target) items-end gap-1 rounded-control px-1 pb-0.5 align-bottom font-bold",
                            "text-muted-foreground hover:text-foreground",
                            sorted && "text-foreground",
                            alignOf(meta) === "text-right" && "flex-row-reverse"
                          )}
                        >
                          <span>
                            <table.FlexRender header={header} />
                          </span>
                          <SortIcon aria-hidden="true" weight="bold" className={cn("mb-0.5 size-3.5", !sorted && "opacity-60")} />
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: skeletonRows }, (_, i) => (
                <TableRow key={i} data-slot="data-table-row" aria-hidden="true">
                  {Array.from({ length: visibleColumnCount }, (_, j) => (
                    <TableCell key={j} className="bg-background">
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow className="border-0">
                <TableCell colSpan={visibleColumnCount} className="rounded-(--data-table-row-radius) bg-background p-0">
                  {emptyContent}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-slot="data-table-row"
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  data-clickable={onRowClick ? "" : undefined}
                  className={cn(
                    "group/row border-0",
                    "data-[state=selected]:[&>td]:bg-surface-active",
                    onRowClick && "focus-ring cursor-pointer hover:[&>td]:bg-surface-hover"
                  )}
                  {...rowInteraction(row)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "bg-background transition-colors duration-fast ease-standard",
                        alignOf(cell.column.columnDef.meta),
                        cell.column.columnDef.meta?.format &&
                          ["number", "currency", "percent"].includes(cell.column.columnDef.meta.format) &&
                          "tabular-nums whitespace-nowrap",
                        cell.column.id === SELECT_ID && "py-0",
                        cell.column.columnDef.meta?.className
                      )}
                    >
                      {renderCell(cell)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {loading && (
          <span role="status" className="sr-only">
            {labels.loading}
          </span>
        )}
      </div>

      {mobileLayout === "cards" && (
        <div data-slot="data-table-cards" className="flex flex-col gap-(--data-table-row-gap) md:hidden">
          <p className="sr-only">{caption}</p>
          {loading ? (
            <div role="status" aria-label={labels.loading} className="flex flex-col gap-(--data-table-row-gap)">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-(--data-table-card-skeleton-height) rounded-(--data-table-row-radius) bg-background" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-(--data-table-row-radius) bg-background">{emptyContent}</div>
          ) : (
            <ul className="flex flex-col gap-(--data-table-row-gap)">
              {rows.map((row) => {
                const cells = row.getVisibleCells().filter((cell) => cell.column.id !== SELECT_ID)
                return (
                  <li
                    key={row.id}
                    data-slot="data-table-card"
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    className={cn(
                      "flex gap-3 rounded-(--data-table-row-radius) bg-background p-4 transition-colors duration-fast ease-standard",
                      "data-[state=selected]:bg-surface-active",
                      onRowClick && "focus-ring cursor-pointer hover:bg-surface-hover"
                    )}
                    {...rowInteraction(row)}
                  >
                    {selectable && (
                      <Checkbox
                        aria-label={getRowLabel ? `${selectRowLabel}: ${getRowLabel(row.original)}` : selectRowLabel}
                        checked={row.getIsSelected()}
                        onChange={(event) => row.toggleSelected(event.currentTarget.checked)}
                        onClick={(event) => event.stopPropagation()}
                        className="mt-0.5"
                      />
                    )}
                    <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-ui">
                      {cells.map((cell) => (
                        <React.Fragment key={cell.id}>
                          <dt className="text-muted-foreground">{columnLabel(cell.column)}</dt>
                          <dd className="min-w-0 text-right tabular-nums">{renderCell(cell)}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {paginated && !loading && total > 0 && (
        <div data-slot="data-table-pagination" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2">
          <div className="flex items-center gap-2 text-ui text-muted-foreground">
            <span aria-hidden="true">{rowsPerPageLabel}</span>
            <div className="w-(--data-table-page-size-width)">
              <NativeSelect
                size="sm"
                aria-label={rowsPerPageLabel}
                value={currentPageSize}
                onChange={(event) => table.setPageSize(Number(event.currentTarget.value))}
                className="border-transparent bg-background"
              >
                {[...new Set([...pageSizeOptions, currentPageSize])].sort((a, b) => a - b).map((option) => (
                  <NativeSelectOption key={option} value={option}>
                    {option}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 text-ui tabular-nums text-muted-foreground" aria-live="polite">
              {fill(rangeLabel, {
                from: new Intl.NumberFormat(locale).format(from),
                to: new Intl.NumberFormat(locale).format(to),
                total: new Intl.NumberFormat(locale).format(total),
              })}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={labels.previousPage}
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              className="bg-background"
            >
              <CaretLeftIcon aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={labels.nextPage}
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              className="bg-background"
            >
              <CaretRightIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export { DataTable, dataTableColumns, dataTableFeatures, formatValue as formatDataTableValue }
export type { DataTableColumn, DataTableColumnMeta, DataTableDensity, DataTableFormat, DataTableProps }
