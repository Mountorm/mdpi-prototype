# SuSy Dashboard 设计 Spec

- 项目：susy-9728
- 日期：2026-11-24
- 状态：待评审
- 交付性质：产品原型 demo（Vue 前端 + mock 数据，不接接口）

## 1. 背景与目标

### 1.1 现状

真实 SuSy 的 dashboard 入口是 `/user/myprofile`，由 `UserController::myprofile` 和 `User/myprofile*.twig` 渲染。当前页面是**按角色纵向堆叠的长页面**：

- Author Dashboard：Papers in progress、Papers published (last 3 months)
- Reviewer Dashboard：Pending reviews
- Academic Editor Dashboard：Pending final decisions、New submissions
- Internal Editor Dashboard：New Submissions、Back From Layout、Back From English、Back From XML、No action > 5 working days、Final Decision Made、Pending Manager Approval、Published
- 有权限时插入 membership institute 区块
- 顶部只有 Collapse all 和 Submit Manuscript
- 每个区块是一个可折叠表格，字段包括稿件号、期刊、Assigned Editor、Title、Section/SI/Topic、Status、Review Status、Submission Date、Last Action 和操作列

线上页面需要登录，当前环境没有 SuSy 会话，因此本 spec 的依据是真实代码和模板结构，不是线上截图。

现页面的主要问题：

- 多角色内容纵向堆叠，用户进来后要自己找“现在该做什么”
- 没有跨角色总览，没有优先级，没有统一的待办口径
- 表格字段多，动作入口分散
- 角色之间没有视觉分层，长页面滚动成本高

### 1.2 目标

为 Author、Reviewer、Academic Editor 提供一个**分诊型** dashboard：

- 进入页面 5 秒内知道最紧急的事项是什么、为什么紧急
- 可以在一个队列里跨角色查看所有需要自己动作的事项
- 可以按角色、任务类型、时间、关键词快速收敛
- 明确知道处理动作要去对应业务页完成，dashboard 不复制业务逻辑

### 1.3 设计原则

1. **只分诊，不处理**：dashboard 负责“看什么、多急、去哪里”，不承载稿件处理、审稿意见、编辑决定、审批等复杂表单。
2. **任务级而不是稿件级**：同一稿件如果同时存在两个不同动作，按两条任务展示。
3. **紧急度优先**：默认顺序由截止时间决定，不按角色或更新时间堆叠。
4. **角色是上下文，不是导航**：角色以标签和筛选项呈现，不切成互相隔离的页面。
5. **复用现有外框和组件**：沿用 SuSy header/sidebar/footer、`@mdpi-ui` 组件和 `v-3` 样式隔离，不新增品牌视觉。

## 2. 范围

### 2.1 本版包含

- `/` 新 dashboard 页面，替换模板空白主页
- Author / Reviewer / Academic Editor 三个角色的待办队列；Activity 覆盖 Author / Reviewer / Academic Editor / Guest Editor，并增加 Journal Awards、Journal Award Committees 和 Travel Grant 概览；My submissions 仅覆盖 Author，Reviewer 另有审稿概览
- Editor-in-Chief / Section Editor-in-Chief / Guest Editor 三个管理角色对应的管理入口
- 待办队列的排序、四维筛选
- 页面最下方的 Internal Editor 占位 section
- 全部 mock 数据和相对时间计算
- README 与页面标题更新

### 2.2 本版不包含

- Internal Editor 的重新设计、表格复刻、折叠交互、数据处理
- 任何真实接口、登录态、权限判断、后端字段
- 业务处理页、详情预览抽屉、审稿意见表单、编辑决定表单、审批表单
- 在 dashboard 内完成任务、改变队列或计数
- 移动端抽屉、移动版外框
- Invoices 内容、membership institute 区块、MDPI Blog / Community Articles
- 通知中心、消息、公告
- 分页；当前 mock 只有 13 条待办，全部渲染

## 3. 信息架构

页面为单列结构：Profile 在最上，待办队列整宽，统计模块在队列下方逐块整宽排列。

```text
┌ Profile ──────────────────────────────────────────────────────────────────────┐
│ Dr Susy Goodgood  susygoodgood@mdpi.com              [Edit profile][Customize] │
│ Department of Ecology, University of Zurich · Switzerland  ORCID  0000-...     │
└───────────────────────────────────────────────────────────────────────────────┘

┌ 待办队列（整宽）───────────────────────────────────────────────────────────────┐
│ Needs your attention (13)        [All tasks 13][Overdue 2][Next 7 days 1]      │
│ [All][Author][Reviewer][Academic Editor]                                       │
│ [All task types v] [Search tasks...]                                           │
│ Showing 5 of 13                                                                │
│ [*] Submit your revision                          Due 9 Dec 2026               │
│     Habitat Selection of Alpine Ungulates…  animals-2412                      │
│ [*] Proofread and submit your manuscript            Due 12 Dec 2026           │
│     Drought-Induced Changes in Leaf Wax…  plants-1880                         │
│ [*] Approve CfP mailing                                                       │
│     Digital Twins for Smart Manufacturing                                     │
│ …                                                                             │
│ ───────────────────────── Show more ─────────────────────────                 │
└───────────────────────────────────────────────────────────────────────────────┘

┌ Activity ────────────────────────────────────────────────── [This year v] ┐
│ Manuscripts submitted 9 │ Published 5 │ Reviews 26                         │
│ ───────────────────────────────────────────────────────────────────────── │
│ Decisions 12 │ First Decision 8 │ Final Decision 4 │ Ethics Issues 1    │
│ Oversee Special Issues 3 │ Oversee Topics 1 │ SI First Approvals 4 │ …   │
│ ───────────────────────────────────────────────────────────────────────── │
│ Journal Award Committees 1 │ Travel Grant (CHF) 1,800                   │
│ ───────────────────────────────────────────────────────────────────────── │
│ Guest-edited Special Issues 2 │ Guest-edited Topics 1                    │
└───────────────────────────────────────────────────────────────────────────┘

┌ My submissions ───────────────────────────────────────── Show all → ┐
│ Incomplete 1 │ Under processing 3 │ Published 23 │ Rejected … 15 │
│ Recent submissions                                                  │
│ Movement Ecology of Reintroduced Ibex                  [Under review]  │
│ animals-2599 · Animals                                                │
│ Photosynthetic Plasticity in Urban Trees                   [Paper accepted] │
│ plants-2044 · Plants                                                  │
│ Dietary Fibre Intake and Gut Microbiome Diversity   [Pending author revision] │
│ nutrients-2871 · Nutrients                                            │
└─────────────────────────────────────────────────────────────────────┘

┌ Review ────────────────────────────────────── Show all reviews → ┐
│ Pending 2 │ Finished 154 │ Declined 6 │
└──────────────────────────────────────────────────────────────────────┘

Internal Editor
Existing workspace unchanged
The current Internal Editor tables will be mounted here.
This prototype does not redesign, simulate, or connect this section.
```

- 队列独占整行，不再为右栏让出 320px；下方模块按自定义顺序排列，默认 Activity → My submissions → Review → Journal management → Special issue management
- 白底容器内实际内容最宽 1250px：宽屏时左右等分剩余白边并居中，窄屏保底 20px；留白是容器内的白底，不是把容器收窄后露出的外框灰底
- 统计模块统一用横列：标题和入口在同一行，数值在下方横向铺开，避免窄栏把每块拉得又高又空
- 队列用行列表：一条任务一行，纵向连续排列，不再分卡片列

### 3.1 页面层级

1. Profile 板块（身份、机构）
2. 待办队列（固定，标题行内含截止状态筛选）
3. 队列下方的统计横列：Activity、My submissions、Review、两个管理入口（顺序和显隐可由用户调整）
4. Internal Editor 占位

## 4. 页面模块

### 4.1 Profile 板块

页面最上方是一条全宽 Profile 板块，替代原来的 `Welcome back, Susy` 问候语。姓名本身就是页面 `h1`，不再单独留标题行。板块不加边框，直接在白底上排布，只保留 `p-4` 内边距；下方队列和统计模块才是描边面板。

| 信息 | 来源（真实用户表） | 展示 |
|---|---|---|
| 姓名 | `title_id` + `firstname` + `lastname` | `Dr Susy Goodgood`，18px 加粗 |
| 邮箱 | `email` | 姓名右侧，13px 次要文字 |
| 机构 | `department` + `organization` | `Department of Ecology, University of Zurich` |
| 国家 | `country` | 跟在机构后，`,` 连接（不用中点） |
| ORCID | `orcid` | 彩色 ORCID 图标 + `0000-0002-1825-0097`，外链到 orcid.org；未绑定时显示灰色 ORCID 图标，不带号码 |

规则：

- 不显示角色：下方队列的角色筛选已经表达工作身份，下方管理入口隐含管理角色，Profile 再列一遍是重复，也容易被读成权限清单
- 只展示与身份相关的字段，不加入注册时间、研究关键词、电话、地址等对分诊没有帮助的信息
- 不显示头像：系统内没有头像字段，也不要用姓名首字母做一个系统里不存在的图案；姓名本身作为视觉锚点
- ORCID 用系统自带图标代替 `ORCID iD` 文字：已绑定显示原色（绿）图标 + 号码，未绑定显示灰色图标、不显示号码。素材直接取自 SuSy（`build/img/icon/orcid_medium.png` 与 `orcid_grey.svg`），不另画
- 绑定状态不能只靠颜色：未绑定图标带 `title` 说明，图标本身对读屏隐藏、另给隐藏文案；已绑定的链接用 `title` 说明会在新窗口打开 orcid.org
- ORCID 是唯一外链；其余信息都是纯文本，不可点击
- 右侧两个按钮：`Edit profile` 打开真实资料页（原型内弹提示），`Customize` 打开下方模块自定义
- 窄屏时按钮换到板块下方，机构、ORCID 各自折行，不横向滚动

### 4.2 队列截止状态

不设独立的指标卡行。三类截止状态是同一批任务的时间切面，直接作为队列标题行右侧的筛选按钮，和队列保持同一视觉域：

| 按钮 | 口径 | Mock 值 |
|---|---|---|
| All tasks | 不限截止时间，包含无截止任务 | 13 |
| Overdue | `dueAt` 早于或等于当前时间 | 2 |
| Next 7 days | `dueAt` 在未来 7 天内且尚未逾期 | 1 |

规则：

- 三个数字是**联动计数**：基于当前角色 / 类型 / 关键词过滤后的结果再按截止状态切分；切换角色时三个数字同步变化，避免出现“显示 13 条但结果只有 3 条”。
- 13 条队列 = 2 条逾期 + 1 条 7 天内到期 + 10 条无截止；无截止任务只计入 `All tasks`。真实业务里只有返修、校样、审稿 3 类有截止日期，其余 10 类只有邀请时间和提醒邮件，因此 mock 不再给它们编造截止时间。
- 点击按钮只改变截止条件，不清空其他筛选；要重置全部条件使用队列里的 `Clear filters`。
- 选中态使用浅色底 + 品牌色描边和文字，不用实心主按钮，避免和任务行上的业务动作抢注意力。
- 数值使用等宽数字，切换筛选时按钮宽度不跳动。
- `My manuscripts in progress` 不再单独做指标卡：下方 `My submissions` 的 Overview 已经给出 Under processing 数量，重复一张卡只会让范围显得混乱。

### 4.3 Activity 概览区

- 位于队列下方，作为整宽描边面板；按业务分成三条横向区块纵向堆叠，**不显示分组标题**，不加左侧品牌色条。Activity 固定使用 `04 Offset print` 方案：三条区块共用一块固定间距的斜线底纸和同一个 MDPI 官方 LOGO 水印（只出现一次，固定尺寸贴右下，不随区块高度缩放）；不再提供 `Design` 切换下拉
- 卡片尺寸统一（148×92px），按区块宽度自然换行；底纹按固定间距重复铺开，区块被内容撑高时图案只延伸、不按比例放大；375 宽无横向溢出
- 卡片悬停 / focus 保留硬投影上移反馈；同时用 ECharts 浮层展示该指标的趋势图：普通计数指标显示最近 6 个月折线图，`Travel Grant (CHF)` 按月没有意义，显示最近 5 年年度条形图。浮层跟随卡片位置出现在卡片下方或上方，不改变页面布局，移出 / 失焦 / 页面滚动 / 窗口尺寸变化时关闭；图表支持键盘 focus 与 reduced-motion
- 趋势图数据来自每条 Activity mock 指标的 `trend` 数组（原型演示数据，与 month / year / all 三个值保持口径一致：计数指标近 6 个月合计不超过当年值，Travel Grant 按年度）；生产接入时需替换为真实的时间序列数据源，趋势数据仅用于展示，不影响卡片计数与显隐
- 三组分组与名称（仅数据/无障碍标签使用，界面不渲染标题）：
  - `Author & Reviewer`（4）：`Manuscripts submitted`（Submitted Manuscripts）、`Published`（作者稿件列表的 Published 状态）、`Reviews`（Reviewer 菜单）、`Journal Awards received`（获奖申请记录中标记为 winner）
  - `Academic Editor`（10）：`Decisions`（Decisions 菜单 / Finish a decision）、`First Decision`、`Final Decision`、`Ethics Issues handled`（Ethics Issue 菜单）、`Oversee Special Issues`、`Oversee Topics`（Oversee Special Issue / Oversee Topics 页面）、`Special Issue First Approvals`、`Topic First Approvals`（First Approval 决策）、`Journal Award Committees`（期刊奖项委员会成员关系）、`Travel Grant (CHF)`（会议赞助记录中的 Editor Travel Grant）
  - `Guest Editor & Topic Editor`（2）：`Guest-edited Special Issues`、`Guest-edited Topics`（作为 Guest Editor / Topic Editor 服务的特刊和 Topic，按角色显隐）
- 指标按两个条件显隐：账号缺少所属身份时不展示；当前时间维度下数值为 0（或 `'0'`）时不展示。切换时间维度按新数值重新显隐，整组都没有可见指标时该区块不渲染；不再显示 `0` 或 `—` 占位卡片，也不提供四套样式切换器或折叠 Show more
- 卡片内指标名在上、数值在下；白底描边卡片，悬停和键盘 focus 时上移并出现硬投影，整张卡片可点
- 右上角时间维度下拉：`This month` / `This year` / `All time`，默认 `This year`；时间维度只作用于 Activity，不改变待办队列的筛选条件
- 不同指标在真实系统里的时间口径并不一致：投稿、审稿、决定、审批有明确动作时间，Oversee、Guest Editor、Journal Awards、Travel Grant 更接近当前快照或年度记录。原型对每个指标都给了三个维度的 mock 值，生产接入时的可用性见 [activity-data-sources.md](../activity-data-sources.md)
- 各时间维度的值是**全局固定值**，不随角色 Chip 或队列筛选变化，避免用户以为数字也被筛掉
- Activity 表达已完成的工作量和服务 / 认可概览，不与上方队列的截止状态计数共用数字，改 mock 时不需要互相对齐
- 0 值指标隐藏是产品规则：不同账号拥有的身份和活跃度不同，不展示与自己无关的空指标；隐藏后卡片位置自然前移，固定卡片尺寸保证单卡样式不随数量变形
- **按角色显隐**：每个指标继承所属身份的显示规则，只显示当前账号拥有的身份对应的卡片；`roles` 为空的指标（Journal Awards received、Journal Award Committees、Travel Grant）不绑定身份，始终显示。某一栏没有可见指标时整栏不渲染，所有栏都不可见时整块不渲染
- **每项都是入口**：点击进入对应列表页或详情页，`url` 先用 `#` 占位，原型内只弹待接入提示
- 演示账号的角色写在 `CURRENT_USER_ROLES`，和 `Internal Editor` 占位逻辑分开，不根据队列里出现的任务反推
- **数据口径风险**：`Journal Awards` 只能用 `awards_requests` 中 `is_winner = 1` 的记录按邮箱关联，市场部直接导入的获奖记录没有身份字段；`Travel Grant` 来自会议赞助记录，不是 Editor Profile 的 EiC 金额，年度按 `budget_time` 自然年计算。原型数字只作展示，生产接入前需要先确定奖项覆盖率、年度口径和权限口径。表和字段见 [activity-data-sources.md](../activity-data-sources.md)

### 4.4 待办队列

队列是页面上一条连续的列表，不分组、不提供视图切换。任务按紧急度排序，动作是每行的第一视觉落点，日期用等宽字体右对齐，形成可纵向扫描的日期列。版式参考 Jira 的问题列表：左侧小图标块 + 两行文字，整行悬停变灰。

队列使用描边面板：`rounded` + `border-color-default` 描边 + `p-4 lg:p-5` 内边距，白底，与下方统计模块一致；Profile 不加边框。内部任务行不各自描边，靠悬停底色和行距区隔，避免 13 个卡片框嵌套在面板里。

#### 4.4.1 头部

- 标题：`Needs your attention (13)`
- 标题行右侧是三个截止状态按钮（见 4.2），窄屏放不下时整组换到标题下方
- 队列下方显示 `Showing X of Y`：X 是当前实际渲染的行数，Y 是当前筛选命中的条数（无筛选即为 13）；排序规则固定为按紧急度，不在界面重复展示说明文字

#### 4.4.2 筛选

四类条件同时生效，关系为 AND：

1. **角色**：单选标签
   - `All`、`Author`、`Reviewer`、`Academic Editor`
   - 默认 `All`
   - 只显示有任务的角色的标签；当前 mock 三个都显示
2. **任务类型**：单选下拉，选项与条目第一行使用同一套动作文案，并带角色前缀
   - `All task types`
   - Author：`Submit your revision`、`Confirm co-authorship`、`Confirm the APC`、`Proofread and submit your manuscript`
   - Reviewer：`Respond to review invitation`、`Submit your review`
   - Academic Editor：`Complete editorial pre-check`、`Make the first decision`、`Make the final decision`、`Approve SI proposal`、`Add summary and keywords`、`Approve CfP mailing`、`Approve Topic proposal`
3. **时间**：标题行右侧的三个截止状态按钮
   - `All tasks`：不限截止时间
   - `Overdue`：`dueAt <= now`
   - `Next 7 days`：`now < dueAt <= now + 7 days`，不包含已逾期
   - 选择 `Overdue` 或 `Next 7 days` 时，`dueAt` 为空的任务不显示
4. **关键词**：搜索框
   - 占位符 `Search tasks...`
   - 匹配显示编号（`code`）和标题
   - 忽略大小写和首尾空格
   - 匹配编号时同时比较原始值和去掉连字符的值，输入 `2412` 可以命中 `animals-2412`
   - 只搜索待办队列，不搜索 My submissions，也不搜索底部占位区
   - 输入框有内容时显示清空按钮

其他规则：

- 任一非默认条件生效时，显示 `Clear filters`，放在 `Showing X of Y` 一行右侧，不占筛选控件行，避免窄队列下单独换行
- `Clear filters` 重置角色为 `All`、类型为 `All task types`、截止状态为 `All tasks`、关键词为空
- 筛选结果为空时显示专用空态，不显示全局“全部完成”空态
- 结果计数 `Showing X of Y` 随筛选和展开状态实时更新

#### 4.4.3 排序

固定排序，不提供手动排序，也不分组：

1. 逾期（`dueAt <= now`）
2. 48 小时内到期（`now < dueAt <= now + 48 hours`）
3. 其余有截止时间的任务
4. 无截止时间（`dueAt` 为空）

除无截止时间外，各组内按 `dueAt` 升序；无截止时间按 `sinceAt`（进入队列的时间）升序，等待最久的排前面；`sinceAt` 缺失的排在最后；截止时间或 `sinceAt` 相同的任务保持后端顺序（稳定排序）。每行前不额外显示组标题或分隔标签，队列保持为一整条连续列表。

#### 4.4.4 截止显示

| 情况 | 条目内的日期 |
|---|---|
| 有截止 | `Due 4 Dec 2026`，日-月-年，月份用缩写，始终带年份 |
| 无截止 | 留空，不显示 `No due date` 或其他替代文案 |

- 只显示截止日期，不显示 `Due in 6 hours`、`2 days overdue` 这类相对时间，也不显示等待时长；时间列只有一种语义，避免同一列混用绝对日期和相对时长
- 无截止任务不补占位文案：`No due date` 会被读成数据缺失，且 10 条任务同时出现会削弱队列的紧迫感
- 日期文案带 `Due` 前缀和年份（如 `Due 2 Dec 2026`）：`Due` 说明字段含义，年份避免跨年时把 `2 Jan` 误读成过去；与真实 SuSy 的 `j M Y` 日-月顺序一致
- 日期颜色表达紧急度：逾期 error、48 小时内 warning、其余 subtle；不额外加标签或分组标题
- 使用 `<time>` 元素，`datetime` 放完整 ISO 时间，`title` 放完整日期时间
- 日期使用等宽字体并启用 `tabular-nums`，在每行右侧右对齐成一列，方便纵向比较
- Mock 时间使用相对当前加载时间的偏移生成，不写死具体日期，避免原型过期

#### 4.4.5 任务行

- 不使用 `MCard`：一条任务一行，行与行之间不加分隔线，靠行距和悬停底色区隔
- 左侧 32px 描边圆角图标块，用真实 SuSy 左侧菜单组的图标表达身份：Author（Submissions）`upload_file`、Reviewer `rate_review`、Academic Editor `school`；图标只做身份定位，不表达动作，不随筛选变化
- 主行：用户要执行的动作（14px、中等字重、`text-color-brand-bold`），动作是第一视觉落点
- 副行：主体 + 标题。主体在左，做成一枚小标签而不是正文：11px、`text-color-subtle`；稿件显示稿件编号（等宽字体），特刊显示 `Special Issue`、Topic 显示 `Topic`（转大写并加 0.04em 字距）。标题 12px 常规字重、`text-color-subtle`、单行截断；两者之间用 `text-color-subtlest` 的间隔点连接。主体比标题小一号，只做识别，不抢标题的阅读位置
- 右侧：截止日期（等宽字体、按紧急度着色），整行纵向居中
- 不放右侧箭头：整行即入口，箭头在行式列表里会重复提示且占宽度
- 整行可点击，也支持键盘 `Enter` / `Space` 打开
- 悬停时整行底色变为 `bg-content-subtler`，图标块描边和动作文字变为品牌色；不做上浮和阴影
- 行不额外增加摘要、封面、附件等内容

#### 4.4.6 默认收起

- 队列默认只渲染前 5 条（`PREVIEW_LIMIT = 5`），底部居中 `Show more`；展开后同一按钮变为 `Show less`
- 两个标签都不带数量：标签文字里的数字会让 `Show more` 和 `Show less` 看起来字重不一致；剩余条数由 `Showing X of Y` 表达
- 展开按钮用 `MButton tertiary`，保留悬停下划线；组件默认线高 2px，在 13px 字号下偏粗，队列内用 scoped 规则把 `::after` 压到 1px
- 展开后渲染全部，按钮变为 `Show less`；命中条数不超过 5 时不显示按钮
- 角色 / 类型 / 截止状态 / 关键词任一变化时回到收起态，避免筛选结果仍停留在上一次的展开状态
- 展开状态只存在内存，刷新后恢复收起；不做分页，也不写 `localStorage`

#### 4.4.7 打开任务

- 点击任务行的任意位置，显示 `MToast`：`This is a prototype. The business page is not connected yet.`
- Toast 4 秒后自动消失，可手动关闭
- 不跳转、不打开抽屉、不改变任务状态、不改变计数
- 不为每类任务单独设计动作文案，避免让原型看起来已经实现业务流程

### 4.5 My submissions

定义：Author 名下稿件的状态总览，加上最近仍在流程中的投稿。区块分成 Recent submissions 和 Overview 两块，标题不带数量。

Reviewer 和 Academic Editor 不进入此区块，原因：

- Reviewer：接受邀请但未交审，是待办（`manuscript.review_in_progress`），属于队列；交审后这件事对审稿人就结束了。后续需要二审，会以新的邀请任务（`manuscript.review_invitation`）回来，接受后仍是同一个 `review_in_progress` 类型，不单列类型。
- Academic Editor：已分配、等审稿人，是“监控”而不是“动作”，应去 Manage Manuscripts 业务列表查看；做出决定后同样结束。后续有新动作再以新任务回到队列。
- 这两类如果保留在 My submissions，会让用户持续看到已经处理完的稿件，增加信息负担，也违背“只分诊”的原则。

展示规则：

- 位于队列下方、Activity 之后，同为整宽横列面板
- 标题固定为 `My submissions`，不再显示 `(2)` 这类数量；标题右侧是 `Show all` 文字链接
- 内部顺序固定为 **Overview 在上、Recent submissions 在下**：先给总量，再给明细；没有 under processing 稿件时 Recent 隐藏，Overview 留在原位
- **Overview**：固定展示四个当前状态的数量
  - Incomplete submissions
  - Under processing
  - Published
  - Rejected / Withdrawn / Archived
  - 使用 2 列（窄屏）/ 4 列（sm 及以上）网格，数值在上、标签在下；这是当前状态快照，不受 Activity 的时间下拉影响
  - 计数口径：Under processing + Published + Rejected / Withdrawn / Archived = Activity 的 Manuscripts submitted；Incomplete submissions 是未完成投稿的表单，不在 Submitted 口径内
- **Recent submissions**：只在存在 under processing 稿件时渲染，一条都没有时整块隐藏，不显示空态
  - 按投稿时间倒序，最多展示 3 条
  - 行样式参考待办任务行：左侧期刊官方 logo（取正方形刊标），中间两行，右侧状态标签
  - 第一行是稿件标题（主信息，单行截断，`title` 保留全文）；第二行是稿件号（等宽）和期刊
  - 状态用 `MTag` 放在右侧，不抢标题层级；不展示更新时间等原型没有的数据
  - 整行可点击，悬停变浅灰、图标变品牌色；不单独放 `Open` 按钮
  - 点击后显示与任务行相同的待接入 toast
  - 需要作者动作但仍在流程中的稿件（如返修）也可以出现；待办队列只负责提醒动作，两者不互斥
- `Show all` 进入 Author 的完整稿件列表页；`href` 用 `#` 占位，原型内弹待接入提示
- Author 没有 under processing 稿件时，只显示 Overview，其中 Under processing 为 0，入口 `Show all` 仍然保留
- 当前 mock 为 3 条 under processing，正好等于 Overview 的 Under processing 数量

### 4.6 审稿模块（Review）

- 位于队列下方、My submissions 之后，整宽横列；仅 `reviewer` 角色出现
- 标题 `Review`，右侧是 `Show all reviews`，指向审稿列表页（原型内弹提示）
- 保留 Overview，下方增加 `Recently reviewed` 明细：一条审稿记录待办时已在队列里出现，所以明细只展示近期已完成的审稿（最多 3 条），与待办队列不重复
- Recently reviewed 复用 My submissions 的稿件行结构与样式：左侧期刊刊标，中间标题 + 稿件编号与期刊，右侧状态标签；审后最终发表的稿件标 `Published`（success），审稿意见已交、稿件仍在处理中的标 `Under review`（info）；整行可点击，显示待接入 toast
- Overview 三格，与真实审稿页 `/user/reviewer/status/{status}` 的三个 tab 一一对应：

  | 数值 | 口径 | 当前值 |
  | --- | --- | --- |
  | Pending | 队列里 Reviewer 任务数；真实系统为 invited + accepted + second review，并排除稿件已拒稿 / 发表 / 撤稿的记录 | 2 |
  | Finished | 已提交审稿意见的累计数，与 Activity 的 Reviews（All time）一致 | 154 |
  | Declined | 已拒绝的邀请累计数 | 6 |

- Pending 由 `tasks` 直接计算，队列条数变化时同步变化；Finished、Declined 是累计快照
- 不展示审稿截止日期：待办队列已经逐条给出稿件、状态和截止日期；明细卡片只展示近期已完成审稿的稿件和后续状态

### 4.7 管理入口（期刊、特刊 / Collection、Topic）

队列下方的统计区在 Review 之后依次放管理入口，每块一个角色门槛：

| 区块 | 角色门槛 | 内容 |
| --- | --- | --- |
| Journal management | `editor_in_chief`（主编）或 `section_editor_in_chief`（栏目主编） | New Submissions 24、Under Processing 68、Finalizing 12、Published 1,284、Rejected & Archived 436；标题行下方单独一行放期刊 tab |
| Special issues & Collections | `guest_editor`（客编） | Pending 1、Online 2、Closed 2、Withdrawn 0；下方列符合规则的 3 条特刊 / Collection |
| Topics | `topic_editor`（Topic 编辑，原型角色位） | Online 2、Closed 1；下方列 2 条在线 Topic |

- Journal management 对应 `/external-editor/journal/{name_system}`，五个数字就是页面顶部的五个状态 tab；只统计已提交及之后的稿件，未完成投稿不计入
- Journal management 下方加 `Boards` 区，仅 EiC / Section EiC 可见，四张无数字的外链卡片对应四个编委群体：Editorial Board、Early Career Editorial Board、Guest Editors、Reviewer Board。SuSy 没有准确实时的人数口径，数字容易误导，所以卡片不显示人数，只用不同的主题线稿图形区分（名录版头 / 上升阶梯 / 叠放特刊封面 / 审稿圆环勾选），文案为完整官方名称 + 一句英文说明 + `Open on mdpi.com` 外链指示，整卡新窗口打开 mdpi.com 公开页（`/editors`、`/early-career-editors`、`/guest_editors`、`/submission_reviewers`）；随期刊 tab 切换。宽屏 4 列、中屏 2 列、窄屏 1 列（按模块宽度容器查询），键盘 focus 可见，`prefers-reduced-motion` 下关闭过渡与位移；不加分隔线，也不显示 `Boards` 小标题，只靠间距与上方状态卡片分开，不放公开页新窗口提示；`Open on mdpi.com` 只保留文字，不配外链图标；与状态数字分区，不混在一组卡片里
- 一个账号可以同时管理多本期刊：编委角色按「期刊 + 邮箱」逐刊授予，`User::getExternalEditorJournals()` 按期刊 id 合并，侧边菜单也是「一刊一条」。因此模块内把可管理的期刊直接铺成一行纯文字 tab，每项是「官方刊标 + 刊名」；当前期刊用品牌色文字和 2px 下划线标出，其余为灰色文字；悬停文字变正文色并出现灰色提示下划线，按下转品牌色，点一次即切换，不做下拉。切换后五个状态数字和 Boards 外链卡片整组替换。期刊较多时 tab 自动换行，超过一行的数量需要改成可折叠，原型只放两本
- 选中态按期刊 id 比较，不能按对象引用比较：`ref` 会把选中项包成响应式代理，和列表里的原始对象不相等
- 只有一本期刊时仍显示一个处于选中态的 tab，不隐藏，保持模块结构一致
- 不显示 `Sections you oversee`，因为页面没有 Section 维度，Section EiC 打开的也是整刊，Section 过滤当前未生效
- 不显示 `Submissions awaiting decision`：首次 / 最终决定已经在待办队列里，避免同一批内容出现两遍
- 各期刊的五个数字分别取数，不做跨刊加总：New Submissions 这类 tab 是工作队列，合并后无法回到单刊
- Magazine Editor、Editorial Manager 虽然能打开期刊页面，但列表通常为空；没有期刊编委角色时不显示本模块，避免一排 0 被误读为「可看全部」
- Guest Editor、Topic 编委走各自的特刊 / Topic 模块，不并入这里；EiC 白名单不产生入口，也不产生本模块
- 特刊与 Topical Collection 是同一张表：`special_issues.collection` 是布尔字段，`getCollectionName()` 返回 Topical Collection 或 Special Issue，真实列表页也把两者混排，所以共用 `Special issues & Collections` 一个模块。四格计数对应 `/academic-editor/special_issues/{status}` 的 Pending / Online / Closed / Withdrawn
- 特刊卡片列表只展示 Online，或 Closed 且 published >= 5 的条目；Pending、Withdrawn 和 published < 5 的 Closed 只出现在计数里。最多 3 条。每行：期刊刊标、标题、类型、期刊；submitted / published 放在第二行末尾并左对齐（用自然语言写 `Special Issue in Electronics` / `Topical Collection in AI`，多刊用 `and` 连接，不用括号拼接；后用浅灰竖线接小号大写标签 + 13px 加粗数字的纯文字，两项之间也用竖线分隔，无底色无边框；Submitted 为中性色数字，Published 为品牌蓝数字），不增加卡片高度，比次要文字醒目但弱于右侧彩色状态标签；不放在右侧右对齐，也不用胶囊或进度条（published 不全来自 submitted，比例容易被误读）；右侧是标签组，截止日期用 outline 标签放左边、状态标签放右边，没有截止日期就不显示截止标签，已关闭（Closed）的条目也不显示截止日期，也不显示 `No deadline` 等占位文案；Approved 延期的 `Extended` 用括号附在截止标签内
- Topic 是独立对象 `MultidisciplinaryTopic`，只有 Online / Closed 两个状态。一个 Topic 可以挂多本期刊，由独立组件 `TopicPanel.vue` 维护，不复用特刊卡片：浅边框卡片，标题和右侧截止日期 / 状态标签在上；卡片分上下两层：上层白底区是标题、右侧截止日期 / 状态标签，标题下方左对齐展示 submitted / published 行内数字（Published 为品牌蓝，用竖线分隔）；下层浅底期刊条用 `Journals` 标签逐本列出全部刊标 + 刊名，自动换行、不做数量截断（不写 `Topic in ...` 句子，不放条目图标）；截止日期被批准延期时标 `(Extended)`，Closed 条目不显示截止日期。调研结论：`MultidisciplinaryTopic.submission_deadline` 为 `nullable=false`，Closed 由截止日期加 60 天推导（`getClosedDate()`），`original_submission_deadline` 非空表示已延期，因此 Topic 在数据上都有截止日期，原型 Online 条目均带 due date
- 真实系统没有全局 Topic Editor 角色，身份记在 `MultidisciplinaryTopicBoardRel` 上；原型用 `topic_editor` 角色位表达「至少管理一个 Topic」，生产接入时按 Topic 关系推导
- 计数包含全部状态，列表只列进行中；持有角色但条目为 0 时保留计数、不渲染列表
- 每本特刊 / Topic 的投稿数和已发表数现在分别统计，生产需要一次聚合，否则每个模块会打出多次查询
- 客编的审核视角（Assigned Special Issue / Pending Decision / Decision Done、Topic first approval）不并入这两个模块，它们已经在待办队列和 Activity 里
- 没有对应角色，整块不出现；数量为 0 时保留区块，由数值本身表达
- 每块的结构与 Activity 一致：标题 + 右侧入口链接 + 下方横排数值；期刊 tab 独占标题和数值之间的一行，左对齐，tab 下划线与数值区顶线之间留 12px，避免拼成一条 L 形线
- 数值是期刊工作量概览，口径与待办队列不同：队列只放需要本人动作的条目，这里的数字包含等他人动作的稿件，两处数字不要求相加对得上
- 被拉黑的编辑只在单篇稿件详情处被拦截，期刊列表和统计仍包含该稿件，数字可能和本人可打开的稿件数不一致
- 管理链接指向对应后台列表页，`href` 用 `#` 占位，原型内弹待接入提示
- 管理类角色不进待办队列，也不出现在队列的角色筛选里
- 演示账号同时持有 Author、Reviewer、Academic Editor 和四个管理角色，以便一次看全所有区块；真实账号不会同时拥有全部分工
- `Resources` 是面向各角色的 guide、指引文件、模板和 checklist 的查看 / 下载入口，使用 mock 数据：沿用 Dashboard 标准面板外框，内部按 Author / Reviewer / Academic Editor / Guest Editor / Topic Editor / English Editor 分组，只显示当前账号包含角色的分组；宽容器双列分组、窄屏单列。每行由资源类型图标、资源名称和右侧查看 / 下载图标组成，整行可点击，原型内统一弹待接入提示；没有可用资源时整块不渲染，并纳入自定义开关与排序。生产接入时需要确认资源的真实来源，以及按期刊绑定的 Instructions / 模板如何选择期刊
- `Certificates` 只展示可下载证书入口，不在 Dashboard 生成或下载证书：沿用现有整宽面板外框，内部为卡片网格，不按角色分组；每张卡只显示证书名称和右侧 `open_in_new` 图标，整卡可点，原型内统一弹待接入提示，生产环境跳到对应证书下载页面。入口按当前账号的角色 / 资格过滤，没有可下载证书时整块不渲染，并纳入自定义开关与排序。覆盖作者、审稿人、学术编辑（含 Guest Editor / Topic Editor / Subject Editor）、English Editor 培训和 Top 1000 Reviewers 证书；真实系统的具体稿件、期刊、审稿日期区间和 A4 / A5 选择不在 Dashboard 重复实现

### 4.8 Internal Editor 占位

- 放在页面最下方，用一条分隔线与新 dashboard 隔开
- 内容：

```text
Internal Editor
Existing workspace unchanged

The current Internal Editor tables will be mounted here.
This prototype does not redesign, simulate, or connect this section.
```

- 不渲染表格、不做折叠、不加按钮、不加筛选
- 不参与待办计数、排序、搜索
- 使用中性占位面板，不使用 SuSy 旧表格样式，避免让人误以为这里已经实现
- 面板带 `aria-label="Internal Editor, existing workspace not included in this prototype"`
- 如果未来要接入真实区域，整个占位面板替换为原区域，不影响上方 dashboard

### 4.9 Dashboard 自定义

- 入口：Profile 板块右侧 `Customize`（`MButton` secondary，`tune` 图标），点击打开 `MModal`
- 可自定义的只有队列下方的统计模块；待办队列和 Internal Editor 固定，不提供移动或隐藏
- 弹窗内每个模块一行：上移 / 下移按钮 + 模块名称 + 显隐开关（`MSwitch`）
- 修改立即生效，不做“保存 / 取消”双态；`Done` 只关闭弹窗
- 上移按钮在第一行禁用，下移按钮在最后一行禁用；顺序只支持上下移动，不做自由拖拽
- `Reset to default` 恢复全部模块可见 + 默认顺序
- 角色相关模块只在该角色存在时出现（My submissions→Author、Review→Reviewer、管理入口→对应管理角色）；弹窗只列当前可用模块
- 存储：`localStorage` 键 `susy-dashboard-modules`，值为 `[{ id, visible }]`；隐私模式写入失败时降级为当前会话生效
- 读取时按保存顺序过滤仍在角色范围内的模块，未保存过的新模块补在末尾，保证角色变化后不出现空行或错位
- 所有模块都被隐藏时，模块区显示 `All modules are hidden.` + `Customize` 按钮，不留空白横列
- 无障碍：模块名称与开关关联（`MSwitch` 的 label 通过 `aria-labelledby` 指向开关）；上移 / 下移按钮的 `a11yText` 带模块名，例如 `Move Activity up`；弹窗焦点由设计系统组件管理
- 模块始终按自定义顺序纵向排列，不回到多栏网格
- 本版不做：拖拽排序、多栏布局、多套命名布局、服务端同步和多设备共享

## 5. 数据与业务规则

### 5.1 任务模型

```js
{
  id: 'manuscript:animals-2412:pending_revision', // 主体类型:主体编号:动作
  type: 'manuscript.pending_revision',           // 主体类型.动作，共 13 种
  role: 'author' | 'reviewer' | 'academic_editor',
  code: 'animals-2412' | null,                    // 对外可读编号：仅稿件 hash；特刊/Topic 为空
  title: '...',                                   // 稿件标题 / 特刊名 / Topic 名
  dueAt: ISOString | null,                        // 业务截止日期，null 表示无（行内留空）
  sinceAt: ISOString | null,                      // 进入队列的时刻，仅用于无截止任务的排序
  url: '/manuscript/animals-2412/revision'        // 业务处理页
}
```

13 种 `type`：

| 角色 | type |
|---|---|
| author | `manuscript.co_author_confirmation`、`manuscript.apc_confirmation`、`manuscript.pending_revision`、`manuscript.proofreading` |
| reviewer | `manuscript.review_invitation`、`manuscript.review_in_progress`（第二轮审稿仍先接受邀请，不单列类型） |
| academic_editor | `manuscript.editorial_pre_check`、`manuscript.first_decision`、`manuscript.final_decision`、`special_issue.first_approval`、`special_issue.pending_summary_keywords`、`special_issue.cfp_mailing_list_approval`、`topic.first_approval` |

- `type` 前缀即主体类型，用于区分同为 `first_approval` 的特刊和 Topic
- `code` 只放对外可读、用户能对上号的编号：稿件取 hash（`animals-2412`）。特刊和 Topic 的 `name_system` 是内部标识，不对外展示，`code` 留空；任务行副行先显示主体（稿件编号 / `Special Issue` / `Topic`），再显示标题；角色不在条目里展示
- 只收外部角色任务：Publishing Coordinator 属于内部员工，其承担的特刊最终批准、Topic 可行性检查 / 最终决定不进队列
- 任务由聚合层实时从业务表生成，不维护独立任务表；`dueAt` 只取业务里真实存在的截止日期（返修 `due_date`、校样发出 + 2 天、审稿人接受时选定的日期），其余类型没有就不给值，不按 SLA 编造；`sinceAt` 取进入当前状态的时刻，用于无截止任务的排序

### 5.2 Mock 待办

时间偏移以页面加载时刻为基准：

| # | 角色 | 类型 | 显示编号 | 标题 | 截止 |
|---|---|---|---|---|---|
| 1 | Author | Submit your revision | animals-2412 | Habitat Selection of Alpine Ungulates Under Seasonal Snow Cover | -2 天 |
| 2 | Author | Proofread and submit your manuscript | plants-1880 | Drought-Induced Changes in Leaf Wax Composition of Mediterranean Shrubs | +18 小时 |
| 3 | Author | Confirm the APC | foods-3157 | Encapsulation of Probiotics in Plant Protein Matrices | +10 天 |
| 4 | Author | Confirm co-authorship | coatings-3320 | Anticorrosive Coatings for Offshore Wind Structures | +14 天 |
| 5 | Reviewer | Respond to review invitation | molecules-4021 | Synthetic Routes to Fluorinated Heterocycles | +6 小时 |
| 6 | Reviewer | Submit your review | sensors-2765 | Low-Power Wireless Sensor Networks for Precision Agriculture | -1 天 |
| 7 | Academic Editor | Complete editorial pre-check | energies-3771 | Grid-Scale Storage Scheduling with Renewable Forecast Uncertainty | +36 小时 |
| 8 | Academic Editor | Make the first decision | mathematics-2288 | Stochastic Modeling of Epidemic Spread on Adaptive Networks | +12 天 |
| 9 | Academic Editor | Make the final decision | biomedicines-1546 | Targeted Delivery of siRNA Using Lipid Nanoparticles | -12 小时 |
| 10 | Academic Editor | Approve SI proposal | — | Plant Bioactives in Metabolic Health | 无 |
| 11 | Academic Editor | Add summary and keywords | — | Sustainable Aquaculture in Coastal Regions | +30 小时 |
| 12 | Academic Editor | Approve CfP mailing | — | Digital Twins for Smart Manufacturing | +20 天 |
| 13 | Academic Editor | Approve Topic proposal | — | Precision Nutrition in Ageing Populations | +3 天 |

统计结果：

- 总数：13
- 逾期：3（#1、#6、#9）
- 48 小时内：4（#5、#2、#11、#7）
- 普通：5（#13、#3、#8、#4、#12）
- 无截止：1（#10）
- 未来 7 天内到期：5（#5、#2、#11、#7、#13）

默认排序：

1. animals-2412（-2 天）
2. sensors-2765（-1 天）
3. biomedicines-1546（-12 小时）
4. molecules-4021（+6 小时）
5. plants-1880（+18 小时）
6. Sustainable Aquaculture in Coastal Regions（+30 小时）
7. energies-3771（+36 小时）
8. Precision Nutrition in Ageing Populations（+3 天）
9. foods-3157（+10 天）
10. mathematics-2288（+12 天）
11. coatings-3320（+14 天）
12. Digital Twins for Smart Manufacturing（+20 天）
13. Plant Bioactives in Metabolic Health（无截止）

### 5.3 Mock：My submissions

Recent submissions（仅 under processing，最多 3 条）：

| 角色 | 稿件号 | 标题 | 期刊 | 状态 |
|---|---|---|---|---|
| Author | animals-2599 | Movement Ecology of Reintroduced Ibex | Animals | Under review |
| Author | plants-2044 | Photosynthetic Plasticity in Urban Trees | Plants | Paper accepted |
| Author | nutrients-2871 | Dietary Fibre Intake and Gut Microbiome Diversity | Nutrients | Pending author revision |

- 状态文案直接取真实系统 `/user/my_manuscripts/status/under_processing` 作者端的值：`submission_status.description`，以及 `Under review` / `Pending editor decision` 两处作者端覆盖；不使用 `Accepted, in production`、`Revision requested` 这类自造文案
- `statusState` 只控制 `MTag` 配色，不参与业务状态

Overview（当前状态快照）：

| 状态 | 数量 |
|---|---|
| Incomplete submissions | 1 |
| Under processing | 3 |
| Published | 23 |
| Rejected / Withdrawn / Archived | 15 |

- Under processing 数量与 Recent submissions 条数一致（3）
- Under processing + Published + Rejected / Withdrawn / Archived = 41，与 Activity 的 Manuscripts submitted（All time）一致
- Incomplete submissions 是未完成投稿的表单，不计入 Submitted，所以总数比 41 多 1
- Reviewer / Academic Editor 不进入此区块；他们的完成记录只体现在 Activity 的统计里
- 不包含 Internal Editor
- 真实接口返回全部 under processing 稿件，由组件按更新时间倒序截取前三条

### 5.4 计数规则

- 截止状态统计的是**任务数**，不是唯一稿件数
- 同一稿件如果同时有两个不同动作，算两条任务
- `Next 7 days` 只计未来 7 天内到期的任务，不含已逾期和无截止时间的任务；与 `Overdue` 相加不等于总数是正常的
- 已完成的工作量只在队列下方的 Activity 汇总，不进入待办计数
- Reviewer / Academic Editor 完成后不会保留在 My submissions
- Under processing 按稿件数统计，不按任务数，且仅统计 Author
- Internal Editor 的任何数据都不进入以上计数

### 5.5 自适应行为

虽然是单一全角色演示用户，页面仍要按数据自适应：

- 某角色没有待办时，不显示该角色筛选标签和分布段
- 用户没有 Author 角色时，隐藏 My submissions 区块
- Author 有角色但 under processing 为 0 时，隐藏 Recent submissions，只保留 Overview（Under processing 显示 0）和 `Show all`
- 三个角色都没有待办时，显示队列空态
- 下方统计模块按角色可用性生成；自定义布局只包含当前可用模块，角色减少时对应设置自动丢弃
- 全部统计模块被隐藏时，显示 `All modules are hidden.` 和 `Customize` 入口
- 不显示空的 `Reviewer (0)`、`Academic Editor (0)` 之类分组

## 6. 交互与状态

### 6.1 组件状态

页面内只保留以下 UI 状态：

- `roleFilter`：`all` / `author` / `reviewer` / `academic_editor`
- `typeFilter`：`all` 或某个任务类型
- `timeFilter`：`all` / `overdue` / `next_7_days`
- `query`：搜索词

这些状态都只存在内存，刷新页面恢复默认：

- 角色 `All`
- 类型 `All task types`
- 时间 `All tasks`
- 搜索为空

### 6.2 不存在的状态

- 不记录任务完成状态
- 不把任务移出队列
- 不增加或减少计数
- 不写入 localStorage 或 sessionStorage
- 不修改 mock 数据

### 6.3 反馈

- 所有业务入口（任务行、最近投稿行、`Show all`）统一使用 `MToast`
- Toast 文案：`This is a prototype. The business page is not connected yet.`
- 不使用确认弹窗，因为没有任何真实操作会发生
- 不出现“成功”“已完成”一类会误导的反馈

## 7. 视觉规范

### 7.1 总体

- 浅色背景，白色内容面，1px 中性边框，4px 圆角
- 不使用渐变、大面积色块、重阴影
- 页面底色和文字色使用 `@mdpi-ui` token，不新增品牌色
- 主体内容放在白色面板里，四周保留外框的灰色边距；面板使用 4px 圆角，不加重阴影
- 内容区沿用现有 `susy-ds-content` 和 `v-3` 包裹，确保设计系统样式生效、SuSy 旧样式不污染组件

### 7.2 排版

| 元素 | 规格 |
|---|---|
| 页面标题 | 24px，semibold |
| 区块标题 | 16px，semibold |
| 截止状态按钮 | 13px，medium；计数等宽 |
| 列表标题 | 14px，medium |
| 元信息 | 12–13px，subtle |
| 按钮文字 | 13–14px |

- 行高使用设计系统默认值
- 数字使用 tabular numerals，避免宽度跳动

### 7.3 组件复用

**硬性规则**：所有可用 UI 元素必须优先使用已安装的 `@mdpi-ui/design-system` 5.0.0-alpha.1 组件，从该包导入，不自己重写按钮、标签、下拉、输入框、提示条、列表、表格、标题和文本样式。只有组件库确实没有对应能力时，才用原生元素或自定义布局，并在代码注释里写明原因。

UI 元素到组件的映射：

| UI 元素 | 组件 | 用法 |
|---|---|---|
| 页面标题、区块标题 | `MHeading` | `variant` 区分页面标题与区块标题；页面只用一个 `h1` |
| 正文、元信息、说明文字 | `MText` | `textStyle` 区分主文案与次要文案；不使用裸 `<p class="...">` 造排版 |
| 任务行、最近投稿行 | 容器 + `MIcon` | 行本身是布局容器和点击区域，不是按钮；最近投稿行复用任务行结构；图标用 `MIcon` |
| 主/次操作按钮 | `MButton` | `Clear filters` 用 `tertiary`，队列内把悬停下划线压到 1px |
| 截止状态筛选 | `MButton` | `secondary`，选中时用 `active` 并补品牌色描边和文字；计数写在按钮文案里 |
| 任务类型筛选 | `MSelect` | 带 `outlined`，选项由 `TASK_TYPES` 生成 |
| 纯图标按钮 | `MIconButton` | 必须传 `a11yText`；用于搜索清空等场景 |
| 角色、稿件状态标签 | `MTag` | 稿件状态用 `state` 的 `neutral` / `info` / `success` / `warning` / `error`；任务类型不再用标签，直接作为动作标题；紧急度不靠颜色单独表达 |
| 角色筛选 | `MChip` | 单选组，`modelValue` 绑定选中态，禁止用原生 radio 重造 |
| 任务类型筛选 | `MSelect` | `outlined`；任务类型加 `auto-width`、触发器 320px；禁止用原生 `<select>` |
| 队列搜索框 | `MInput` | `type="search"`，用 `right-icon` slot 放清空按钮 |
| My submissions 稿件列表 | 复用待办任务行的结构与样式 | 32px 描边图标 + 两行信息 + 右侧时间；整行可点，与任务队列保持一致 |
| 底部 IE 占位 | 普通容器 + `MHeading` / `MText` | 占位面板本身没有组件库对应样式，用中性边框面板包裹，内部文字仍走 `MHeading` / `MText` |
| 业务页待接入提示 | `MToast` | 全局只挂一个实例，文案统一 |
| 图标 | `MIcon` | `name` 用 Material Symbols 名称，不手写 `<i class="ms">` 之外的新图标方案 |

补充约束：

- 所有导入来自 `@mdpi-ui/design-system`，不从包内部路径深引，保证后续升级可用。
- 不复制组件库已有样式到本地 CSS；布局间距、栅格属于页面布局，可以用 Tailwind。
- 组件库没有对应能力的只有三处：任务条目的悬停/焦点状态和容器查询列数、截止状态按钮的选中态微调、自定义弹窗的行分隔线。这三处允许自定义，但内部文字、按钮、标签仍使用组件库组件。
- 组件库默认样式优先，不覆写 padding、圆角、字号；确需微调时只加最小 scoped 样式并注明原因。

### 7.4 颜色

- 逾期：设计系统的 error/danger 语义色
- 48 小时内：warning 语义色
- 普通：中性色
- 所有颜色状态都必须有文字说明

### 7.5 图标

使用 Material Symbols，通过 `MIcon` 或现有 `.ms` 图标：

- 筛选：`filter_list`、`search`、`close`
- 操作：`arrow_forward`、`open_in_new`
- 折叠：`keyboard_arrow_down`

不使用 emoji，不使用装饰性图标。

## 8. 响应式与可访问性

### 8.1 响应式

| 宽度 | 行为 |
|---|---|
| ≥1024px | 单列：队列整宽，统计模块依次在下方整宽排列；截止状态按钮和标题同行；任务行始终单列 |
| 640–1023px | 队列整宽；截止状态按钮和筛选控件换行；任务行单列 |
| <640px | 任务行单列；统计模块的数值从横排改为纵向堆叠；标题截断，截止日期保留 |

- 任务行不随宽度改变列数：队列内容在窄屏靠截断标题保持一行结构

- 1024、1280、1440 宽度下不能出现横向滚动
- 长标题、长期刊名、长 Section 必须截断或换行，不能撑破容器
- 侧栏收起/展开后，内容区宽度变化不能导致布局错位
- 展开状态下侧栏右缘可拖拽调整宽度，范围 200–400px（默认 254px）；收起时恢复 60px 并隐藏拖拽条；键盘方向键 / Home / End 可调整；宽度写入 `localStorage`（`susy-left-menu-width`）并在刷新后恢复

### 8.2 可访问性

- 页面只有一个 `h1`：`Dashboard`
- 各区块使用 `h2`
- 截止状态按钮使用 `aria-pressed`，整组有 `role="group"` 和可读标签
- 角色筛选标签使用 `aria-pressed`
- 所有图标按钮有 `aria-label`
- 截止时间使用 `<time datetime="...">`
- Toast 使用 `aria-live="polite"`
- 键盘可完成筛选、触发展开/折叠和业务入口
- 焦点样式使用设计系统默认值，不手动去掉 outline
- 颜色对比度满足正文和状态文字可读
- 尊重 `prefers-reduced-motion`；本页只有 Toast 和折叠的轻量过渡

## 9. 技术落点

### 9.1 路由

- `/` → `DashboardView`
- 删除不再使用的 `HomeView` 及其路由引用
- `/components` 保持原样
- 旧的 `/design-system`、`/overview` 等重定向保持原样
- 未知路径继续回主页，现在主页是 dashboard

### 9.2 文件

```text
src/
├── views/
│   └── DashboardView.vue
├── components/
│   └── dashboard/
│       ├── ProfileCard.vue
│       ├── ActivitySummary.vue
│       ├── MetricCards.vue
│       ├── BoardLinks.vue
│       ├── TaskQueue.vue
│       ├── TaskRowItem.vue
│       ├── StatusOverviewSection.vue
│       ├── CollectionPanel.vue
│       ├── TopicPanel.vue
│       ├── CertificatesPanel.vue
│       ├── ResourcesPanel.vue
│       ├── RailPanel.vue
│       ├── DashboardCustomizeModal.vue
│       └── LegacyInternalEditorSection.vue
├── data/
│   └── dashboard.js
└── utils/
    └── taskPriority.js
```

职责：

- `DashboardView.vue`：页面骨架、筛选与自定义状态、组合各区块
- `ProfileCard.vue`：身份板块，展示姓名、邮箱、机构、国家、ORCID，右侧动作由插槽传入
- `ActivitySummary.vue`：Activity 标题、时间维度下拉、指标卡片网格
- `MetricCards.vue`：状态计数卡片，统一用 Activity 的 Style 4（标签左、数值右、四周描边），My submissions / Review / 期刊管理 / 特刊 / Topic 共用；按宽度自动换行，每个计数可点，悬停 / focus 与 Activity 卡片一致，原型内只弹提示
- `BoardLinks.vue`：Boards 区的四张无数字外链卡片，按 kind 渲染线稿图形（名录 / 阶梯 / 特刊封面 / 审稿圆环），整卡新窗口打开 mdpi.com 公开页；按模块宽度容器查询 4 / 2 / 1 列，支持 focus 与 reduced-motion
- `TaskQueue.vue`：队列头部、截止状态、筛选、结果计数、任务行列表
- `TaskRowItem.vue`：单条任务的行展示、整行点击与悬停
- `StatusOverviewSection.vue`：状态概览 + 可选明细面板，My submissions 和 Review 共用；明细最多三条，Review 只传计数不传明细
- `CollectionPanel.vue`：特刊 / Collection 的独立管理面板，状态数字 + 最多三条进行中条目；行内区分类型、期刊、截止日期和投稿进度，特刊用期刊刊标
- `TopicPanel.vue`：Topic 的独立管理面板，复用 `MetricCards` 展示计数，卡片结构单独维护（标题 + 标签 + Journals 刊标 / 刊名 + 投稿数据）
- `CertificatesPanel.vue`：证书入口面板，卡片网格展示证书名称与跳转入口；只提供入口，不处理生成和下载
- `ResourcesPanel.vue`：按角色分组的资源列表面板，区分查看和下载入口；只提供链接，不做资源管理
- `LegacyInternalEditorSection.vue`：底部占位
- `dashboard.js`：任务、最近投稿、稿件 / 审稿 / 特刊 / Topic 状态总览、角色和类型文案
- `taskPriority.js`：优先级判定、排序、筛选、相对时间文案

### 9.3 数据与时间

- Mock 时间在模块加载时按 `new Date()` 加偏移生成
- 相对时间文案在渲染时计算
- 不引入日期库，使用原生 `Date` 和 `Intl.DateTimeFormat`
- 页面打开后不设定时器自动刷新“现在”；刷新页面会重新生成 mock 时间
- 不写死 2026 年日期，避免几个月后原型显示错误

### 9.4 复用与隔离

- **组件来源约定**：页面内所有按钮、标签、下拉、输入框、列表、卡片、标题、文本、提示条和图标一律使用 `@mdpi-ui/design-system` 5.0.0-alpha.1 的现成组件，从包入口统一导入
- **禁止重造**：不得用原生 `<select>`、原生 `<input>`、`<button class="...">`、裸 `<ul>/<li>`、手写 toast 容器替代 `MSelect`、`MInput`、`MButton`、`MList`/`MListItem`、`MToast`
- **例外需说明**：仅任务条目状态、容器查询列数、截止状态按钮选中态和弹窗分隔线这几处自定义，原因是对应能力组件库没有或需要跟随容器宽度；实现时在组件顶部注明
- 保留现有 SuSy header、sidebar、footer 和全局搜索；侧栏在 Dashboard 页显示 Dashboard（当前页，沿用 SuSy 菜单选中样式）和 Components 两个入口
- 保留 `v-3` 标记和 `susy-frame.css` 的样式隔离
- 不修改 `public/build/*` 的 SuSy 样式
- 不新增 npm 依赖
- 使用 Tailwind 和设计系统 token，不写一套独立的设计变量

### 9.5 页面标题与文档

- `index.html` 的 `<title>` 改为 `SuSy Dashboard`
- README 增加 dashboard 的范围、mock 数据、筛选/排序规则、已知限制
- README 明确 Internal Editor 只是占位，没有实现

### 9.6 构建

- `npm run build` 必须通过
- `dist/` 产物随源码更新
- 本 spec 不包含部署；是否发布到 Cloudflare 由后续单独确认

## 10. 边界与空状态

### 10.1 空状态

| 场景 | 表现 |
|---|---|
| 队列整体为空 | `You're all caught up`，不放按钮 |
| 筛选后无结果 | `No tasks match your filters` + `Clear filters` |
| Author 无 under processing 稿件 | 隐藏 Recent submissions，只显示 Overview（Under processing 为 0）和 `Show all` |
| 用户没有 Author 角色 | 隐藏 My submissions 区块 |
| 搜索无结果 | 同筛选空态，不显示全局空态 |

### 10.2 数据边界

- `dueAt` 为空：日期列留空，不显示占位文案；截止状态选 `Overdue`/`Next 7 days` 时不显示
- `section` 为空：省略 Section 段和分隔符
- 标题超长：最多两行，省略号，`title` 保留全文
- 期刊名超长：单行截断，`title` 保留全文
- 截止时间刚好等于当前时间：算逾期
- 截止时间在 48 小时整：算 48 小时内
- 任务类型或角色未知：不渲染该条，开发环境 `console.warn`，避免空白行
- 搜索词含空格：先 trim；只含空格视为空
- 搜索词含连字符：同时匹配去连字符的稿件号
- Recent submissions 数据为空数组：不报错，整块隐藏，不显示空态

### 10.3 两个搜索框

页面有两个搜索入口：

- 顶栏 SuSy Global Search：全局搜索，保持现状，不接 dashboard 数据
- 队列搜索：只筛当前待办列表，占位符 `Search tasks...`

两者必须在视觉和文案上区分，避免用户以为顶栏搜索会筛 dashboard。

## 11. 验收标准

### 11.1 数据与排序

- `/` 显示 13 条待办，队列标题行显示 `All tasks 13 / Overdue 2 / Next 7 days 1`；队列下方 `My submissions` 显示 Recent submissions 3 条与 Overview 四状态数字
- Activity 右上角为 `This month` / `This year` / `All time` 下拉，默认 `This year`；切换后所有指标同时换成该时间维度的 mock 值，时间维度不影响待办队列的筛选和计数
- Activity 按业务分成三条横向区块，不显示分组标题；固定使用 `04 Offset print`，指标按角色显隐且当前时间维度下 0 值不展示；悬停卡片浮出 ECharts 趋势图。默认 `This year` 下可见 15 张：Manuscripts submitted 9、Published 5、Reviews 26、Guest-edited Special Issues 2、Guest-edited Topics 1、Decisions 12、First Decision 8、Final Decision 4、Ethics Issues handled 1、Oversee Special Issues 3、Oversee Topics 1、Special Issue First Approvals 4、Topic First Approvals 2、Journal Award Committees 1、Travel Grant (CHF) 1,800；Journal Awards received 为 0 不展示。切到 `This month` / `All time` 时按对应 mock 值重新过滤 0 值，例如 Submitted 分别为 2 / 41、Reviews 分别为 3 / 154
- 默认顺序为：animals-2412、sensors-2765、plants-1880、Digital Twins for Smart Manufacturing、mathematics-2288、Plant Bioactives in Metabolic Health、coatings-3320、biomedicines-1546、foods-3157、Sustainable Aquaculture in Coastal Regions、energies-3771、Precision Nutrition in Ageing Populations、molecules-4021
- 每条任务第一行是动词开头的动作文案，不出现任务类型标签
- 队列是一条连续的列表，不出现 Overdue / Due soon / Later / No due date 分组标题
- 日期列显示 `Due 2 Dec 2026` 这类带前缀和年份的裸日期，不在行内写 `Overdue ·` / `Due soon ·` 前缀，紧急度只由日期颜色表达
- 逾期日期红色，48 小时内日期琥珀色，其余日期中性色
- 无截止任务的日期列留空，不显示 `No due date` 或等待时长，仍然正常出现在队列里，不单独成组；无截止任务之间按进入队列时间从久到近排列
- 任务行内不显示角色，也没有 `Go to process` 按钮
- Recent submissions 最多显示 3 条，仅 Author，不出现 Reviewer / Academic Editor 分组；Overview 显示 Incomplete 1、Under processing 3、Published 23、Rejected / Withdrawn / Archived 15

### 11.2 筛选

- 角色 `Author` → 4 条
- 角色 `Reviewer` → 2 条
- 角色 `Academic Editor` → 7 条
- 类型 `Submit your review` → 1 条
- 时间 `Overdue` → 2 条
- 时间 `Next 7 days` → 1 条
- 组合 `Reviewer + Overdue` → 1 条（sensors-2765）
- 搜索 `2412` → 1 条（animals-2412）
- 搜索 `plants` → 1 条（plants-1880，My submissions 里的 plants-2044 不出现）
- 清空筛选后恢复 13 条命中、默认显示前 5 条
- 筛选无结果显示专用空态
- 队列默认显示前 5 条，底部显示 `Show more`；点击后 13 条全部显示，按钮变为 `Show less`，两个标签字号、字重一致
- 任务行副行先显示主体标签：稿件编号（等宽）/ `SPECIAL ISSUE` / `TOPIC`，再显示标题
- 命中条数不超过 5 条时（如搜索 `plants`）不显示 `Show more` 按钮
- 展开后修改任一筛选条件，队列回到收起态
- 每行图标按角色对应真实 SuSy 左侧菜单组：Author `upload_file`、Reviewer `rate_review`、Academic Editor `school`

### 11.3 交互

- 队列只有行列表一种展示，不提供视图切换
- 切换筛选、搜索、角色选择后，行内容实时更新
- 点击任务行、最近投稿行、`Show all` 只出现待接入 Toast
- Activity 的数值不随角色 Chip 变化
- 点击 Overdue 按钮后截止筛选变为 `Overdue`，队列显示 2 条，按钮进入选中态
- 点击 All tasks 按钮后只清空截止条件，角色 / 类型 / 搜索保持不变
- 选择角色后，三个截止按钮的计数按当前角色重新计算，不出现“计数与结果不符”
- 点击 `Clear filters` 后所有筛选恢复默认，队列恢复 13 条命中并回到收起态
- 点击 Activity 任一项只弹待接入提示，不跳转、不改变页面数据
- Toast 出现后，队列条数、排序、计数都不变化
- Reviewer / Academic Editor 完成后不出现在 My submissions；Recent submissions 只有 Author 的 under processing 稿件
- 底部 Internal Editor 占位无按钮、无表格、无折叠

### 11.4 布局与回归

- Profile 板块显示姓名、邮箱、机构、国家和 ORCID，不显示角色列表
- 单列布局：队列整宽，统计模块依次在队列下方整宽排列，不出现左右分栏
- 白底容器内实际内容最宽 1250px：1920 下左右各约 195px 白边，1440 下约 50px，窄屏不少于 20px
- 1440 下队列整宽约 950px，任务行始终单列，标题单行截断，截止日期贴右
- 统计模块宽屏为「标题 + 入口」同一行、数值横排；窄于 640px 时数值纵向堆叠
- 自定义弹窗可开关模块、上下移动、恢复默认；隐藏的模块在关闭弹窗后立即消失
- 自定义设置在刷新后保留；`Reset to default` 后所有默认模块全部恢复
- 队列和 Internal Editor 不出现在自定义列表中，无法被移动或隐藏
- 1440、1280、1024 宽度无横向滚动
- 1024 以下顶栏和侧栏隐藏，内容单列可用
- 侧栏拖拽条可将宽度限制在 200–400px，收起后恢复 60px，刷新后宽度保持
- `/components` 仍可访问，组件目录和外框交互不回归
- 顶栏全局搜索、About/Account 下拉不回归
- 页面无控制台错误
- `npm run build` 通过
- README 与实现一致

### 11.5 组件一致性

- dashboard 相关文件里，按钮、标签、筛选下拉、搜索框、标题、文本、图标和 toast 全部从 `@mdpi-ui/design-system` 导入，没有本地重造的同类组件
- 页面内不出现裸 `<select>`、裸 `<input type="search">`、手写按钮样式或手写 toast
- `Clear filters` 是 `MButton`；任务行和最近投稿行的点击区域只是容器事件，不是按钮
- 角色筛选是 `MChip`，任务类型筛选是 `MSelect`，截止状态是 `MButton`，搜索是 `MInput`
- 稿件状态是 `MTag`；待办条目不使用类型标签
- 自定义弹窗复用 `MModal`、`MSwitch`、`MIconButton`、`MButton`，没有手写弹窗或开关
- 自定义样式的范围仅限截止状态按钮选中态、任务条目悬停/焦点状态、容器查询列数和弹窗行分隔线
- 组件 props 与已安装版本的 API 一致，`MIconButton` 都带 `a11yText`

## 12. 风险与未接入项

1. **真实数据缺字段**：现系统没有统一的截止时间和任务类型字段。核对 13 类任务后，只有返修、校样、审稿 3 类有可用截止日期，其余 10 类只有邀请时间和提醒邮件。生产接入时由聚合层按「角色 + 动作 + 主体」从各业务表生成任务：有截止日期的取字段，没有的留空，不参与逾期统计；`sinceAt` 只用于排序。这会导致生产环境里多数任务没有截止日期，`Overdue / Next 7 days` 的覆盖范围有限，是当前数据模型的上限，不是原型缺陷。
2. **任务数不等于稿件数**：多角色下同一稿件可能产生多条任务，截止状态计数按任务数统计，界面文案需要持续明确这一点。
3. **单一全角色演示偏拥挤**：真实用户通常只有 0–3 条待办。当前 mock 是压力场景，空状态必须同样可用。
4. **Internal Editor 占位不是交付**：底部只是占位，不代表 IE 区域已经实现或改造。汇报时需要明确“原区域不动，后续原样接入”。
5. **原型不产生真实结果**：所有业务入口只提示待接入，不能用本原型验收业务闭环。
6. **侧栏仍暴露 Components**：模板侧栏在 dashboard 页面仍显示 Components 入口，汇报时可能暴露组件模板属性。按当前决定保留；如需要，可后续加 demo-only 标记或临时隐藏。
7. **两个搜索框**：顶栏全局搜索和队列搜索并存，必须在文案上区分，否则用户会误以为顶栏搜索会筛 dashboard。
8. **视觉不统一**：底部 IE 占位使用新设计系统样式，只为占位；将来接入原版 IE 表格后，页面底部会与新 dashboard 风格不一致，这是“不改动原区域”的预期结果。
9. **自定义只存本地**：本版布局偏好写 `localStorage`，换设备或清缓存后恢复默认；生产接入需要用户级服务端存储和默认布局管理。本版刻意不做自由拖拽和跨列布局，避免响应式空洞、触屏拖拽和键盘可达性问题。

## 13. 交付物

- 本 spec
- 实现计划（下一步）
- `susy-9728` 的 dashboard 页面与 mock 数据
- 更新后的 README
- 通过 `npm run build` 的 `dist/`

本 spec 不包含 Cloudflare 部署；部署需要单独确认。
