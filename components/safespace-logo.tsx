import { Leaf } from "lucide-react"

export function SafeSpaceLogo({ variant = "default" }: { variant?: "default" | "light" }) {
  const light = variant === "light"

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center justify-center rounded-lg p-1.5 ${light ? "bg-primary-foreground/20" : "bg-primary"}`}>
        <Leaf className={`size-5 ${light ? "text-primary-foreground" : "text-primary-foreground"}`} />
      </div>
      <span className={`text-lg font-semibold tracking-tight font-serif ${light ? "text-primary-foreground" : "text-foreground"}`}>
        SafeSpace
      </span>
    </div>
  )
}
