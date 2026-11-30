import { createFileRoute, useNavigate } from "@tanstack/react-router";
import CustomerPage from "@/features/home";
import type { ServiceMenuId } from "@/components/PriceMenu";

function HomeRoute() {
  const navigate = useNavigate();

  const openPriceMenu = (menu: ServiceMenuId, service?: "standard" | "premium") => {
    void navigate({ to: "/booking", search: service ? { menu, service } : { menu } });
  };

  return <CustomerPage onOpenPriceMenu={openPriceMenu} />;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "金刚宠 | 宠物洗护预约与寄养" },
      { name: "description", content: "金刚宠专业宠物洗护、美容与寄养，在线预约并实时查看房态。" },
      { property: "og:title", content: "金刚宠 | 宠物洗护预约与寄养" },
      { property: "og:description", content: "金刚宠专业宠物洗护、美容与寄养，在线预约并实时查看房态。" },
    ],
  }),
  component: HomeRoute,
});
