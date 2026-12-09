import { mount, signal, View } from "nsh";
import { BottomTabBar } from "./src/components/BottomTabBar";
import type { TabKey } from "./src/components/BottomTabBar";
import { Screen } from "./src/components/Screen";
import { DashboardPage } from "./src/pages/DashboardPage";
import { FeedPage } from "./src/pages/FeedPage";
import { MyPage } from "./src/pages/MyPage";
import { TasksPage } from "./src/pages/TasksPage";

function App() {
  const tab = signal<TabKey>("feed");

  return (
    <View
      testID="root"
      class="flex-1 bg-background pt-[env(safe-area-inset-top)]"
    >
      <View class="flex-1">
        <Screen
          id="page-feed"
          visible={tab() === "feed"}
        >
          <FeedPage />
        </Screen>
        <Screen
          id="page-dashboard"
          visible={tab() === "dashboard"}
        >
          <DashboardPage />
        </Screen>
        <Screen
          id="page-tasks"
          visible={tab() === "tasks"}
        >
          <TasksPage />
        </Screen>
        <Screen
          id="page-my"
          visible={tab() === "my"}
        >
          <MyPage />
        </Screen>
      </View>

      <BottomTabBar
        value={tab()}
        onChange={(key) => tab.set(key)}
      />
    </View>
  );
}

mount(App);
