// Dashboard 原型数据：时间是相对页面加载时刻的偏移，避免原型过几个月就过期。
// 全部为 mock，不接任何接口。

const HOUR = 60 * 60 * 1000

export const mockNow = new Date()

function offsetHours(hours) {
  return new Date(mockNow.getTime() + hours * HOUR).toISOString()
}

export const ROLES = {
  author: { label: 'Author' },
  reviewer: { label: 'Reviewer' },
  academic_editor: { label: 'Academic Editor' },
  // 管理类角色不进待办队列，只控制右栏管理入口是否出现
  editor_in_chief: { label: 'Editor-in-Chief' },
  section_editor_in_chief: { label: 'Section Editor-in-Chief' },
  guest_editor: { label: 'Guest Editor' },
  // 真实系统没有全局 topic_editor 角色，身份记在 MultidisciplinaryTopicBoardRel 上，
  // 原型用一个角色位表达「至少管理一个 Topic」
  topic_editor: { label: 'Topic Editor' },
  subject_editor: { label: 'Subject Editor' },
  english_editor: { label: 'English Editor' },
}

// 待办队列的角色筛选只列这三类编辑角色，管理类角色没有待办动作
export const ROLE_ORDER = ['author', 'reviewer', 'academic_editor']

// 演示账号。姓名、机构、ORCID 取自真实 SuSy 用户表里存在的字段。
// ORCID 用公开的示例号，避免指向真实学者。
export const CURRENT_USER = {
  firstName: 'Susy',
  lastName: 'Goodgood',
  title: 'Dr.',
  email: 'susygoodgood@mdpi.com',
  department: 'Department of Ecology',
  organization: 'University of Zurich',
  country: 'Switzerland',
  orcid: '0000-0002-1825-0097',
}

// 演示账号拥有的角色。没有的角色，对应指标和右栏入口都不出现。
// 原型账号同时持有管理角色，方便一次看全所有板块；真实账号很少同时是主编和客编
export const CURRENT_USER_ROLES = [
  'author',
  'reviewer',
  'academic_editor',
  'editor_in_chief',
  'section_editor_in_chief',
  'guest_editor',
  'topic_editor',
  // 证书演示补齐资格，让 Subject Editor 和 English Editor 的入口也能一次看全
  'subject_editor',
  'english_editor',
]

// key 采用「主体类型.动作」，SI 与 Topic 都有 first_approval，靠前缀区分。
// label 写成用户要执行的动作，直接作为任务行的第一行。
export const TASK_TYPES = {
  'manuscript.co_author_confirmation': { label: 'Confirm co-authorship', role: 'author' },
  'manuscript.apc_confirmation': { label: 'Confirm the APC', role: 'author' },
  'manuscript.pending_revision': { label: 'Submit your revision', role: 'author' },
  'manuscript.proofreading': { label: 'Proofread and submit your manuscript', role: 'author' },
  'manuscript.editorial_pre_check': { label: 'Complete editorial pre-check', role: 'academic_editor' },
  'manuscript.first_decision': { label: 'Make the first decision', role: 'academic_editor' },
  'manuscript.final_decision': { label: 'Make the final decision', role: 'academic_editor' },
  'manuscript.review_invitation': { label: 'Respond to review invitation', role: 'reviewer' },
  'manuscript.review_in_progress': { label: 'Submit your review', role: 'reviewer' },
  'special_issue.first_approval': { label: 'Approve SI proposal', role: 'academic_editor' },
  'special_issue.pending_summary_keywords': { label: 'Add summary and keywords', role: 'academic_editor' },
  'special_issue.cfp_mailing_list_approval': { label: 'Approve CfP mailing', role: 'academic_editor' },
  'topic.first_approval': { label: 'Approve Topic proposal', role: 'academic_editor' },
}

// 待办任务：id 为「主体类型:主体编号:动作」，url 指向业务处理页。
// code 只放对外可读的编号：稿件用 hash。特刊/Topic 的 name_system 是内部标识，
// 不用于对外展示，留空；它们的名称本身已足够识别。
// dueAt 只给真实业务里有截止日期的 3 类任务：返修（revision.due_date）、
// 校样（校样发出 + 2 天）、审稿（审稿人接受时选定的日期）。任务行只显示 dueAt，没有就留空。
// 其余 10 类只有邀请时间和提醒邮件，sinceAt 记录进入队列的时刻，仅用于把无截止任务按等待时间排序。
// 13 条正好覆盖 13 种任务类型，方便原型上一眼看到全部形态。
export const tasks = [
  {
    id: 'manuscript:animals-2412:pending_revision',
    type: 'manuscript.pending_revision',
    role: 'author',
    code: 'animals-2412',
    title: 'Habitat Selection of Alpine Ungulates Under Seasonal Snow Cover',
    dueAt: offsetHours(-48),
    sinceAt: offsetHours(-120),
    url: '/manuscript/animals-2412/revision',
  },
  {
    id: 'manuscript:plants-1880:proofreading',
    type: 'manuscript.proofreading',
    role: 'author',
    code: 'plants-1880',
    title: 'Drought-Induced Changes in Leaf Wax Composition of Mediterranean Shrubs',
    dueAt: offsetHours(18),
    sinceAt: offsetHours(-30),
    url: '/manuscript/plants-1880/proofreading',
  },
  {
    id: 'manuscript:foods-3157:apc_confirmation',
    type: 'manuscript.apc_confirmation',
    role: 'author',
    code: 'foods-3157',
    title: 'Encapsulation of Probiotics in Plant Protein Matrices',
    sinceAt: offsetHours(-72),
    url: '/manuscript/foods-3157/apc-confirmation',
  },
  {
    id: 'manuscript:coatings-3320:co_author_confirmation',
    type: 'manuscript.co_author_confirmation',
    role: 'author',
    code: 'coatings-3320',
    title: 'Anticorrosive Coatings for Offshore Wind Structures',
    sinceAt: offsetHours(-120),
    url: '/manuscript/coatings-3320/co-author-confirmation',
  },
  {
    id: 'manuscript:molecules-4021:review_invitation',
    type: 'manuscript.review_invitation',
    role: 'reviewer',
    code: 'molecules-4021',
    title: 'Synthetic Routes to Fluorinated Heterocycles',
    sinceAt: offsetHours(-20),
    url: '/manuscript/molecules-4021/review/invitation',
  },
  {
    id: 'manuscript:sensors-2765:review_in_progress',
    type: 'manuscript.review_in_progress',
    role: 'reviewer',
    code: 'sensors-2765',
    title: 'Low-Power Wireless Sensor Networks for Precision Agriculture',
    dueAt: offsetHours(-24),
    sinceAt: offsetHours(-168),
    url: '/manuscript/sensors-2765/review',
  },
  {
    id: 'manuscript:energies-3771:editorial_pre_check',
    type: 'manuscript.editorial_pre_check',
    role: 'academic_editor',
    code: 'energies-3771',
    title: 'Grid-Scale Storage Scheduling with Renewable Forecast Uncertainty',
    sinceAt: offsetHours(-45),
    url: '/manuscript/energies-3771/editorial-check',
  },
  {
    id: 'manuscript:mathematics-2288:first_decision',
    type: 'manuscript.first_decision',
    role: 'academic_editor',
    code: 'mathematics-2288',
    title: 'Stochastic Modeling of Epidemic Spread on Adaptive Networks',
    sinceAt: offsetHours(-200),
    url: '/manuscript/mathematics-2288/first-decision',
  },
  {
    id: 'manuscript:biomedicines-1546:final_decision',
    type: 'manuscript.final_decision',
    role: 'academic_editor',
    code: 'biomedicines-1546',
    title: 'Targeted Delivery of siRNA Using Lipid Nanoparticles',
    sinceAt: offsetHours(-96),
    url: '/manuscript/biomedicines-1546/final-decision',
  },
  {
    id: 'special_issue:si-8891:first_approval',
    type: 'special_issue.first_approval',
    role: 'academic_editor',
    code: null,
    title: 'Plant Bioactives in Metabolic Health',
    sinceAt: offsetHours(-168),
    url: '/special-issue/si-8891/approval',
  },
  {
    id: 'special_issue:si-9034:pending_summary_keywords',
    type: 'special_issue.pending_summary_keywords',
    role: 'academic_editor',
    code: null,
    title: 'Sustainable Aquaculture in Coastal Regions',
    sinceAt: offsetHours(-50),
    url: '/special-issue/si-9034/summary',
  },
  {
    id: 'special_issue:si-9210:cfp_mailing_list_approval',
    type: 'special_issue.cfp_mailing_list_approval',
    role: 'academic_editor',
    code: null,
    title: 'Digital Twins for Smart Manufacturing',
    sinceAt: offsetHours(-240),
    url: '/special-issue/si-9210/cfp',
  },
  {
    id: 'topic:topic-4412:first_approval',
    type: 'topic.first_approval',
    role: 'academic_editor',
    code: null,
    title: 'Precision Nutrition in Ageing Populations',
    sinceAt: offsetHours(-30),
    url: '/topic/topic-4412/approval',
  },
]

// My submissions 的状态文案必须与 /user/my_manuscripts/status/under_processing 一致。
// 作者端展示 submission_status.description；Under review 和 Pending editor decision 是
// SubmissionManuscriptState::getStatusDescriptionForAuthor() 里的覆盖文案，这里照抄真实值。
// statusState 只控制 MTag 配色，不改变文案。
export const MY_MANUSCRIPT_STATUS = {
  underReview: { status: 'Under review', statusState: 'info' },
  paperAccepted: { status: 'Paper accepted', statusState: 'success' },
  pendingAuthorRevision: { status: 'Pending author revision', statusState: 'warning' },
}

// 仅 Author：处于 under processing（已投稿、未发表、未拒稿）的稿件。
// 数组已按投稿时间倒序，原型不展示时间字段；真实接口返回全部，由组件截取前三条。
export const recentSubmissions = [
  {
    id: 'submission-1',
    manuscriptId: 'animals-2599',
    title: 'Movement Ecology of Reintroduced Ibex',
    journal: 'Animals',
    logo: '/assets/journals/animals.png',
    ...MY_MANUSCRIPT_STATUS.underReview,
  },
  {
    id: 'submission-2',
    manuscriptId: 'plants-2044',
    title: 'Photosynthetic Plasticity in Urban Trees',
    journal: 'Plants',
    logo: '/assets/journals/plants.png',
    ...MY_MANUSCRIPT_STATUS.paperAccepted,
  },
  {
    id: 'submission-3',
    manuscriptId: 'nutrients-2871',
    title: 'Dietary Fibre Intake and Gut Microbiome Diversity',
    journal: 'Nutrients',
    logo: '/assets/journals/nutrients.png',
    ...MY_MANUSCRIPT_STATUS.pendingAuthorRevision,
  },
]

// My submissions 的状态总览。四个数字是当前状态快照，不随时间维度变化。
// Under processing + Published + Rejected/Withdrawn/Archived = Activity 的 Manuscripts submitted（41），
// Incomplete 是尚未完成投稿的表单，不在 Submitted 口径内，所以单独加 1。
export const SUBMISSION_OVERVIEW = [
  { id: 'incomplete', label: 'Incomplete submissions', value: 1 },
  { id: 'under-processing', label: 'Under processing', value: 3 },
  { id: 'published', label: 'Published', value: 23 },
  { id: 'closed', label: 'Rejected / Withdrawn / Archived', value: 15 },
]

export const ACTIVITY_RANGES = [
  { label: 'This month', value: 'month' },
  { label: 'This year', value: 'year' },
  { label: 'All time', value: 'all' },
]

// Activity 数据按业务分三栏展示；名称沿用 SuSy 现有菜单和页面的叫法：
// Submitted Manuscripts、Published、Reviews、Decisions、First/Final Decision、
// Oversee Special Issue/Topics、First Approval、Ethics Issue、Journal Award Committee、
// Journal Awards、Travel Grant。
// 每个指标给 month / year / all 三个时间维度的示例值；真实系统里哪些指标能按时间切，
// 以及取数口径，见 docs/activity-data-sources.md。
// 每项的 roles 为空表示不按身份隐藏；整栏没有可见指标时不渲染。
export const ACTIVITY_COLUMNS = [
  {
    id: 'author-reviewer',
    title: 'Author & Reviewer',
    items: [
      {
        roles: ['author'],
        label: 'Manuscripts submitted',
        values: { month: 2, year: 9, all: 41 },
        trend: [1, 1, 2, 1, 2, 2],
        url: '#submitted-manuscripts',
      },
      {
        roles: ['author'],
        label: 'Published',
        values: { month: 1, year: 5, all: 23 },
        trend: [0, 1, 1, 1, 1, 1],
        url: '#published-manuscripts',
      },
      {
        roles: ['reviewer'],
        label: 'Reviews',
        values: { month: 3, year: 26, all: 154 },
        trend: [3, 2, 4, 3, 5, 3],
        url: '#reviews',
      },
      {
        roles: [],
        label: 'Journal Awards received',
        values: { month: 0, year: 0, all: 1 },
        trend: [0, 0, 0, 0, 0, 0],
        url: '#journal-awards',
      },
    ],
  },
  {
    id: 'academic-editor',
    title: 'Academic Editor',
    items: [
      {
        roles: ['academic_editor'],
        label: 'Decisions',
        values: { month: 2, year: 12, all: 68 },
        trend: [1, 2, 1, 2, 2, 2],
        url: '#decisions',
      },
      {
        roles: ['academic_editor'],
        label: 'First Decision',
        values: { month: 1, year: 8, all: 45 },
        trend: [1, 1, 1, 1, 2, 1],
        url: '#first-decision',
      },
      {
        roles: ['academic_editor'],
        label: 'Final Decision',
        values: { month: 1, year: 4, all: 23 },
        trend: [0, 1, 0, 1, 1, 1],
        url: '#final-decision',
      },
      {
        roles: ['academic_editor'],
        label: 'Ethics Issues handled',
        values: { month: 0, year: 1, all: 4 },
        trend: [0, 0, 0, 1, 0, 0],
        url: '#ethics-issues',
      },
      {
        roles: ['academic_editor'],
        label: 'Oversee Special Issues',
        values: { month: 1, year: 3, all: 6 },
        trend: [0, 0, 1, 0, 1, 1],
        url: '#oversee-special-issues',
      },
      {
        roles: ['academic_editor'],
        label: 'Oversee Topics',
        values: { month: 0, year: 1, all: 3 },
        trend: [0, 0, 1, 0, 0, 0],
        url: '#oversee-topics',
      },
      {
        roles: ['academic_editor'],
        label: 'Special Issue First Approvals',
        values: { month: 1, year: 4, all: 9 },
        trend: [0, 1, 0, 1, 1, 1],
        url: '#si-first-approvals',
      },
      {
        roles: ['academic_editor'],
        label: 'Topic First Approvals',
        values: { month: 0, year: 2, all: 4 },
        trend: [0, 0, 1, 0, 1, 0],
        url: '#topic-first-approvals',
      },
      {
        roles: [],
        label: 'Journal Award Committees',
        values: { month: 0, year: 1, all: 2 },
        trend: [0, 0, 0, 1, 0, 0],
        url: '#award-committees',
      },
      // Travel Grant 是金额，按财务年度取，按月没有意义；写法直接带千分位，避免和计数混排；趋势图按年度展示
      {
        roles: [],
        label: 'Travel Grant (CHF)',
        values: { month: 0, year: '1,800', all: '1,800' },
        trend: [0, 0, 0, 0, 1800],
        trendUnit: 'year',
        trendType: 'bar',
        url: '#travel-grant',
      },
    ],
  },
  {
    id: 'guest-topic-editor',
    title: 'Guest Editor & Topic Editor',
    items: [
      {
        roles: ['guest_editor'],
        label: 'Guest-edited Special Issues',
        values: { month: 1, year: 2, all: 3 },
        trend: [0, 0, 0, 0, 1, 1],
        url: '#guest-editor-special-issues',
      },
      {
        roles: ['guest_editor', 'topic_editor'],
        label: 'Guest-edited Topics',
        values: { month: 0, year: 1, all: 1 },
        trend: [0, 0, 0, 1, 0, 0],
        url: '#guest-editor-topics',
      },
    ],
  },
]

// 三格与真实审稿页的 tab 一一对应：
// Pending = invited + accepted + second review，并排除稿件已拒稿/发表/撤稿的记录；
// Finished = 已提交审稿意见；Declined = 已拒绝邀请。
// Pending 由队列里的 Reviewer 任务算出，和队列同源；Finished 与 Activity 的 Reviews 全时一致。
export const REVIEW_OVERVIEW = [
  {
    id: 'pending',
    label: 'Pending',
    value: tasks.filter((task) => task.role === 'reviewer').length,
  },
  { id: 'finished', label: 'Finished', value: 154 },
  { id: 'declined', label: 'Declined', value: 6 },
]

// 近期已完成的审稿：展示最近审过的稿件及其后续状态，
// 包括审后最终发表的稿件，以及审稿意见已交、稿件仍在处理中的条目；
// 与队列里的待办审稿邀请 / 进行中审稿不重复。
export const recentReviews = [
  {
    id: 'review-1',
    manuscriptId: 'animals-2610',
    title: 'Acoustic Monitoring of Pollinator Activity in Urban Gardens',
    journal: 'Animals',
    logo: '/assets/journals/animals.png',
    status: 'Published',
    statusState: 'success',
  },
  {
    id: 'review-2',
    manuscriptId: 'sensors-2548',
    title: 'Graph Learning for Anomaly Detection in Industrial IoT',
    journal: 'Sensors',
    logo: '/assets/journals/sensors.png',
    status: 'Published',
    statusState: 'success',
  },
  {
    id: 'review-3',
    manuscriptId: 'electronics-3287',
    title: 'Thermal Comfort Modelling in Retrofitted Heritage Buildings',
    journal: 'Electronics',
    logo: '/assets/journals/electronics.png',
    status: 'Under review',
    statusState: 'info',
  },
]

// 右栏管理入口：一块只对持有对应角色的用户出现。
// 期刊管理对应 /external-editor/journal/{name_system}，数字就是页面顶部的五个状态 tab，
// 只统计已提交及之后的稿件，与作者端 My submissions 的口径不同。
// 一个账号可以同时管理多本期刊（编委角色按期刊分别授予），所以模块内提供期刊切换。
// 不带 Section 维度：栏目主编打开同一本期刊看到的是整刊，系统里也没有独立的栏目后台。
// 这里的数字是期刊工作量概览，和待办队列的口径不同（队列只放需要本人动作的条目）
// 编委群体只做外链入口，不在 SuSy 里维护名单，也不显示人数：
// SuSy 没有准确实时的人数口径，数字容易误导，统一跳到 mdpi.com 对应公开页查看。
// kind 决定卡片图形母题，meta 是一句英文说明。
function journalBoards(nameSystem) {
  const base = `https://www.mdpi.com/journal/${nameSystem}`
  return [
    {
      id: 'editorial-board',
      kind: 'editorial',
      label: 'Editorial Board',
      meta: 'Journal editorial board members',
      href: `${base}/editors`,
    },
    {
      id: 'early-career-board',
      kind: 'early-career',
      label: 'Early Career Editorial Board',
      meta: 'Early career researchers on the board',
      href: `${base}/early-career-editors`,
    },
    {
      id: 'guest-editors',
      kind: 'guest',
      label: 'Guest Editors',
      meta: 'Editors of open special issues',
      href: `${base}/guest_editors`,
    },
    {
      id: 'reviewer-board',
      kind: 'reviewer',
      label: 'Reviewer Board',
      meta: 'Journal reviewer board members',
      href: `${base}/submission_reviewers`,
    },
  ]
}

export const JOURNAL_MANAGEMENT = [
  {
    label: 'AI',
    id: 'ai',
    // 官方刊标裁成方形取左侧图标，和 Recent submissions 的刊标用法一致
    logo: '/assets/journals/ai.png',
    items: [
      { label: 'New Submissions', value: 24 },
      { label: 'Under Processing', value: 68 },
      { label: 'Finalizing', value: 12 },
      { label: 'Published', value: '1,284' },
      { label: 'Rejected & Archived', value: 436 },
    ],
    boards: journalBoards('ai'),
  },
  {
    label: 'Electronics',
    id: 'electronics',
    logo: '/assets/journals/electronics.png',
    items: [
      { label: 'New Submissions', value: 57 },
      { label: 'Under Processing', value: 132 },
      { label: 'Finalizing', value: 21 },
      { label: 'Published', value: '2,845' },
      { label: 'Rejected & Archived', value: 903 },
    ],
    boards: journalBoards('electronics'),
  },
]

// 特刊和 Topical Collection 在系统里是同一张表：special_issues.collection 布尔字段区分，
// getCollectionName() 分别返回 Topical Collection / Special Issue。
// 四个状态与 /academic-editor/special_issues/{status} 的 tab 一致。
// 列表卡片只展示 Online，或 Closed 且 published >= 5 的条目；Pending / Withdrawn 和未达标的 Closed 只进计数。
// 列表最多 3 条，按截止日期升序；没有截止日期就不显示截止标签，不显示占位文案。
export const SPECIAL_ISSUE_OVERVIEW = [
  { id: 'pending', label: 'Pending', value: 1 },
  { id: 'online', label: 'Online', value: 2 },
  { id: 'closed', label: 'Closed', value: 2 },
  { id: 'withdrawn', label: 'Withdrawn', value: 0 },
]

export const SPECIAL_ISSUE_ITEMS = [
  {
    id: 'si-9172',
    title: 'Explainable AI for Clinical Decision Support',
    typeLabel: 'Topical Collection',
    journals: ['AI'],
    logo: '/assets/journals/ai.png',
    // Collection 在设计上没有投稿截止日期，卡片不显示截止标签
    deadline: null,
    submissions: 14,
    published: 6,
    status: 'Online',
    statusState: 'success',
  },
  {
    id: 'si-9048',
    title: 'Edge Intelligence for Low-Power Sensing',
    typeLabel: 'Special Issue',
    journals: ['Electronics'],
    logo: '/assets/journals/electronics.png',
    deadline: '2027-03-31T09:00:00',
    submissions: 9,
    published: 3,
    status: 'Online',
    statusState: 'success',
  },
  {
    id: 'si-8921',
    title: 'Federated Learning for Secure IoT Systems',
    typeLabel: 'Special Issue',
    journals: ['Electronics'],
    logo: '/assets/journals/electronics.png',
    deadline: '2026-09-30T09:00:00',
    submissions: 52,
    published: 14,
    status: 'Closed',
    statusState: 'neutral',
  },
  {
    // Closed 但 published < 5：只进计数，不出现在卡片列表
    id: 'si-9012',
    title: 'Smart Grid Analytics with Deep Learning',
    typeLabel: 'Special Issue',
    journals: ['AI'],
    logo: '/assets/journals/ai.png',
    deadline: '2026-10-15T09:00:00',
    submissions: 18,
    published: 3,
    status: 'Closed',
    statusState: 'neutral',
  },
]

// Topic 与特刊是两套对象和状态：只有 Online / Closed。
// Topic 可以挂多本期刊，卡片用 Journals 区逐个列出刊标与刊名。
export const TOPIC_OVERVIEW = [
  { id: 'online', label: 'Online', value: 2 },
  { id: 'closed', label: 'Closed', value: 1 },
]

export const TOPIC_ITEMS = [
  
  {
    id: 'topic-4520',
    title: 'Wearable Sensing for Digital Health',
    journals: [
      { name: 'Electronics', logo: '/assets/journals/electronics.png' },
      { name: 'AI', logo: '/assets/journals/ai.png' },
      { name: 'Sensors', logo: '/assets/journals/sensors.png' },
      { name: 'Computers', logo: '/assets/journals/computers.png' },
      { name: 'Future Internet', logo: '/assets/journals/futureinternet.png' },
      { name: 'Mathematics', logo: '/assets/journals/mathematics.png' },
    ],
    deadline: '2027-02-28T09:00:00',
    deadlineNote: null,
    submissions: 11,
    published: 4,
    status: 'Online',
    statusState: 'success',
  },
  {
    id: 'topic-4483',
    title: 'Sustainable AI for Smart Cities',
    journals: [
      { name: 'AI', logo: '/assets/journals/ai.png' },
      { name: 'Electronics', logo: '/assets/journals/electronics.png' },
      { name: 'Smart Cities', logo: '/assets/journals/smartcities.png' },
      { name: 'Future Internet', logo: '/assets/journals/futureinternet.png' },
    ],
    deadline: '2027-06-30T09:00:00',
    // 真实系统用 original_submission_deadline 非空表示截止日期已批准延期
    deadlineNote: 'Extended',
    submissions: 22,
    published: 8,
    status: 'Online',
    statusState: 'success',
  },
  {
    // 已关闭的 Topic：截止日期早于当前时间，真实系统按截止日期 + 60 天判定 Closed
    id: 'topic-4310',
    title: 'Digital Twins for Urban Mobility',
    journals: [
      { name: 'Electronics', logo: '/assets/journals/electronics.png' },
    ],
    deadline: '2026-08-31T09:00:00',
    deadlineNote: null,
    submissions: 34,
    published: 12,
    status: 'Closed',
    statusState: 'neutral',
  }
]

// 证书入口：Dashboard 只展示名称和跳转入口，不在这里生成或下载证书。
// 真实 SuSy 没有统一证书中心，证书分散在各角色业务页面；url 先占位，
// 生产接入时替换为对应业务页面（由页面处理具体稿件、期刊和 A4/A5 选择）。
export const CERTIFICATE_ENTRIES = [
  {
    id: 'acceptance-certificate',
    label: 'Acceptance Certificate',
    roles: ['author'],
    url: '/user/my_manuscripts',
  },
  {
    id: 'publication-certificate',
    label: 'Publication Certificate',
    roles: ['author'],
    url: '/user/my_manuscripts',
  },
  {
    id: 'english-editing-certificate',
    label: 'English Editing Certificate',
    roles: ['author'],
    url: '/user/pre_english/status/rapid/my',
  },
  {
    id: 'reviewer-certificate',
    label: 'Review Confirmation Certificate',
    roles: ['reviewer'],
    url: '/user/reviewer/status/finished',
  },
  {
    id: 'reviewer-board-certificate',
    label: 'Reviewer Board Certificate',
    roles: ['reviewer'],
    url: '/user/reviewer/status/finished',
  },
  {
    id: 'top-reviewer-award-certificate',
    label: 'Top 1000 Reviewers Award Certificate',
    roles: ['reviewer'],
    url: '/user/reviewer/status/finished',
  },
  {
    id: 'editor-role-certificate',
    label: 'Editor Role Certificate',
    roles: ['academic_editor', 'guest_editor'],
    url: '/user/editor_roles',
  },
  {
    id: 'topic-editor-certificate',
    label: 'Topic Editor Certificate',
    roles: ['topic_editor'],
    url: '/user/editor_roles',
  },
  {
    id: 'subject-editor-certificate',
    label: 'Subject Editor Certificate',
    roles: ['subject_editor'],
    url: '/user/editor_roles',
  },
  {
    id: 'english-editor-certificate',
    label: 'English Editing Training Certificate',
    roles: ['english_editor'],
    url: '/english_editor/absence',
  },
]

// Resources 入口：按角色分组的 guide / 指引文件 / 模板 / checklist。
// 只提供查看或下载链接，不在 Dashboard 内做资源管理；url 为 mock，生产接入时替换真实来源。
export const RESOURCE_GROUPS = [
  {
    id: 'author',
    title: 'Author',
    roles: ['author'],
    items: [
      { id: 'author-instructions', title: 'Instructions for Authors', kind: 'guide', action: 'view', url: 'https://www.mdpi.com/authors' },
      { id: 'author-word-template', title: 'Manuscript Template (Word)', kind: 'template', action: 'download', url: '#' },
      { id: 'author-latex-template', title: 'Manuscript Template (LaTeX)', kind: 'template', action: 'view', url: 'https://www.mdpi.com/authors/latex' },
      { id: 'author-apc-guide', title: 'APC and Payment Guide', kind: 'guide', action: 'view', url: 'https://www.mdpi.com/about/apc' },
    ],
  },
  {
    id: 'reviewer',
    title: 'Reviewer',
    roles: ['reviewer'],
    items: [
      { id: 'reviewer-guidelines', title: 'Reviewer Guidelines', kind: 'guide', action: 'view', url: 'https://www.mdpi.com/reviewers' },
      { id: 'reviewer-ethics', title: 'Peer Review Ethics', kind: 'guide', action: 'view', url: 'https://publicationethics.org/guidance' },
      { id: 'reviewer-report-guide', title: 'How to Write a Review Report', kind: 'guide', action: 'view', url: '#' },
    ],
  },
  {
    id: 'academic-editor',
    title: 'Academic Editor',
    roles: ['academic_editor', 'editor_in_chief', 'section_editor_in_chief', 'subject_editor'],
    items: [
      { id: 'editor-guidelines', title: 'Editor Guidelines', kind: 'guide', action: 'view', url: '#' },
      { id: 'editor-special-issue-guidelines', title: 'Special Issue Guidelines', kind: 'guide', action: 'view', url: 'https://www.mdpi.com/special_issues_guidelines' },
      { id: 'editor-decision-workflow', title: 'Decision Workflow Guide', kind: 'guide', action: 'view', url: '#' },
    ],
  },
  {
    id: 'guest-editor',
    title: 'Guest Editor',
    roles: ['guest_editor'],
    items: [
      { id: 'guest-editor-handbook', title: 'Guest Editor Handbook', kind: 'pdf', action: 'download', url: '#' },
      { id: 'guest-editor-agreement', title: 'Special Issue Agreement Checklist', kind: 'checklist', action: 'view', url: '#' },
      { id: 'guest-editor-susy-tutorial', title: 'SuSy Tutorial', kind: 'pdf', action: 'download', url: '#' },
    ],
  },
  {
    id: 'topic-editor',
    title: 'Topic Editor',
    roles: ['topic_editor'],
    items: [
      { id: 'topic-editor-guide', title: 'Topic Editor Guide', kind: 'guide', action: 'view', url: '#' },
      { id: 'topic-proposal-checklist', title: 'Topic Proposal Checklist', kind: 'checklist', action: 'view', url: '#' },
    ],
  },
  {
    id: 'english-editor',
    title: 'English Editor',
    roles: ['english_editor'],
    items: [
      { id: 'english-editor-guidelines', title: 'English Editing Guidelines', kind: 'guide', action: 'view', url: '#' },
      { id: 'english-editor-style-guide', title: 'English Editing Style Guide', kind: 'pdf', action: 'download', url: '#' },
    ],
  },
]

export const MANAGEMENT_PANELS = [
  {
    id: 'journals-sections',
    roles: ['editor_in_chief', 'section_editor_in_chief'],
    title: 'Journal management',
    actionLabel: 'Manage journals',
    // 数字随期刊切换，由 JOURNAL_MANAGEMENT 提供
    items: [],
  },
  {
    id: 'special-issues',
    roles: ['guest_editor'],
    title: 'Special issues & Collections',
    actionLabel: 'Manage special issues',
    // 计数和列表分别由 SPECIAL_ISSUE_OVERVIEW / SPECIAL_ISSUE_ITEMS 提供
    items: [],
  },
  {
    id: 'topics',
    roles: ['topic_editor'],
    title: 'Topics',
    actionLabel: 'Manage topics',
    items: [],
  },
]
