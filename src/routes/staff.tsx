import { createFileRoute } from "@tanstack/react-router";
import StaffPage from "@/components/pages/StaffPage";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "员工管理后台 | 金刚宠" },
      { name: "description", content: "金刚宠员工预约管理与实时洗护进度控制台。" },
      { property: "og:title", content: "员工管理后台 | 金刚宠" },
      { property: "og:description", content: "金刚宠员工预约管理与实时洗护进度控制台。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StaffPage,
});