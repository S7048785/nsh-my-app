import { View } from "nsh";
import { PageHeader } from "../components/PageHeader";
import { BottomTabBar2 } from "../components/BottomTabBar";

export function FeedPage() {
  return (
    <View class="flex-1">
      <PageHeader
        title="Feed"
        hint="你的动态会出现在这里。"
      />
      <BottomTabBar2></BottomTabBar2>
    </View>
  );
}
