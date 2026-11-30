import { createFileRoute } from "@tanstack/react-router";
import CustomerPage from "@/features/home";
import type { ServiceMenuId } from "@/components/PriceMenu";
import { ServiceType } from "@/types/booking";

type BookingSearch = {
  menu?: ServiceMenuId;
  service?: "standard" | "premium";
};

const MENU_IDS: ServiceMenuId[] = ["wash", "cat", "grooming", "boarding", "extras"];

function BookingRoute() {
  const search = Route.useSearch();
  const menu = search.menu ?? "wash";
  const initialMenu = Math.max(0, MENU_IDS.indexOf(menu));
  const initialServiceType = menu === "boarding"
    ? ServiceType.BOARDING
    : menu === "grooming"
      ? ServiceType.GROOMING
      : search.service === "standard"
        ? ServiceType.STANDARD_WASH
        : ServiceType.PREMIUM_WASH;

  return (
    <CustomerPage
      bookingPage
      initialMenu={initialMenu}
      initialServiceType={initialServiceType}
    />
  );
}

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): BookingSearch => {
    const validated: BookingSearch = {};
    if (typeof search["menu"] === "string" && MENU_IDS.includes(search["menu"] as ServiceMenuId)) {
      validated.menu = search["menu"] as ServiceMenuId;
    }
    if (search["service"] === "standard" || search["service"] === "premium") {
      validated.service = search["service"];
    }
    return validated;
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "金刚宠 | 服务价目与预约" },
      { name: "description", content: "查看金刚宠狗狗洗护、猫咪洗护、美容造型、寄养住宿及单选项目完整价目，并在线预约。" },
      { property: "og:title", content: "金刚宠 | 服务价目与预约" },
      { property: "og:description", content: "按服务分类查看完整价目，选择日期、时段并提交预约。" },
    ],
  }),
  component: BookingRoute,
});
