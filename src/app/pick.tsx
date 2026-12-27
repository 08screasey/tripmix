import { router } from "expo-router"
import { Platform } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { SubstanceList } from "@/components/substance-list"
import { useData } from "@/state/data"
import { useMix } from "@/state/mix"

export default function Pick() {
  const { substances } = useData()
  const { ids, add } = useMix()
  const { bottom } = useSafeAreaInsets()
  return (
    <SubstanceList
      autoFocus
      showMostUsed
      bottomInset={Platform.OS === "ios" ? bottom : 0}
      items={substances.filter(s => !ids.includes(s.id))}
      onPick={s => {
        add(s.id)
        router.back()
      }}
    />
  )
}
