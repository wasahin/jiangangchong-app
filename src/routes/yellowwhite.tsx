import { createFileRoute } from "@tanstack/react-router";
import YellowWhitePage from "@/components/pages/YellowWhitePage";

export const Route = createFileRoute("/yellowwhite")({
  head: () => ({
    meta: [
      { title: "主题样式预览 | 金刚宠" },
      { name: "description", content: "金刚宠暖白拟态设计组件与样式预览页。" },
      { property: "og:title", content: "主题样式预览 | 金刚宠" },
      { property: "og:description", content: "金刚宠暖白拟态设计组件与样式预览页。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: YellowWhitePage,
});