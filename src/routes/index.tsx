import { createFileRoute } from "@tanstack/react-router";
import HomePage from "@/components/pages/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "金刚宠 | 宠物洗护预约与实时进度看板" },
      { name: "description", content: "金刚宠专业宠物洗护、美容与寄养服务，在线预约并实时追踪洗护进度。" },
      { property: "og:title", content: "金刚宠 | 宠物洗护预约与实时进度看板" },
      { property: "og:description", content: "金刚宠专业宠物洗护、美容与寄养服务，在线预约并实时追踪洗护进度。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});
