import { createContext, use, useState, type ReactNode } from "react"

export const MAX_MIX = 6

type MixState = {
  ids: string[]
  add: (id: string) => void
  remove: (id: string) => void
  clear: () => void
}

const MixContext = createContext<MixState | null>(null)

/** What is being checked right now. Deliberately never saved to the phone. */
export function MixProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([])
  return (
    <MixContext
      value={{
        ids,
        add: id => setIds(now => (now.includes(id) || now.length >= MAX_MIX ? now : [...now, id])),
        remove: id => setIds(now => now.filter(other => other !== id)),
        clear: () => setIds([]),
      }}
    >
      {children}
    </MixContext>
  )
}

export function useMix() {
  const state = use(MixContext)
  if (!state) throw new Error("useMix needs MixProvider")
  return state
}
