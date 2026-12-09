import { Text, View } from "nsh";

/** 页面标题区：标题加一句说明，四个页面共用。 */
export function PageHeader(props: { title: string; hint: string }) {
  return (
    <View class="gap-1">
      <Text class="text-[28px] font-semibold tracking-tight text-foreground">{props.title}</Text>
      <Text class="text-sm text-muted-foreground">{props.hint}</Text>
    </View>
  );
}
