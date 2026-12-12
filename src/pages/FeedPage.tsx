import { Scroll, View } from "nsh";
import { PageHeader } from "../components/PageHeader";

export function FeedPage() {
  return (
    <Scroll
      class="flex-1"
      scrollbar={false}
    >
      <View class="gap-4">
        <PageHeader
          title="Feed"
          hint="你的动态会出现在这里。"
        />
        <View class="h-50 items-center justify-center bg-red-500"></View>
        <View class="h-50 items-center justify-center bg-blue-500"></View>
        <View class="h-50 items-center justify-center bg-green-500"></View>
        <View class="h-50 items-center justify-center bg-yellow-500"></View>
      </View>
    </Scroll>
  );
}
