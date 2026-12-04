"use client"

import * as React from "react"
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"
import {
  DayPicker,
  getDefaultClassNames,
  type ChevronProps,
  type DayButton,
  type NavProps,
  type RootProps,
  type WeekNumberProps,
} from "react-day-picker"
import { ptBR } from "react-day-picker/locale"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Calendário sobre react-day-picker v10. Estrutura do
 * @overlens/legacy-components/core/calendar (Calendar, CalendarDayButton,
 * Nav em <div> e não <nav>, número da semana, dropdowns, seleção única e
 * intervalo, ptBR). Trocas para o Korú:
 * - dia escolhido: círculo de tinta com texto papel (bg-ink text-paper);
 *   hoje: fio interno de 1px (shadow-marcado); intervalo: faixa areia
 *   (mist-100) com as pontas em círculo de tinta;
 * - setas do mês: botão secundário em círculo (buttonVariants "icone"), 44px;
 * - célula de 44px (--cell-size), todo dia é um círculo clicável (A11Y-01);
 * - dia desabilitado: fio tracejado e texto ink-muted, sem opacity (IDV-03);
 * - sem anel de foco do shadcn: o foco é o contorno da camada base (A11Y-03);
 * - movimento: `.press` (150ms ease-out), nada de transition-all.
 * Sem dark mode.
 */

// Estático: fora do render para não recriar a cada Calendar.
const defaultClassNames = getDefaultClassNames()

function CalendarRoot({ className, rootRef, ...props }: RootProps) {
  return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />
}

function CalendarChevron({ className, orientation, size: _size, ...props }: ChevronProps) {
  void _size
  if (orientation === "left") return <CaretLeftIcon aria-hidden="true" className={cn("size-5", className)} {...props} />
  if (orientation === "right") return <CaretRightIcon aria-hidden="true" className={cn("size-5", className)} {...props} />
  return <CaretDownIcon aria-hidden="true" className={cn("size-4", className)} {...props} />
}

/* Nav em <div>: setas de mês são controles do widget, não navegação da
   página; <nav> repetido quebraria landmark-unique com vários calendários. */
function CalendarNav({ onPreviousClick, onNextClick, previousMonth, nextMonth, ...props }: NavProps) {
  const { className: navClassName, ...navRest } = props
  const botao = cn(buttonVariants({ variant: "secundaria", size: "icone" }), "select-none")
  return (
    <div className={navClassName} {...navRest}>
      <button
        type="button"
        data-slot="calendar-nav-previous"
        className={botao}
        disabled={!previousMonth}
        aria-label="Mês anterior"
        onClick={onPreviousClick}
      >
        <CaretLeftIcon aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        data-slot="calendar-nav-next"
        className={botao}
        disabled={!nextMonth}
        aria-label="Próximo mês"
        onClick={onNextClick}
      >
        <CaretRightIcon aria-hidden="true" className="size-5" />
      </button>
    </div>
  )
}

function CalendarWeekNumber({ children, ...props }: WeekNumberProps) {
  return (
    <td {...props}>
      <div className="flex size-(--cell-size) items-center justify-center text-center">{children}</div>
    </td>
  )
}

/** Seletor de datas: mês e ano, seleção única, múltipla ou em intervalo, em pt-BR. */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      locale={ptBR}
      labels={{ labelNav: () => "" }}
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-paper p-3 font-sans text-ink [--cell-size:--spacing(11)]",
        "[[data-slot=popover-content]_&]:bg-transparent [[data-slot=card-content]_&]:bg-transparent",
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString("pt-BR", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("relative flex flex-col gap-4 md:flex-row", defaultClassNames.months),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1", defaultClassNames.nav),
        button_previous: cn(buttonVariants({ variant: "secundaria", size: "icone" }), "select-none", defaultClassNames.button_previous),
        button_next: cn(buttonVariants({ variant: "secundaria", size: "icone" }), "select-none", defaultClassNames.button_next),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-ui font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn("absolute inset-0 bg-paper opacity-0", defaultClassNames.dropdown),
        caption_label: cn(
          "relative z-10 select-none font-display text-obra font-light",
          captionLayout !== "label" &&
            "centro-otico flex h-11 items-center gap-1 rounded-full border border-ink bg-mist-100 pl-3 pr-2 font-sans text-ui font-medium [&>svg]:size-4 [&>svg]:text-ink-muted",
          defaultClassNames.caption_label
        ),
        month_grid: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn("flex-1 select-none text-caption font-normal text-ink-muted", defaultClassNames.weekday),
        week: cn("mt-1 flex w-full", defaultClassNames.week),
        week_number_header: cn("w-(--cell-size) select-none", defaultClassNames.week_number_header),
        week_number: cn("select-none text-caption text-ink-muted", defaultClassNames.week_number),
        day: cn("group/day relative aspect-square h-full w-full select-none p-0 text-center", defaultClassNames.day),
        range_start: cn("rounded-l-full bg-mist-100", defaultClassNames.range_start),
        range_middle: cn("bg-mist-100", defaultClassNames.range_middle),
        range_end: cn("rounded-r-full bg-mist-100", defaultClassNames.range_end),
        // Hoje = fio interno de tinta (shadow-marcado), também quando escolhido.
        today: cn("[&>button]:shadow-marcado", defaultClassNames.today),
        outside: cn("text-ink-muted aria-selected:text-ink-muted", defaultClassNames.outside),
        disabled: cn("text-ink-muted", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: CalendarRoot,
        Chevron: CalendarChevron,
        Nav: CalendarNav,
        DayButton: CalendarDayButton,
        WeekNumber: CalendarWeekNumber,
        ...components,
      }}
      {...props}
    />
  )
}

/** Dia clicável: círculo de 44px com estados de escolha, intervalo, hoje e desabilitado. */
function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-day"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "press flex aspect-square size-auto w-full min-w-(--cell-size) select-none flex-col items-center justify-center gap-1 rounded-full border border-transparent font-sans text-ui leading-none text-ink",
        "hover:bg-mist-200",
        // escolhido: círculo de tinta
        "data-[selected-single=true]:bg-ink data-[selected-single=true]:text-paper",
        "data-[range-start=true]:bg-ink data-[range-start=true]:text-paper data-[range-end=true]:bg-ink data-[range-end=true]:text-paper",
        // meio do intervalo: sobre a faixa areia
        "data-[range-middle=true]:bg-transparent data-[range-middle=true]:hover:bg-mist-200",
        // desabilitado: fio tracejado, sem opacity (IDV-03)
        "disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink-muted disabled:text-ink-muted disabled:hover:bg-transparent",
        "group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10",
        "[&>span]:text-caption",
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
