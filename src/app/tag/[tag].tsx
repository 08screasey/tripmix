import { useLocalSearchParams } from "expo-router"
import { Platform } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { DrugList } from "@/components/drug-list"

/** Opened from a tag on a fact sheet, on top of it, so that back returns to the fact sheet. */
export default function Tag() {
  const { tag } = useLocalSearchParams<{ tag: string }>()
  const { bottom } = useSafeAreaInsets()
  return <DrugList startTag={tag} bottomInset={Platform.OS === "ios" ? bottom : 0} />
}
