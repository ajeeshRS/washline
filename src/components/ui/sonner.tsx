"use client"

import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { useTheme } from "@/components/theme"

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = useTheme()
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-good" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4 text-warning" />,
        error: <OctagonXIcon className="size-4 text-critical" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "color-mix(in srgb, var(--overlay) 88%, transparent)",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--edge)",
          "--border-radius": "30px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast !backdrop-blur-[10px] !font-semibold !tracking-[-0.02em]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
