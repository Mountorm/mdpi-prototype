# Activity 指标数据来源核对

本文记录 Dashboard Activity 每个指标在真实 SuSy 中的叫法、取数入口和口径。结论先说：**每个指标都能在系统里找到来源，但不是每个都能直接按用户取数**；其中 `Journal Awards received` 和 `Travel Grant` 目前没有闭环的用户维度数据。

## 1. 指标与来源

| 身份 | 指标 | 系统叫法 / 入口 | 路由或方法 | 数据来源 | 取数状态 |
| --- | --- | --- | --- | --- | --- |
| Author | Manuscripts submitted | Submitted Manuscripts | `/user/manuscripts/status/{status}` → `my_manuscripts_status` | `SubmissionManuscriptRepository::getByArticleAuthorId()`，稿件表 + 状态 | 可直接取 |
| Author | Published | Published（作者稿件列表页签） | 同上 | 同一方法的 `state.isPublished()` | 可直接取 |
| Reviewer | Reviews | Reviews（Reviewer 菜单） | `/user/reviewer/status/{status}` → `user_reviewer_status` | `SubmissionReviewersRelRepository::getManuscriptsByReviewerEmail()` | 可直接取，需只统计 `finished` |
| Academic Editor | Decisions | Decisions（Academic Editor 菜单）/ Finish a decision | `/user/decision/status/{status}` → `user_decision_status` | `SubmissionManuscriptDecisionCommonRepository::getCountByEditorIds($editorIds, 'done')`，表 `common_decisions` | 总数可直接取 |
| Academic Editor | First Decision | First Decision | 同上 | `common_decisions.type` / `SubmissionManuscriptDecisionLog::TYPE_FIRST_DECISION` | 需新增按 type 的聚合查询 |
| Academic Editor | Final Decision | Final Decision | 同上 | `common_decisions.type` / `SubmissionManuscriptDecisionLog::TYPE_FINAL_DECISION` | 需新增按 type 的聚合查询 |
| Academic Editor | Ethics Issues handled | Ethics Issue（Ethics Issue Menu） | `/user/issues/list/{status}` → `ethic_issue_list` | 表 `susy_issues`；非内部编辑按 `role_id = 当前用户` 过滤 | 需新增“已处理”口径，现有页面只有 New / In Progress / Issue Closed 状态 |
| Academic Editor | Oversee Special Issues | Oversee Special Issue | `/academic-editor/special_issues_decision_oversee/{status}` | `special_issue_decisions`；`overseer_id` / `editor_ids` | 页面按“决定数”统计；要得到 SI 数需 `COUNT(DISTINCT si_id)` |
| Academic Editor | Oversee Topics | Oversee Topics | `/external-editor/oversee_topic_decisions/{status}/{count}` | `submission_topic_decisions`；`editor_ids` | 页面按“决定数”统计；要得到 Topic 数需按 Topic ID 去重 |
| Academic Editor | Special Issue First Approvals | First Approval | `si_decision_first_approval` / `SpecialIssueDecision::TYPE_FIRST_APPROVAL_DECISION` | `special_issue_decisions` | 需新增按编辑和 type 的计数 |
| Academic Editor | Topic First Approvals | First Approval | `SubmissionTopicDecision::TYPE_FIRST_APPROVAL_DECISION` | `submission_topic_decisions` | 需新增按编辑和 type 的计数 |
| Guest Editor | Special Issues | Special Issues（Guest Editor 视角） | `/academic-editor/special_issues/{status}` → `external_editor_special_issues` | `currentUser->getAllSpecailIssuesForGe($status)`；`editors_rels` + Guest Editor 角色 | 可直接取，需按 SI 去重 |
| Guest Editor | Topics | Topics（Guest Editor 视角） | `/external-editor/topics/{status}` → `external_editor_topics` | `currentUser->getAllMultidisciplinaryTopicsByEditor()`；`topic_editor_rels` | 可直接取，需按 Topic 去重 |
| Awards & Grants | Journal Award Committees | Join Journal Award Committee | Journal Award Committee 评审页；MDPI Score 动作 | 表 `journal_award_committees`，按 `user_id` 关联 | 可直接取，需按委员会 / 奖项去重 |
| Awards & Grants | Journal Awards received | Journal Awards / Award Recipients | `/user/awards/{id}/recipients` → `award_recipients_index`，需要 `manage_awards` 权限 | 表 `award_recipients`，得主按邮箱导入 | **不闭环**：没有 `user_id`，只能用邮箱匹配 |
| Awards & Grants | Travel Grant (CHF) | Travel Grant Approved in the Current Financial Year | Editor Profile；`eic_bank_details_manager_list` | `editor.getEditorTravelGrantApprovedAmountOfYear($year)`；`eic_bank_details` | **不闭环**：只覆盖 EiC 当年金额；会议 Travel Grant 在赞助记录里 |

## 2. 三个不闭环项

### Journal Awards received

- 得主由市场部在 `Journal Awards` 后台按邮箱导入，`award_recipients` 记录的是姓名、邮箱、奖项实例，不关联 SuSy 用户账号。
- 生产接入时只能用 `recipient_email` 匹配当前用户邮箱；用户改邮箱、多邮箱、代领都会漏算。
- 系统没有“我的奖项”页面，需要新做用户维度查询和权限控制。

### Travel Grant

- Editor Profile 只显示 `X CHF Travel Grant Approved in the Current Financial Year`，来源是 EiC Travel Grant 的银行明细。
- 会议 Travel Grant 存在 Conference Sponsorship 下，和 EiC Travel Grant 不是同一套数据。
- 没有学者维度的完整历史，也没有“获得几次 TG”的现成计数；当前原型展示的是金额。

### Oversee 的“数量”口径

- `Oversee Special Issue` 和 `Oversee Topics` 页面统计的是**待处理决定数**，不是“看过多少个 SI / Topic”。
- 如果要回答“oversee 了多少个 SI / Topic”，需要按 SI ID / Topic ID 去重，并明确是否包含已关闭、已撤回的对象。

## 3. 时间筛选可用性

原型已恢复 `This month` / `This year` / `All time` 切换，但真实系统里不是所有指标都能按同一时间粒度切：

| 指标类型 | 指标 | 可用时间维度 |
| --- | --- | --- |
| 有明确动作时间 | Manuscripts submitted、Published、Reviews、Decisions、First / Final Decision、Ethics Issues handled、First Approvals | 月 / 年 / 全部 |
| 当前服务快照 | Oversee Special Issues、Oversee Topics、Guest Editor Special Issues、Guest Editor Topics | 当前值，不适合按月切 |
| 按年度记录 | Journal Award Committees、Journal Awards received | 年 / 全部；月份没有意义 |
| 按财务年度金额 | Travel Grant | 当前财务年度；没有完整历史 |

因此生产接入时有两种做法：

1. 时间筛选只作用于“有明确动作时间”的指标，服务类、奖项类固定显示当前值，并在界面上标明口径。
2. 所有指标都按选中时间段重新聚合，但需要先补齐服务关系、奖项、Travel Grant 的历史表和关联字段。

## 4. 其他口径问题

- **Submitted 是否包含未完成投稿**：作者稿件页有 `Incomplete submissions`、`Under processing`、`Published`、`Rejected / Withdrawn / Archived` 四个页签。Activity 的 `Manuscripts submitted` 需要明确是否排除未完成投稿。
- **Published 的时间字段**：按“在线发表时间”还是“录用时间”聚合，会影响月 / 年数字。
- **Reviews 的状态**：Reviewer 页面有 `Pending`、`Finished`、`Declined`，Activity 的 `Reviews` 应只统计 `Finished`，否则会把未完成的邀请算进去。
- **Decisions 的状态**：`common_decisions` 有 `pending` / `done`，Activity 的 `Decisions` 应统计 `done`；`First Decision` + `Final Decision` 应等于 `Decisions`。
- **Ethics Issues handled**：需要定义是“分配给我”还是“已关闭”，两者数量差异很大。
- **角色范围**：`editor_in_chief`、`section_editor_in_chief` 也会做决定和 oversee，但是否并入 Academic Editor 指标需要产品确认。

## 5. 给生产接入的建议

1. 先做一个只读聚合接口，按当前用户返回 Activity 各组数字，避免前端逐页拉取。
2. 第一批只上能直接取数的指标：Submitted、Published、Reviews、Decisions、Guest Editor SI / Topics、Journal Award Committees。
3. First / Final Decision、First Approval、Ethics handled、Oversee 去重数作为第二批，补聚合查询和口径文档。
4. Journal Awards received 和 Travel Grant 暂不作为正式指标，等市场部和财务确认邮箱关联、年度和权限后再上。
