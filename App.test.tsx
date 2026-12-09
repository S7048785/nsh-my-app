import { expect, open, test } from "nsh/test";

test("switches between the four tabs", async () => {
  const app = await open("./App.tsx", { platform: "android" });

  // 默认停在 feed
  expect(app.shows("id:page-feed")).toBe(true);
  expect(app.shows("id:page-dashboard")).toBe(false);
  expect(app.shows("id:page-tasks")).toBe(false);
  expect(app.shows("id:page-my")).toBe(false);

  await app.press("id:tab-dashboard");
  expect(app.shows("id:page-dashboard")).toBe(true);
  expect(app.shows("id:page-feed")).toBe(false);

  await app.press("id:tab-tasks");
  expect(app.shows("id:page-tasks")).toBe(true);
  expect(app.shows("id:page-dashboard")).toBe(false);

  await app.press("id:tab-my");
  expect(app.shows("id:page-my")).toBe(true);
  expect(app.shows("id:page-tasks")).toBe(false);

  // 回到第一个 tab
  await app.press("id:tab-feed");
  expect(app.shows("id:page-feed")).toBe(true);
  expect(app.shows("id:page-my")).toBe(false);
});
