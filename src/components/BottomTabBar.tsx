import { Image, signal, Text, token, View } from "nsh";

export type TabKey = "feed" | "dashboard" | "tasks" | "my";

/** 导航栏的四个 tab，顺序即显示顺序。 */
export const TABS: { key: TabKey; title: string }[] = [
  { key: "feed", title: "Feed" },
  { key: "dashboard", title: "Dashboard" },
  { key: "tasks", title: "Tasks" },
  { key: "my", title: "My" },
];

/**
 * Lucide 的 24x24 描边图标路径，内联成字符串：
 * 不引入图标依赖，颜色也能跟着主题走。
 */
const GLYPHS: Record<TabKey, string> = {
  feed: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
  dashboard:
    '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  tasks:
    '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  my: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
};

/** 主题 token 给的是 #rrggbbaa，SVG 的 stroke 只留 #rrggbb 更稳妥。 */
function hex6(color: string): string {
  return color.length === 9 ? color.slice(0, 7) : color;
}

/** 把图标包成 data URI，颜色直接写进 SVG，改色即换图。 */
function glyphSrc(key: TabKey, color: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"` +
    ` stroke="${hex6(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    `${GLYPHS[key]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function TabItem(props: {
  glyph: TabKey;
  title: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <View
      testID={`tab-${props.glyph}`}
      role="button"
      onPress={props.onSelect}
      class="flex-1 items-center gap-1 pt-2 pb-1.5"
    >
      <View
        class={
          props.active
            ? "rounded-full bg-primary/10 px-4 py-1"
            : "rounded-full px-4 py-1"
        }
      >
        <Image
          src={glyphSrc(
            props.glyph,
            props.active ? token("primary") : token("muted-foreground"),
          )}
          style={{ width: 22, height: 22 }}
        />
      </View>
      <Text
        class={
          props.active
            ? "text-[14px] font-medium text-primary"
            : "text-[14px] text-muted-foreground"
        }
      >
        {props.title}
      </Text>
    </View>
  );
}

/** 底部导航栏：选中项交给外部（受控），自己只负责画和上报点击。 */
export function BottomTabBar(props: {
  value: TabKey;
  onChange: (key: TabKey) => void;
}) {
  return (
    <View class="flex-row items-stretch border-t border-border bg-card pb-[calc(env(safe-area-inset-bottom)+8px)]">
      {TABS.map((tab) => (
        <TabItem
          glyph={tab.key}
          title={tab.title}
          active={props.value === tab.key}
          onSelect={() => props.onChange(tab.key)}
        />
      ))}
    </View>
  );
}

// 测试
export function BottomTabBar2() {
  const tabs = [1, 2, 3, 4];
  const activeTab = signal<number>(0);
  const activeClass = `bg-[#0bc8a1] text-white shadow-none!`;
  return (
    <View class="bg-[#333]/10 h-16 p-2 rounded-lg gap-2 flex-row items-center justify-center shadow-[inset_0_2px_6px_#00000040,inset_0_0_6px_#00000026,0_4px_6px_#ffffffcc]">
      {tabs.map((_v, i) => (
        <View
          role="button"
          onPress={() => activeTab.set(i)}
          class={`bg-background flex-1 h-full items-center flex justify-center rounded-md transition-all duration-150 ease-out shadow-[0_2px_1px_1px_#bbb] active:shadow-[0_1px_1px_0_#999] active:scale-[0.98] ${activeTab() === i ? activeClass : ""}`}
        >
          <Text class="text-lg">asd</Text>
        </View>
      ))}
    </View>
  );
}
