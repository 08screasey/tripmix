import { router } from "expo-router"
import { Platform } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { DrugList } from "@/components/drug-list"
import { useMix } from "@/state/mix"

export default function Pick() {
  const { ids, add } = useMix()
  const { bottom } = useSafeAreaInsets()
  return (
    <DrugList
      bottomInset={Platform.OS === "ios" ? bottom : 0}
      picking={{
        chosen: ids,
        onPick: s => {
          add(s.id)
          router.back()
        },
      }}
    />
  )
}
