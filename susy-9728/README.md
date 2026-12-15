# susy-9728

SuSy Dashboard 产品原型：Author / Reviewer / Academic Editor 的分诊首页，Activity 另含 Guest Editor、Journal Awards 与 Travel Grant 概览；外加原有的 `@mdpi-ui/design-system` 组件目录（用于查组件长什么样、有哪些属性）。

Dashboard 使用 mock 数据，不接接口、不写存储、不改变业务状态；Internal Editor 只在页面最下方保留占位。

## 启动

```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # 产物在 dist/，可直接托管到 Cloudflare Pages
```

`npm install` 需要连通 MDPI 内网。本目录 `.npmrc` 只保留 `@mdpi-ui` 的 registry 地址；访问令牌统一配置在本机 `~/.npmrc`，不要写进项目文件或提交。

### 部署说明

Cloudflare 构建机访问不到内网 registry，因此本项目的 `dist/` 需要提交到仓库，Pages 项目配置为不做依赖安装、不执行构建，直接托管已提交的 `dist/`。

修改组件后本地执行 `npm run build`，把 `dist/` 一起提交推送即可触发上线。

## 页面

默认进入 Dashboard（`/`），左侧菜单有 Dashboard 和 Components 两个入口。组件目录所有组件在同一页内按分类排开，侧边栏点击后脚本滚动到对应区块，地址栏始终是 `/components`（history 模式，不带 `#`）：

| 路由 | 内容 |
|---|---|
| `/` | Dashboard：Profile 板块（上）、待办队列、下方整宽统计横列、Internal Editor 占位 |
| `/components` | 全部组件：总览 + Actions / Inputs / Data display / Feedback / Navigation / Layout |

旧的 `/design-system`、`/overview`、`/actions` 等地址会重定向到 `/components` 顶部，不会 404；其他未知地址回主页。

使用 history 模式后，静态托管需要把未知路径回退到 `index.html`，项目内已放 `public/_redirects`（Cloudflare Pages 规则：`/* /index.html 200`），构建时会一起复制到 `dist/`。换成其他静态服务器时需自行配置同样的回退。

## Dashboard 原型

页面只分诊、不处理：所有业务入口（任务行、最近投稿行、`Show all`）只弹 `This is a prototype. The business page is not connected yet.`，不跳转、不改变队列和计数。

- **Profile**：页面最上方一条全宽板块，替代原来的 `Welcome back, Susy`；显示姓名（含称谓）、邮箱、院系与机构、国家、ORCID（用系统自带图标：已绑定显示原色图标 + 号码并外链到 orcid.org，未绑定显示灰色图标、不带号码）。字段都来自真实用户表（`title_id`、`firstname`、`lastname`、`email`、`department`、`organization`、`country`、`orcid`），不编造系统里没有的信息。角色不重复展示，由队列的角色筛选和下方管理入口表达；系统内没有头像，不显示头像位。右侧 `Edit profile` 进入资料页（原型内弹提示），`Customize` 打开下方模块自定义
- **布局**：单列，队列独占整行；Activity、My submissions、Review 和两个管理入口依次排在队列下方，每块都是整宽横列（标题和入口同一行）。Activity 内部按业务分成三条横向区块，其余模块的状态计数统一用 Activity 的 Style 4 卡片（标签左、数值右、四周描边，按宽度自动换行），计数可点击并带同样的悬停 / focus 反馈；顺序和显隐可调整。白底容器内实际内容最宽 1250px，宽屏时左右等分剩余白边（窄屏最少 20px），组件不贴边，留出的是白底而不是外框灰底。队列本身也是描边面板（与下方统计模块同样的圆角、边框和内边距），内部任务用行列表，不再各自描边；Profile 不加边框，只保留内边距
- **截止状态**：不设独立指标行，队列标题行右侧放 `All tasks 13`、`Overdue 2`、`Next 7 days 1` 三个筛选按钮，点击只改截止条件；计数按当前角色 / 类型 / 搜索联动，选中态用品牌色描边和文字。`My manuscripts in progress` 不再单独做卡，下方 `My submissions` 的 Overview 已表达 Under processing 数量
- **Activity**：队列下方第一块横列，按业务分成三条横向区块纵向堆叠，不显示分组标题、不加左侧色条（投稿、审稿、获奖一组；学术编辑事务一组；客座 / 主题编辑一组）：第一组 Manuscripts submitted、Published、Reviews、Journal Awards received；第二组 Decisions、First Decision、Final Decision、Ethics Issues handled、Oversee Special Issues、Oversee Topics、Special Issue First Approvals、Topic First Approvals、Journal Award Committees、Travel Grant (CHF)；第三组 Guest-edited Special Issues、Guest-edited Topics，按角色显隐，空组不渲染。Activity 固定使用 `04 Offset print` 方案：三条区块共享一块斜线底纸和一个 MDPI 官方 LOGO 水印（只出现一次，固定在右下角），卡片保留白底描边与硬投影悬停 / focus 反馈；悬停或 focus 到具体卡片时浮出 ECharts 趋势图，普通指标显示最近 6 个月折线图，`Travel Grant (CHF)` 显示最近 5 年年度条形图（趋势数据为 mock），移出、失焦、滚动或窗口变化时关闭。整卡可点击，指标名称沿用 SuSy 现有菜单和页面叫法。时间下拉 `This month` / `This year` / `All time` 默认 `This year`，时间维度只作用于 Activity；当前时间维度下数值为 0 的指标直接隐藏，切换时间范围时按新数值重新显隐；真实系统里哪些指标能按时间切见 [docs/activity-data-sources.md](docs/activity-data-sources.md)。（已移除 `Design` 切换器和其余四套方案）
- **Activity 可点**：每项指向对应角色的列表页或详情页，原型内只弹提示；Activity 不随队列的角色 Chip 变化
- **角色缺失处理**：每个指标按所属身份显隐，账号没有某个身份就不显示对应卡片；`Awards & Grants` 不绑定身份，但当前时间维度下数值为 0 时同样隐藏。所有卡片都不可见时整块不渲染，不显示空面板
- **待办队列**：13 条 mock 任务，覆盖 13 种任务类型，行列表展示（参考 Jira 问题列表），只有这一种视图；默认只显示前 5 条，底部 `Show more` 展开全部，展开后按钮变 `Show less`（两个标签字号、字重一致，不带数量），改任一筛选后自动回到收起态；截止状态 + 角色 Chip + 任务类型 + 关键词四个条件 AND 筛选；固定按紧急度排序（逾期 > 48 小时内 > 其他 > 无截止；同组按截止时间，无截止按进入队列时间从久到近），不做分组。每行左侧是 32px 描边图标块，用真实 SuSy 左侧菜单组的图标表达身份：Author（Submissions）`upload_file`、Reviewer `rate_review`、Academic Editor `school`；第一行写用户动作（如 `Submit your revision`，品牌色、14px 中等字重），第二行是主体 + 标题：主体是 11px 小标签，稿件显示稿件编号（等宽字体），特刊显示 `Special Issue`、Topic 显示 `Topic`（大写并加字距）；标题 12px 常规字重，两者用间隔点连接，标题单行截断；不显示角色，不使用任务类型标签；整行可点击，整行悬停变浅灰，不放右侧箭头；截止日期贴右，显示如 `Due 2 Dec 2026`（等宽字体、右对齐，逾期红色、48 小时内琥珀色），没有截止日期就留空
- **任务结构**：`{ id, type, role, code, title, dueAt, sinceAt, url }`，`type` 采用 `主体类型.动作`（如 `special_issue.first_approval`、`topic.first_approval`）。`dueAt` 只给真实业务里有截止日期的 3 类任务：返修（`revision.due_date`）、校样（校样发出 + 2 天）、审稿（审稿人接受时选定的日期）；其余 10 类只有邀请时间和提醒邮件，`sinceAt` 记录进入队列的时刻，仅用于排序，不展示。`code` 只放对外可读编号：稿件用 hash（`animals-2412`），特刊和 Topic 为空（`name_system` 是内部标识，不对外展示，名称已足够识别）；任务行副行先显示主体（稿件编号 / `Special Issue` / `Topic`），再显示标题；任务由聚合层从各业务表实时拉取，不单独建任务表
- **My submissions**：队列下方 Activity 之后，仅 Author 出现；标题不再带数量，右侧 `Show all` 进入完整稿件列表页（原型内只弹提示）。面板分两块，Overview 在上、Recent submissions 在下：`Overview` 固定显示 Incomplete submissions、Under processing、Published、Rejected / Withdrawn / Archived 四个当前状态数量，用与 Activity 相同的 Style 4 计数卡片；`Recent submissions` 只在有 under processing 稿件时显示，按投稿时间最多 3 条，行样式参考待办任务行，左侧期刊官方 logo（裁切正方形刊标），第一行稿件标题，第二行稿件号 + 期刊，右侧 `MTag` 状态，整行可点，不放 `Open` 按钮，也不展示更新时间；状态文案与真实 `/user/my_manuscripts/status/under_processing` 作者端一致（`submission_status.description` 及作者端覆盖文案）。没有 under processing 稿件时只显示 Overview，Under processing 为 0
- **Review**：队列下方，仅 Reviewer 出现。Overview 三格对应真实审稿页的三个 tab：`Pending`（由队列里的 Reviewer 任务算出，真实口径为 invited + accepted + second review，并排除稿件已拒稿 / 发表 / 撤稿）、`Finished`（与 Activity 的 Reviews 全时一致）、`Declined`。下方 `Recently reviewed` 列出最多 3 条近期已完成审稿的稿件卡片（复用 My submissions 的行结构）：期刊刊标、标题、稿件编号与期刊、右侧状态标签（审后已发表显示 `Published`，审稿意见已交但稿件仍在处理中显示 `Under review`）；与队列里的待审稿件不重复。具体记录从标题右侧 `Show all reviews` 进完整列表看（原型内只弹提示）
- **Journal management**：仅持有期刊后台权限的编委角色出现。对应 `/external-editor/journal/{name_system}`。标题行下方单独一行列出可管理的期刊，每项是「官方刊标 + 刊名」的纯文字 tab，当前期刊用品牌色文字和 2px 下划线标出，其余为灰色文字；悬停文字变正文色并出现灰色提示下划线，按下转品牌色；tab 行与下方数值分隔线留出间距、不相连，点一下直接切换，不做下拉。一个账号可以同时管理多本期刊（编委角色按期刊分别授予，侧边菜单也是「一刊一条」），切换后五个状态数字和 Boards 链接整组替换，不跨刊加总；只有一本期刊时仍显示一个选中按钮。五个数字就是页面顶部的状态 tab：New Submissions / Under Processing / Finalizing / Published / Rejected & Archived；只统计已提交及之后的稿件。不显示 Section 数量（页面没有 Section 维度，Section EiC 看到的也是整刊），也不重复待办队列里的待决定数量。下方单独放 Boards 区（不加分隔线，不显示小标题），四张无数字的外链卡片：Editorial Board、Early Career Editorial Board、Guest Editors、Reviewer Board，随期刊切换；每张卡用不同的主题线稿图形区分，显示名称、一句英文说明和 `Open on mdpi.com` 外链指示，整卡在新窗口打开 mdpi.com 对应公开页（`/editors`、`/early-career-editors`、`/guest_editors`、`/submission_reviewers`）。不显示人数：SuSy 没有准确实时的人数口径，数字容易误导；原型内不维护名单，直接跳到公开页查看。宽屏 4 列、中屏 2 列、窄屏 1 列，支持键盘 focus 与 reduced-motion
- **Special issues & Collections**：仅 Guest Editor 出现。特刊和 Topical Collection 在系统里是同一张表（`special_issues.collection` 布尔字段区分），所以一个模块展示。四格计数对应真实页面的 Pending / Online / Closed / Withdrawn；卡片列表只放 Online，或 Closed 且已发表不少于 5 篇的条目，Pending / Withdrawn 和未达标的 Closed 只出现在计数里，最多 3 条。每行：期刊刊标、标题、类型（Special Issue / Topical Collection）、期刊；第二行用自然语言展示类型与期刊（`Special Issue in Electronics`、`Topical Collection in AI`，多刊用 `and` 连接），后用浅灰竖线分隔 submitted / published 行内纯文字（小号大写标签 + 加粗数字，无底色无边框；Submitted 为中性色数字，Published 为品牌蓝数字），比次要文字醒目但弱于右侧状态标签；右侧依次是截止日期标签（outline）和状态标签，没有截止日期就不显示截止标签，已关闭（Closed）的条目也不显示截止日期，不写占位文案（Collection 自带无截止日期，不显示）
- **Topics**：仅 Topic 编辑出现。Topic 与特刊是两套对象，只有 Online / Closed 两个状态，所以两格计数；列表最多 3 条，按截止日期升序。由独立组件 `TopicPanel.vue` 维护，不复用特刊卡片：每张 Topic 卡片为浅边框卡片，标题和右侧标签在上，卡片分上下两层：上层白底区是标题、右侧截止日期 / 状态标签，标题下方左对齐展示 submitted / published 行内数字（Published 为品牌蓝）；下层浅底期刊条用 `Journals` 标签逐本列出全部刊标 + 刊名，自动换行、不做数量截断（不写 `Topic in ...` 句子）。截止日期被批准延期时在标签内标 `(Extended)`；Closed 条目不显示截止日期；无截止日期时也不显示占位。真实系统 `MultidisciplinaryTopic.submission_deadline` 是非空字段（历史数据可能存在 0000-00-00），Closed 由截止日期加 60 天推导，因此所有 Topic 都有用于判断状态的截止日期，原型 Online 条目每条都带 due date。真实系统没有全局 Topic Editor 角色，身份记在 `MultidisciplinaryTopicBoardRel`，原型用 `topic_editor` 角色位模拟
- **管理入口公共规则**：每块显示状态数字 + 标题右侧管理链接，没有对应角色整块不出现；角色存在但条目为 0 时保留计数、不渲染列表。清单见 `MANAGEMENT_PANELS`、`SPECIAL_ISSUE_OVERVIEW` / `SPECIAL_ISSUE_ITEMS`、`TOPIC_OVERVIEW` / `TOPIC_ITEMS`
- **Resources**：按角色分组的资源列表，展示 guide、指引文件、模板和 checklist 的查看或下载入口，本版使用 mock 资源。面板外框与 Certificates 一样使用标准样式，内部按 Author / Reviewer / Academic Editor / Guest Editor / Topic Editor / English Editor 分组，只显示当前账号拥有角色的分组；宽屏双列分组、窄屏单列。每行左侧是资源类型图标，中间是资源名称，右侧区分查看 `open_in_new` 或下载 `download` 图标，整行可点击，原型内统一弹提示；没有可用资源时整块不渲染，并纳入 `Customize`。真实系统里 Instructions for Authors 和模板通常绑定具体期刊，生产接入时需要确认跳转目标与期刊上下文
- **Certificates**：只展示可下载证书入口，不在 Dashboard 生成或下载证书；点击在原型内统一弹提示，生产环境跳到各角色对应的证书下载页面。卡片网格布局，不按角色分组，每张卡只显示证书名称和右侧 `open_in_new` 图标；入口按当前账号的角色 / 资格过滤，没有可下载证书时整块不渲染，并纳入 `Customize`。覆盖 Acceptance Certificate、Publication Certificate、English Editing Certificate、Review Confirmation Certificate、Reviewer Board Certificate、Top 1000 Reviewers Award Certificate、Editor Role Certificate、Topic Editor Certificate、Subject Editor Certificate、English Editing Training Certificate。真实 SuSy 没有统一证书中心，具体稿件、期刊、审稿日期区间和 A4 / A5 尺寸由跳转后的业务页面处理；演示账号补齐了证书相关角色资格以便一次看全
- **自定义**：`Customize` 打开弹窗，队列下方的模块可开关、上下调整顺序，`Reset to default` 恢复默认；待办队列固定不可隐藏。设置写入 `localStorage`（键名 `susy-dashboard-modules`），刷新后保留；角色变化导致模块消失时自动丢弃对应设置，新增模块补在末尾
- **Internal Editor**：页面底部占位，无表格、无按钮、不参与任何统计
- 筛选和搜索只存在内存，刷新恢复默认；只有下方模块的自定义设置写 `localStorage`
- mock 时间按页面加载时刻的相对偏移生成，不会随日期失效

数据在 [src/data/dashboard.js](src/data/dashboard.js)，优先级、排序、筛选和截止日期文案在 [src/utils/taskPriority.js](src/utils/taskPriority.js)，组件在 `src/components/dashboard/`。Activity 每个指标的系统来源和取数风险见 [docs/activity-data-sources.md](docs/activity-data-sources.md)。完整规则见 [docs/superpowers/specs/2026-11-24-susy-dashboard-design.md](docs/superpowers/specs/2026-11-24-susy-dashboard-design.md)。

## 外框

页面外壳取自真实 SuSy（`susy-mdpi/templates/base.html.twig`），包括：

- **Header**：MDPI 公共导航（Journals / Topics / Author Services / Information / About）+ SUSY logo + 全局搜索 + Start Submission + 账号下拉，用户邮箱为 mock 值
- **Sidebar**：真实左栏的菜单分组和折叠样式，Dashboard 入口沿用 SuSy 菜单样式，下面保留组件目录
- **Footer**：版权与政策链接

样式和字体来自线上 `susy.mdpi.com/build/*.css`，已下载到 `public/build/`（约 3MB）。页面只引一个入口 `/build/susy.css`，它把四个文件按原路径 import 进来。SuSy 线上样式更新后，重新下载这四个 CSS 和它们引用的字体即可（`susy.css` 不需要重下）：

```bash
for f in foundation main vendor 199; do
  curl -sSL -o "public/build/$f.css" "https://susy.mdpi.com/build/$f.css"
done
```

外框与组件目录的衔接样式在 `src/styles/susy-frame.css`。

## 布局

- 真实 SuSy 的顶栏、内容容器和页脚封顶 1440px 并居中；本项目取消该封顶，整页铺满视口宽度，随窗口自适应
- 页面至少占满一屏：`off-canvas-content` 纵向撑满视口，`#container` 自动增高，页脚始终贴在底部；主页留白时也不会把页脚顶到中间
- 顶栏在桌面端固定于视口顶部（`sticky`），高度就是导航本身的 54px，没有多余留白；下方 10px 是 `#container` 的上内边距，吸附时用容器底色补刷，内容不会从缝里漏出来
- 侧栏的吸附位置由 `App.vue` 量取“顶栏实际高度 + `#container` 上内边距”写入 `--susy-sidebar-top`，滚动前后位置一致；移动端顶栏本来隐藏，不受影响
- 内容区占满侧栏之外的剩余宽度，组件卡片按视口宽度自动换行（`auto-fill` 栅格）
- 侧栏底部的按钮可把左栏收起成 60px 的图标栏；收起时点分类图标会先展开侧栏再滚到该分类
- 收起状态记在浏览器 `localStorage`（键名 `susy-left-menu-collapsed`），刷新后保持
- 展开状态下，侧栏右缘的分隔条可拖动调整宽度，范围 200–400px（默认 254px）；键盘也可调整：方向键 8px、Shift + 方向键 40px、Home / End 到边界。宽度记在 `localStorage`（键名 `susy-left-menu-width`），刷新后保持
- 视口小于 1024px 时侧栏和顶部导航隐藏，内容区仍占满宽度

### 全局搜索

顶栏搜索框按真实 SuSy 的 GlobalSearch 组件复刻交互，只做前端效果，不调用接口：

- 点击或聚焦输入框，在视口中央展开面板；面板含筛选标签栏、Search Results 和 Recent 两个区块
- 输入内容后出现 Search Results（没有数据源，固定显示 `No direct actions found.`），Recent 固定显示 `No recent actions yet.`
- 输入框有内容时显示清空按钮；`Escape` 先清空，再按一次收起面板；点击面板外部或窗口尺寸变化时同步收起/重新居中
- 面板宽度 `min(800px, 92vw)`，最大高度 70vh，超出部分面板内部滚动
- 搜索框宽度随窗口收缩（200–260px）；窗口小于 1280px 时顶栏放不下，整块隐藏

注意：真实系统的筛选标签由用户角色权限决定，本项目固定展示全部 5 个标签；接入接口前不要把它当作可用的筛选能力。

### 样式隔离（重要）

SuSy 的这四个文件是完整的旧框架样式，里面有 200 多个与设计系统同名的 CSS 变量（`--radius-*`、`--color-*`）和同名工具类（`.rounded-2xl`、`.flex`、`.overflow-hidden` 等）。直接引入时它们属于"无层级样式"，优先级高于设计系统的 `@layer`，会把组件样式和交互全部压掉，所以做了三层隔离：

1. **级联层**：`public/build/susy.css` 先声明层级顺序 `properties < base < susy < theme < components < utilities`，再把四个文件 import 到 `susy` 层。外框样式因此高于 reset、低于设计系统的 token 和工具类。
2. **内容区标记**：SuSy 的 CSS 自带 `:not(.v-3)` 守卫，内容区容器加 `v-3` 类后，旧框架的元素样式不会作用到组件上。
3. **弹层标记**：对话框、滑块提示等被设计系统挂到 `body` 下，不在 `v-3` 子树里。`src/main.js` 用 MutationObserver 给这些挂载点补 `v-3`。
4. **焦点样式**：SuSy 用 `:focus-visible { outline: 2px ... !important }` 给全站加内描边，而且写在 `susy` 层里。要覆盖它，规则也必须写进 `@layer susy`（`!important` 在层内优先于无层声明），否则设计系统的输入框会同时出现自己的边框和这条内描边，看起来是双层框。

调整外框时要保留这三层，否则会再次出现"组件样式全变"的问题。

## 目录

```
src/
├── App.vue                 # 真实 SuSy 外框：header + 侧栏 + 内容区 + footer
├── layout/
│   ├── SusyHeader.vue      # 顶部导航与账号菜单
│   ├── SusySidebar.vue     # 左侧组件目录，SuSy 菜单样式
│   └── SusyFooter.vue      # 页脚
├── data/
│   ├── catalog.js          # 分类与组件清单，决定导航、总览页和侧栏
│   ├── dashboard.js        # Dashboard mock 数据与文案
│   └── demo.js             # 示例用中性数据
├── components/
│   ├── DemoSection.vue     # 每个组件的区块标题与说明
│   ├── DemoRow.vue         # 单个示例行
│   ├── GlobalSearch.vue    # 顶栏全局搜索，前端交互与空态
│   └── dashboard/          # 资料卡、队列、任务行、数值条、Activity、进行中、自定义弹窗、IE 占位
├── views/
│   ├── DashboardView.vue    # Dashboard 页面骨架与筛选状态
│   ├── DesignSystemView.vue # 组件页，按顺序挂载各分类
│   └── *View.vue            # 各分类的内容区块
├── utils/
│   ├── scroll.js           # 滚动定位与侧栏高亮
│   └── taskPriority.js     # 优先级、排序、筛选、截止日期文案
├── styles/susy-frame.css   # 外框与目录的衔接样式
└── main.js                 # 挂载应用，并给设计系统弹层补 v-3 标记

public/build/
├── susy.css                # 外框样式入口：声明层级顺序并 import 下面四个文件
└── foundation|vendor|199|main.css
```

## 新增组件

1. 在 `data/catalog.js` 对应分类里加 `{ id, name }`
2. 在对应分类页里加一个 `DemoSection`，`id` 与上一步一致
3. 侧边栏、总览页和锚点会自动带上

## 样式规则（已按 v5 实际包核对）

| 用途 | 正确写法 |
|---|---|
| 页面底色 | `bg-default` / `bg-surface-default` |
| 正文 | `text-color-default` |
| 次要文字 | `text-color-subtle` / `text-color-subtlest` |
| 边框 | `border-color-default` |
| 品牌蓝 | `bg-brand-default` / `text-color-brand-bold` |
| 链接 | `text-color-link-bold` |

注意：`text-color-brand` 不存在，品牌色文字用 `text-color-brand-bold`。

- 间距用 4 的倍数（`p-4` = 16px），圆角只用 `rounded`（4px）和 `rounded-full`
- 组件属性以 `node_modules/@mdpi-ui/design-system/dist/types/` 为准
- 也可以用包内自带的 CLI 查属性：`node node_modules/@mdpi-ui/design-system/code-connect/component-api.mjs MButton`

## 已知限制

- **字体**：Suisse Int'l 是授权字体，包里不带字体文件，会回退到系统无衬线字体
- **图标**：`MIcon` 底层用 Iconify 的 `material-symbols` 图标集，首次加载需要外网
- **MSwiperPagination**：必须传 Swiper 实例，本项目未引入 Swiper，只做说明
- **MButtonScrollTop**：fixed 悬浮按钮，为避免遮挡页面只做静态预览
- **移动端外框**：真实 SuSy 在窄屏会切换成移动版顶栏和抽屉菜单，本项目只做了桌面版；窗口宽度小于 1024 时顶部导航和左侧栏会隐藏
- **全局搜索**：只有前端交互和空态，没有结果、最近操作记录和筛选逻辑；筛选标签固定展示全部 5 个，窗口小于 1280px 时搜索框隐藏
- **外框交互**：下拉菜单靠 CSS hover，Start Submission、账号菜单里的链接都是占位，不触发真实业务
- **Dashboard 数据**：全部是 mock，13 条待办和 3 条 under processing 稿件都是固定数据；截止状态计数和 Activity 的数字都由这些 mock 推导，改任务时同步变化
- **Dashboard 业务入口**：只弹提示，不跳转、不处理；不能用这个原型验收业务闭环
- **Internal Editor**：只是占位面板，没有表格、折叠或数据；接入时应整体替换为原区域
- **真实数据缺口**：现系统没有统一的截止时间和任务类型字段。核对 13 类任务后，只有返修、校样、审稿 3 类有可用截止日期，其余 10 类只有邀请时间和提醒邮件。生产接入时由聚合层按「角色 + 动作 + 主体」从各业务表生成任务：有业务截止日期的直接取字段，没有的留空，不参与逾期统计；`sinceAt` 只用来把无截止任务按进入状态的时间排序
- **Activity 的奖项与 Travel Grant 口径**：`Journal Awards` 可关联的来源是 `awards_requests`（`is_winner = 1`，按 `nominee_email` / `applicant_email` 匹配邮箱），只覆盖走申请流程的奖项；`journal_awardees` 没有身份字段，市场部直接导入的获奖记录无法归到个人。`Travel Grant` 来自 `submission_sponsorships` + `conference_sponsorship_meta`（`KEY_EDITOR_TRAVEL_GRANT`），按 `budget_time` 年份和编辑邮箱取数，金额折成 CHF。原型数字只作展示，生产接入前需确认奖项覆盖率、年度口径和权限。表与字段见 [docs/activity-data-sources.md](docs/activity-data-sources.md)
- **ECharts 依赖**：Activity 卡片悬停趋势图使用 `echarts@6.1.0`；趋势数组是 mock 展示数据，生产接入时需要替换为真实时间序列数据源
