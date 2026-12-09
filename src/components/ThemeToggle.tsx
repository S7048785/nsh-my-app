import { Text, View } from "nsh";

export type ThemeMode = "system" | "light" | "dark";

const MODES: { value: ThemeMode; label: string }[] = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

/** 外观切换：受控组件，只上报选择，不自己调 setColorScheme。 */
export function ThemeToggle(props: { value: ThemeMode; onChange: (mode: ThemeMode) => void }) {
  return (
    <View class="flex-row rounded-full bg-muted p-1">
      {MODES.map((mode) => (
        <View
          testID={`theme-${mode.value}`}
          role="button"
          accessibilityState={{ selected: props.value === mode.value }}
          onPress={() => props.onChange(mode.value)}
          class={
            props.value === mode.value
              ? "flex-1 items-center rounded-full bg-background px-3 py-1.5"
              : "flex-1 items-center rounded-full px-3 py-1.5"
          }
        >
          <Text
            class={
              props.value === mode.value
                ? "text-[13px] font-medium text-foreground"
                : "text-[13px] text-muted-foreground"
            }
          >
            {mode.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
