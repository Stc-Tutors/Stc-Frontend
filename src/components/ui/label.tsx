"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"

import { cn } from "@/lib/utils"

const CONTROL_SELECTOR = "button,select,input,textarea,[role='combobox']"

function Label({
  className,
  htmlFor,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  const ref = React.useRef<HTMLLabelElement>(null)
  const fallbackId = React.useId()

  // Many forms put a <Label> straight above a custom control (Select, combobox) without wiring htmlFor/id, so the control has no
  // accessible name for screen readers. When nothing is wired, tie the label to the control that follows it - either the next
  // element itself, or the only visible control inside it (a control wrapped in a <div>, e.g. an input with a "show password"
  // button or a phone input with its country picker; there the first control is the one being labelled).
  React.useEffect(() => {
    const label = ref.current
    if (!label || htmlFor || label.control) return
    const next = label.nextElementSibling
    if (!next) return
    let control: Element | null = null
    if (next.matches(CONTROL_SELECTOR)) {
      control = next
    } else {
      const inside = Array.from(next.querySelectorAll(CONTROL_SELECTOR)).filter(
        (el) => !el.closest("[aria-hidden='true']") && (el as HTMLInputElement).type !== "hidden"
      )
      const fields = inside.filter((el) => !el.matches("button"))
      control = fields.length === 1 ? fields[0]! : inside.length === 1 ? inside[0]! : null
    }
    if (!control) return
    if (control.hasAttribute("aria-label") || control.hasAttribute("aria-labelledby")) return
    if (!control.id) control.id = `${fallbackId}-control`
    label.htmlFor = control.id
  })

  return (
    <LabelPrimitive.Root
      ref={ref}
      data-slot="label"
      htmlFor={htmlFor}
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
