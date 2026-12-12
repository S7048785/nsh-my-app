import type { JSX } from "nsh";
import { View } from "nsh";

/**
 * 页面容器：只负责可见性和页面内边距。
 * 切换 tab 时不卸载页面，只把非当前页设为 display:none，页面状态因此得以保留。
 */
export function Screen(props: {
  id: string;
  visible: boolean;
  children?: JSX.Element;
}) {
  return (
    <View
      testID={props.id}
      class={props.visible ? "flex-1 px-5" : "hidden"}
    >
      {props.children}
    </View>
  );
}
