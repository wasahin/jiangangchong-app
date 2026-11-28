import { createFileRoute } from "@tanstack/react-router";
import StatusPage from "@/components/pages/StatusPage";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "洗护进度查询 | 金刚宠" },
      { name: "description", content: "实时查看您的爱宠在金刚宠的洗护与美容服务进度。" },
      { property: "og:title", content: "洗护进度查询 | 金刚宠" },
      { property: "og:description", content: "实时查看您的爱宠在金刚宠的洗护与美容服务进度。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StatusPage,
});