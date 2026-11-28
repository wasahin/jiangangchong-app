# 任务：把金刚宠预约系统补齐成「可自建部署」的完整应用

> **📌 交接说明（2026-11-27 晚）**
> **§2 部署已经完成 —— 站点已经真系上线咗：https://jiangangchong-app-v2.pages.dev**
> 全部验收（253 条断言）喺线上跑过，全绿。详情睇 §2.3 同 §6。
> §3.1、§4.1、§4.2 亦都已经由店主那边搬过来咗，**唔好重做**。
>
> **📌 优先次序店主已经拍板（2026-11-28 更新）：**
> **① 顾客状态链接（员工手动分享）→ ② 价目表／版面抛光 → ③ 员工端房态板。**
> **唔好再问「下一步做边个」，直接睇 §7。**
>
> **📌 唔需要微信 API／公众号／AppSecret／备案 —— 详情睇 §7 开头嘅目标厘清。**
> **📌 小程序：暂不做（店主 2026-11-28 决定）—— 继续做网页版。睇 §7.5，唔好再提议开小程序。**
>
> **📌 2026-11-28：部署流水线已经搬咗入呢个 repo（`.github/workflows/sync.yml` +
> `deploy-v2.yml` + `wrangler.jsonc`）。呢个 repo 而家係唯一嘅代码源头；
> `wasahin/archive-to-app-OLD` 已经冻结（2026-11-28 改名），唔好再改佢。**

---

## 0. 背景（读之前先看）

你手上呢个 repo 係 `wasahin/jiangangchong-app-lovable-version`，係用 `/migrate-external-project` 由一个
**Next.js 15 静态导出 + Cloudflare Pages Functions** 嘅生产系统搬过来嘅
TanStack Start + Vite 版本。**功能大部分已经齐**（房态板、5 间房、寄养选房 + 退房日期、
价格表、单选项目分页、员工登录 + HMAC token、宣传海报 lightbox、员工端房号安排），
而且你嘅构建配置 `@lovable.dev/vite-tanstack-config` **默认就係 cloudflare target**。

**部署已经搞掂，飞书已经真接通。** 呢个 task 而家剩下嘅係：
**用呢个新版本去超越生产版** —— 生产版（`jiangangchong-app.pages.dev`）仲係 Next.js，
未动过。

---

## 1. 硬性约束（绝对不要违反）

1. **唔好再换技术栈。** 唔好再 migrate、唔好换返 Next、唔好换 Vite 版本、唔好加新框架。
2. **唔好改飞书表格结构。** 表嘅 field 名称、type、选项全部冻结。
3. **唔好改价目数据。** 5 间房、洗护／美容／单选项目嘅价格全部系用户上载嘅原图嚟嘅。
4. **唔好改 API 路径。** 维持 `/api/public/bookings`、`/api/public/rooms`、
   `/api/public/staff-session`。
5. **唔好将 `FEISHU_APP_SECRET` 或任何 secret 放进 `import.meta.env.VITE_*`。**
   `VITE_*` 会被 Vite build 时内联进浏览器 bundle = 泄密。
6. **唔好用 git 改写已发布嘅历史**（唔好 force push / rebase / amend）。
7. **唔好动 `src/server/legacy/` 入面嘅飞书写入逻辑**（除非本 task 明确要求）。
8. **开发全程用测试飞书表**（见 §3.3），唔好指向生产表。

---

## 2. ✅ 部署（已完成，2026-11-27）

### 2.1 成果
- **线上地址：https://jiangangchong-app-v2.pages.dev**（Pages 项目 `jiangangchong-app-v2`）
- `wrangler.jsonc`：`compatibility_flags: ["nodejs_compat"]`、`pages_build_output_dir: "./dist"`、
  `vars` 只放公开值（飞书**测试表**）
- `.github/workflows/deploy-v2.yml`：push → 合约检查 → build → 检查浏览器 bundle 无密钥 →
  建 Pages 项目 → `wrangler pages secret put` 三个 secret → `wrangler pages deploy` →
  **部署后自动线上核实**（真系落一单入飞书 + 验鉴权 + 清走测试记录）
- 构建用 `NITRO_PRESET=cloudflare_pages`（**唔使**加 `@cloudflare/vite-plugin`），
  产物係 `dist/_worker.js/`（**目录**，入面有 `index.js`）

### 2.2 ⚠️ 两个 repo、5 个 secret 嘅位置（呢个唔好搞错）
GitHub secret **唔可以跨 repo 抄**，所以：

| repo | 有咩 secret | 角色 |
|---|---|---|
| `jiangangchong-app-lovable-version` | 只有 `SYNC_PAT` | code 源头（Lovable 喺呢度改代码） |
| `jiangangchong-app` | `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`FEISHU_APP_SECRET`、`STAFF_PASSWORD`、`STAFF_TOKEN_SECRET` | **真正执行部署嘅 repo** |

`jiangangchong-app-lovable-version` 嘅 `sync.yml` 会把 `main` force-push 去 `jiangangchong-app` 嘅
`lovable-sync` 分支 → `deploy-v2.yml` 就会喺 **jiangangchong-app** 触发，
用嗰边嘅 5 个 secret 真正部署。

`deploy-v2.yml` 嘅 `preflight` job 会先睇下当前 repo 有冇 Cloudflare 凭证：
冇就**优雅跳过**（唔报红），所以喺 `jiangangchong-app-lovable-version` push main 唔会出错。

**⚠️ 生产项目 `jiangangchong-app` / `jiangangchong-app.pages.dev` 完全唔会被呢个 workflow 碰。**

### 2.3 已修正嘅两个坑
1. **`test -f dist/_worker.js` 永远失败** —— `dist/_worker.js` 係**目录**，唔系文件。
   改成 `test -d dist/_worker.js` + `test -f dist/_worker.js/index.js`。
2. **`vite preview` serve 唔到呢个 build**（nitro 产物唔係 `dist/server/server.js`）。
   本地跑应用用 **`npx vite dev`**；要模拟真实 Pages runtime 用
   **`npx wrangler@4 pages dev dist`**。

### 2.4 本地模拟真实部署（重要）
`.dev.vars`（repo 根目录，已 gitignore）係 wrangler 嘅 secret 来源，等同真部署嘅 binding：

```bash
# .dev.vars
FEISHU_APP_SECRET=...
STAFF_PASSWORD=...
STAFF_TOKEN_SECRET=...
```
```bash
npx wrangler@4 pages dev dist --port 8902 --compatibility-date=2026-11-01
```
⚠️ 本地模拟时**唔好**同时存在 `.env.local`（wrangler 会读佢，会令你误以为 binding 通咗）。
正式做法：`.env.local` 收埋，只留 `.dev.vars`。

> 呢条链路已经实测过：**binding → `process.env` → 飞书写入** 喺真实 Cloudflare Pages
> runtime 度通（booking POST → 201，员工登录 → 200，错密码 → 401）。

---

## 3. ✅ 飞书真接通

### 3.1 ✅ 已删除 `src/lib/feishu.ts`
佢读 `import.meta.env.VITE_FEISHU_APP_SECRET`（会内联落前端 bundle），而且佢嘅
`createBookingInFeishu` 会写字符串落 AutoNumber `booking_id`（飞书必拒）。
两个占位通知函数搬咗去 `src/lib/notifications.ts`。
`verify/contract-check.js` 会持续检查呢件事。

### 3.2 飞书表格结构（冻结，唔好改）
field：`pet_name` Text · `owner_name` Text · `phone` Phone ·
`booking_id` AutoNumber(1005，**唔可以写字符串**) · `site_booking_id` Text ·
`service_type` SingleSelect(标准洗|精致洗|美容|寄养|医疗问诊|其他服务) ·
`status` SingleSelect(待审核|已接受|服务中|已完成) · `current_step` Text · `progress` Number ·
`created_at`/`updated_at` DateTime · `weight_range` SingleSelect(5kg以下|5–10kg|10kg以上) ·
`booking_datetime` Text(`YYYY-MM-DD HH:MM`) · `vaccine_date` DateTime · `notes` Text ·
`outside_groomed` SingleSelect(Yes|No) · `emotion_stable` SingleSelect(Yes|No)

### 3.3 🟡 开发用测试飞书表
| | base id | table id |
|---|---|---|
| **开发／线上灰度** | `PhDPbd1xgaKHposYFmycmRoTnLc` | `tblRztsA3fCnTdWM` |
| 生产（暂时唔好碰） | `BvDWb88lHaPI55s6VBCccn4hnpd` | `tbldcraKiZB6kBTK` |

飞书 app「金刚宠服务看板」`cli_aacebd7850b8dcff` 对测试表有**可管理**权限。
**全部验收通过、店主确认之后，先切生产表。**

---

## 4. ✅ 已交付嘅两个业务功能（唔好重做）

### 4.1 ✅ 员工端房号安排（`src/features/staff.tsx`）
由生产 commit `70e06d5` 逐字移植：`RoomAssign` 组件（房号下拉 + 退房日期）、
寄养卡显示房间安排、唔再显示永远 0% 嘅进度条、「预计剩余」→「寄养时长／按门店安排」。

### 4.2 ✅ 房号写入收紧（`src/server/legacy/rooms.ts` + `src/features/home.tsx`）
由生产 commit `0b0822f` 逐字移植：房号随预约写入备注、`POST` 改员工专用、`room=''` 放空房间。

### 4.3 房态占用推算规则（唔好改）
- 房号写喺预约 `notes`：`【房号：小房2｜退房：2026-12-05】`
- `checkIn <= date < checkOut` 算占用；退房当日自动放空
- `status = 已完成` → 即时放空
- `GET /api/public/rooms?date=` **公开**，只返 `{name,type,capacity,price,occupied}`，
  **绝对唔可以返客人资料**

---

## 5. ✅ 验收套件喺 `verify/`（唔好另起炉灶）

```bash
cd verify && npm install     # puppeteer-core
npm run contract             # 静态，<5 秒，唔使网络
```

| 命令 | 断言数 | 几时跑 |
|---|---|---|
| `npm run contract` | 85 | **每次改完都跑** |
| `npm run mobile -- <url>` | 132 | 改版面／文案／样式之后 |
| `npm run e2e -- <url>` | 23 | 改房态／预约流程之后 |
| `npm run live -- <url>` | 13 | 部署咗新版本之后 |

细节睇 `verify/README.md`。跑 e2e / live 之前确认 `.env.local` 指向测试表（§3.3）。

---

## 6. ✅ 验收结果（线上跑，2026-11-27）

线上地址 `https://jiangangchong-app-v2.pages.dev`：

| # | 检查 | 结果 |
|---|---|---|
| 1 | 部署 | ✅ build → `dist/_worker.js/index.js` → `wrangler pages deploy` 成功 |
| 2 | 秘密变量 | ✅ `wrangler pages secret put` 三个 secret 成功；build step 检查浏览器 bundle 无密钥 |
| 3 | 飞书写入 | ✅ POST → **201**，记录真系入测试表 |
| 4 | AutoNumber | ✅ `booking_id` 由飞书自动生成数字（实测 24） |
| 5 | 空手机号 | ✅ 冇 phone 嘅预约 → **201**，唔会静默丢单 |
| 6 | 公开房态 | ✅ 5 间房 + `occupied`，冇任何客人资料 |
| 7 | 房间占用 | ✅ 落单后该房 `occupied: true`，其他房 false |
| 8 | 退房放空 | ✅ 退房当日 `occupied: false` |
| 9 | 完成放空 | ✅ 店员完成后即时放空 |
| 10 | 员工鉴权 | ✅ 正确密码 200 / 错密码 401 / 冇 token 401 |
| 11 | 跨浏览器 | ✅ 带 token 读员工清单 |
| 12 | 同日多单 | ✅ 同日两单都收（冇「每日一单」锁） |
| 13 | 房号收紧 | ✅ 顾客 POST 房态 → 401；员工带 token → 200 |
| 14 | 公开接口 | ✅ 冇 token 读员工清单 → 401 |
| 15 | 页面 | ✅ `/`、`/staff`、`/status`、`/yellowwhite` 全部 200；390px 冇横向溢出 |
| 16 | 回归 | ✅ 房态板 5 间房灯色、寄养选房 + 退房日期、价目表 4 分页 + 单选项目、海报 lightbox 全部照旧 |
| 17 | 合约 | ✅ `npm run contract` 85/85 |
| 18 | 密钥 | ✅ 浏览器 bundle 搵唔到 `FEISHU_APP_SECRET` |

**合计 253/253 全绿**（contract 85 + mobile 132 + e2e 23 + live 13）。
测试飞书表已清回 **0 条**。

---

## 7. 下一步（店主 2026-11-28 更新咗目标）

> **📌 目标重新厘清（店主原话，2026-11-28）**
>
> 唔系想要「系统自动覆客人」。系 **员工喺微信手动把「呢只宠物嘅状态页链接」发给客人**，
> 客人点开就睇到实时状态 / 仲有几耐搞掂；其他沟通员工自己用微信搞。
>
> → **唔需要微信 API、唔需要公众号、唔需要 AppSecret、唔需要域名备案。**
> → 顾客唔使授权 —— **条链接本身就系凭证**（`/status?booking=<id>`，每单一个稳定短 id）。

**优先次序（更新）**：

| 优先 | 功能 | 状态 | 点解 |
|---|---|---|---|
| ✅ | **顾客状态链接**（§7.1） | **已完成并上线**（员工复制按钮 + 客人版预计时间 + 门店卡） | 店主真正想要嘅嘢 |
| 1 | **价目表／版面抛光**（§7.2） | **仲未做**（价目数据未对原图） | 零风险、纯视觉 |
| ✅ | **员工端房态板可视化**（§7.3） | **已完成**（今日房态 + 今日入住／退房） | 5 间房、每星期 3–5 单 |
| — | 企业微信群机器人（§7.4） | **可选** | 店主未要求，唔好优先做 |

> **所以而家唯一未做嘅係 §7.2 抛光**（对原图核价目表 + 版面）。

### 7.1 顾客状态链接（第一优先）

**已经通咗（2026-11-28 线上实测，v2 站点）**：
落单 → 员工登录 → PUT 推进到第 5 步 → 顾客页 `/status?booking=<id>` 显示
「服务中 / 40% / 清理耳朵&掏耳朵」；电话已遮蔽 ✅；id 係 `site_booking_id`
（短、稳、每单唯一，例如 `BKMX0ADLC6TEFK`），适合直接贴喺微信。

**要补嘅三样**：

**A. 员工端「复制状态链接」按钮（最重要）**
- 而家 `src/features/staff.tsx` **完全没有** clipboard / 状态链接
  （grep 全 repo，唯一一处喺 `src/features/home.tsx` 顾客落单后见到自己个链接）。
- 员工而家要自己砌 `?booking=BKMX0ADLC6TEFK` → 唔现实。**呢个係最大嘅缺口。**
- 每张预约卡（待审核／已接受／服务中／已完成）都加一个按钮，复制：
  ```
  小花的洗护进度：https://<当前域名>/status?booking=<booking.id>
  ```
  → 连同话术一齐复制，员工直接贴进微信就得，唔使自己打。
- 「待审核」卡都要出现（客人落单即时就想发）。
- 用 `navigator.clipboard.writeText` + 2 秒「✓ 已复制」反馈
  （`src/features/status.tsx` 已有同款写法，可以照抄）。
- ⚠️ 唔好喺前端硬编码域名：用 `window.location.origin`。
- ⚠️ `PUT /api/public/bookings` 嘅 `id` 放喺 **body**（唔系 query string）。
- 验收：喺 `verify/contract-check.js` 加一条静态断言 —— `staff.tsx` 必须有状态链接复制按钮，
  而且唔可以硬编码域名（只能用 `window.location.origin`）。

**B. 客人版加「仲有几耐搞掂 / 预计完成时间」**
- 店主明确要：「或者仲有幾耐會搞掂」。
- 数据已经够：`src/lib/constants.ts` 每一步都有 `durationMinutes`
  （标准洗 10 步共 ~88 分钟；美容多 60 分钟剪毛；寄养 1440 分钟 = 一晚）。
- 建议：用 `booking.currentStep` + `steps` 推算剩余分钟 → 预计完成时刻，
  显示成「预计 15:30 完成（约仲有 35 分钟）」。
- ⚠️ 优先用飞书已存嘅 `booking.progress`（API 已经返回），唔好只靠 step index 重算。
- ⚠️ `booking.serviceStartedAt` 而家 API 冇返回 → 如果要準到分钟，
  喺 `mapFeishuToBooking` 补返（`created_at` / `updated_at` 已有，可以做起点）。
  **唔好改飞书表结构。**

**C. 客人版加门店信息 + 清走无用工序**
- 加门店地址／电话／微信：客人睇完想问嘢有地方搵。
- 页面底部嘅「复制状态链接」对客人**冇意义**（佢复制自己个链接）→ 换成门店联系方式。
- 标题由「宠物专属状态页」改成「小花的洗护进度」这类专属感（可选）。

**顺手续一个显示问题**：
- 寄养／医疗问诊／其他服务 → `GROOMING_STAGES` 冇对应步骤 → 进度永远 **0%**、步骤「等待开始」。
  → 客人页改为：先用 `booking.progress`，冇先退回 step index 计算。

### 7.2 抛光（第二）—— ⚠️ **其实仲未做**

- 价目表逐格对用户上载嘅原图（`05/06/07/08/09.png`）；美容造型最顶档 = **10 KG以上 ¥240/¥300**。
- 预约日期 input 喺 390px 只有 131px 阔、Chrome 日历图标盖住最后一个字 ——
  **Lovable 已经喺 `d936ded5` 修咗**（线上实测 276px、无溢出），唔好重做。
- 唔好重画 logo（用 `public/logo-jingangchong*.png`）。
- 视觉改动 = **Tier 0 验证**（build + typecheck + 390px 截图 + 2–3 条 smoke 断言），
  唔好跑全套 253 条。

**实况（2026-11-28 核对）**：
- `src/lib/constants.ts`（价目数据）同之前**逐字一样** → 价目表**未对过原图**。
- `home.tsx` 只改了 3 行 null-safety（`WEIGHT_RANGES[0]?.label` 之类），**冇版面改动**。
- `public/advert-1.jpg` + `public/advert-2.jpg`（约 1.1MB）**全 repo 冇引用** → 要么接上，
  要么删掉，唔好留喺度。

### 7.3 员工端房态板 —— ✅ **已做**（2026-11-28）

- `StaffRoomBoard`（`src/features/staff.tsx`）：5 间房绿灯/红灯（复用 `/api/public/rooms?date=`）、
  今日入住清单、今日退房清单、每行一键「接受入住／开始寄养／办理退房」。**冇新增飞书字段** ✅
- ⚠️ **日期要用本地日期**：`new Date().toISOString()` 係 UTC，中山早上 8 点前会显示琴日。
  已改成 `getFullYear/getMonth/getDate`；`verify/contract-check.js` 有断言守住。
- 契约断言已加（§12 房态板，6 条）。

### 7.4 企业微信群机器人（**可选**）

- 店主讲明「员工自己用微信同客人沟通」，所以群机器人（叫醒员工有新单）**唔係必需**。
- 如果要做，按呢个规格：Pages secret `STAFF_WEBHOOK_URL`；触发点
  `src/server/legacy/bookings.ts` 嘅 `onRequestPost`（飞书写入成功之后）同 `onRequestPut`（员工改状态之后）；
  **失败唔准影响落单**（try/catch + `console.error`）；webhook URL 唔准入 `VITE_*` 或前端 bundle。
- **唔好优先做。**

### 7.5 小程序：**暂不做**（店主 2026-11-28 决定）

- 店铺有营业执照，但**顾客唔喺手机付款**（到店先付）→ 小程序最硬嘅价值（微信支付）唔需要。
- 小程序前端一样要有后端：正式版调用嘅域名必须 **HTTPS + 已 ICP 备案 + 加进「request 合法域名」**，
  `pages.dev` 未备案 → 要买域名 + 备案（10–20 个工作日）+ 之后每年续。
- 维护成本 ×2：预约表单 / 员工房态板 / 房号安排 / status 页要重写做 WXML，
  而且要另开一条唔系 Lovable 嘅开发线（Codex / Claude Code），每次改都要两边同步。
- → **继续做网页版（TanStack Start + Vite），唔好开小程序。**
  如果日后真係要做线上收款，或者要用小程序码做入口，先重开呢个话题。

### 7.6 公众号模板消息 / 订阅通知：**取消**

- 店主嘅目标係「员工手动分享状态链接」，唔需要系统主动推客人。
- → 唔需要认证服务号（¥300）、唔需要域名 + ICP 备案（10–20 个工作日）、唔需要 AppSecret。
- → **唔好再填 `WECHAT_APP_ID` / `WECHAT_APP_SECRET`**，亦唔好开呢条工。

## 8. 成功嘅定义（更新）

**已经达成**：Cloudflare Pages 自己跑得起来 · 员工登录得到 · 客人落预约真系写进飞书（测试表）·
房态灯真系会变红变绿 · 18 项验收 + 253 条断言全绿 · 线上 v2 可访问。

**下一个成功定义**（按次序）：

1. 店主喺企业微信群收到**第一条真·新单提醒**（7.1）；
2. 顾客喺微信收到**第一条通知**（7.2，需要认证服务号；店主有营业执照，可行）；
3. 抛光版过咗店主眼（7.3）。

**切生产的条件**：店主明确话「切」→ 先跑 §9。唔好自己切。

---

## 9. 切生产 runbook（**店主批准之后**先做，唔好自己嚟）

1. `wrangler.jsonc` 嘅 `vars` 由测试表换成生产表：
   base `BvDWb88lHaPI55s6VBCccn4hnpd` / table `tbldcraKiZB6kBTK`
2. 加 Pages secret：`STAFF_WEBHOOK_URL`（+ 公众号 secret，如果有）。
3. ⚠️ **Pages 项目名唔可以改** —— v2 叫 `jiangangchong-app-v2`，生产叫 `jiangangchong-app`。
   切 = 真系部署去 `jiangangchong-app` 项目（内容会被**整个替换**）。
4. ⚠️ `jiangangchong-app` repo 入面 Next.js 嘅 `deploy.yml` trigger 係 `'**'` ——
   切嘅时候要确保佢**唔会同时触发**，否则两个 workflow 会争同一个 Pages 项目。
   （平时唔会撞，因为 `lovable-sync` 分支嘅树只有 `deploy-v2.yml` + `sync.yml`。）
5. 部署后跑：`npm run live https://jiangangchong-app.pages.dev` + `npm run mobile` + `npm run e2e`。
6. 回滚：Cloudflare Pages 有 deployment 历史，可以喺项目里退返上一个 deployment。
7. 保留生产版 Next.js（`jiangangchong-app:main` = `3371c1eb09`）唔好删，作为回滚底。
