import { setColorScheme, signal, Text, View } from "nsh";
import { PageHeader } from "../components/PageHeader";
import { ThemeToggle } from "../components/ThemeToggle";
import type { ThemeMode } from "../components/ThemeToggle";

export function MyPage() {
  const mode = signal<ThemeMode>("system");

  const change = (next: ThemeMode) => {
    mode.set(next);
    setColorScheme(next);
  };

  return (
    <View class="gap-6">
      <PageHeader title="My" hint="你的个人资料会出现在这里。" />

      <View class="gap-2">
        <Text class="text-[13px] font-medium text-muted-foreground">外观</Text>
        <ThemeToggle value={mode()} onChange={change} />
      </View>
    </View>
  );
}
