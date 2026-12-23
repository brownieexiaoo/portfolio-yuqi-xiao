import type { Project } from "./profile";

// 新项目只加在这里。category 决定分区，span 可选，默认 md。
export const items: Project[] = [
  {
    id: "omni-mem",
    shortName: "omni-mem",
    num: "01",
    category: "opensource",
    badge: "MIT 开源",
    name: "omni-mem · 跨 Agent 轻量记忆框架",
    period: "2026.12 – 至今",
    role: "独立设计 · 多 Agent 协同",
    summary:
      "面向多 Coding Agent 协作的纯 Markdown 本地记忆方案。不引入重型后台，所有工具共用统一入口与操作 Skill，并支持借 Git 私有仓库实现多设备同步与版本回溯。",
    decisions: [
      {
        q: "为什么坚持纯标准 Markdown，而不是引入向量库或重型记忆系统？",
        a: "聚焦多 Agent 协作中的高频续接场景，避免重型记忆系统带来的上下文与维护负担。纯标准 Markdown 不绑定特定工具，项目文档留在原目录、台账只记路径与断点，且可借 Git 私有仓库低成本实现多设备同步与版本回溯，以克制边界换取零额外运行成本。",
      },
      {
        q: "如何在自动沉淀与防打扰、防失控之间划定人机边界？",
        a: "开工按需读取而非全量灌入，收工仅在出现纠错、新偏好或阶段进展时触发轻提示记账，无增量不打扰；配合超量压缩、长期未用规则冷归档与周体检逐条人工确认，平衡沉淀效率与可控性。",
      },
      {
        q: "为什么用本地只读 MCP 替代多端 Hook，且看板刻意不做转化率？",
        a: "针对“生效规则不留写入记录、难以评估使用情况”的盲区，相比维护多套易失效的客户端私有钩子，单个零依赖本地只读 MCP 更轻量，并能严格区分文件读取与规则生效。看板不堆砌指标、无数据直接留空，仅突出异常水位并支持点击直达原始 Markdown 核对。",
      },
    ],
    results: [
      "已在日常使用的 5 个主力 Agent（Antigravity / Codex / Pi / omp / OpenCode）中稳定运转，跨工具切换不再反复交代上下文",
      "通过按需分级读取、有增量轻提示与周体检逐条确认，持续沉淀并收口规则，避免上下文膨胀",
      "底层纯标准 Markdown 天然支持 Git 版本管理，推送至云端私有仓库即可零额外成本多设备同步",
      "配套免登录单页只读体验看板（内置 30 天脱敏示例库）与产品演示短片",
    ],
    cover: null,
    imageCover: {
      src: "/media/omni-mem-poster.webp?v=20261218",
      alt: "omni-mem 跨 Agent 轻量个人记忆框架演示封面",
      badge: "MIT 开源 · 含演示短片",
    },
    architectureImage: {
      src: "/generated/project-omni-mem-arch.webp",
      alt: "omni-mem 跨 Agent 轻量个人记忆架构图",
      caption:
        "整体架构：多 Agent 共用统一入口与 Skill，按需分级加载，配合只读本地 MCP 与 Git 私有仓库同步。",
    },
    video: {
      src: "/media/omni-mem-demo.mp4?v=20261218",
      poster: "/media/omni-mem-poster.webp?v=20261218",
      label: "产品概览短片",
      note: "多个 Agent 如何按需读取同一份本地记忆？短片演示了从确认新规则到在看板上追踪记忆流向的过程。",
    },
    links: [
      {
        type: "repository",
        label: "GitHub 开源仓库",
        href: "https://github.com/brownieexiaoo/omni-mem",
      },
      {
        type: "demo",
        label: "在线只读体验看板",
        href: "https://brownieexiaoo.github.io/omni-mem/dashboard/demo.html",
      },
    ],
    tags: ["Agent 记忆", "上下文治理", "本地 MCP", "多 Agent 协同", "MIT 开源"],
  },
  {
    id: "newgang",
    shortName: "新岗",
    num: "02",
    category: "opensource",
    badge: "MIT 开源",
    name: "新岗 · 本地求职流程管理扩展",
    period: "2026.12 – 至今",
    role: "多 Agent 协同 · 独立交付",
    summary:
      "面向招聘页高频浏览场景的零构建 Chrome / Edge 扩展。以功能规格与边界约束驱动多 Agent 完成设计、纯原生 JS/CSS 开发、独立审查与 CI 校验，提供按 Tab 筛选去重、JD 划词批注、求职看板与本地 Markdown / CSV 同步。",
    decisions: [
      {
        q: "如何在多 Agent 全流程开发中控住质量与维护复杂度？",
        a: "先定清功能规格与边界约束，再分工调度多 Agent 实现交互、状态与同步模块，引入独立 Agent 审查、自动化校验（tests/check.js）与 GitHub Actions CI 控回归；坚持零构建纯原生 JS/CSS 架构，控制维护复杂度，稳步迭代至 v2.1.0。",
      },
      {
        q: "为什么明确不代投、不自动发消息，并坚持纯本地存储？",
        a: "自动代投与自动发消息既有平台合规隐患，也容易因误触影响沟通质量。产品边界定为纯本地存储、零云端上传，聊天模板仅预填输入框交由本人确认，把精力集中在按 Tab 隔离筛选、职位 ID 去重与 JD 划词批注等高频降噪环节。",
      },
      {
        q: "为什么要做本地目录同步，输出每岗独立 Markdown 档案？",
        a: "浏览器插件本地存储容易锁死数据。内置独立求职看板（支持示例数据一键体验）并打通本地目录同步，输出每岗独立 Markdown 档案、汇总 CSV 与 JSON 备份，方便长期留档并直接用于本地 AI 面试复盘。",
      },
    ],
    results: [
      "从规格设计、多 Agent 开发、独立审查到发版全流程协同落地，稳定迭代至 v2.1.0",
      "零构建纯原生 JS/CSS 扩展，配套自动化测试脚本与 GitHub Actions CI 防回归",
      "已在个人高频求职流程中持续稳定自用（源码公开可验）",
    ],
    cover: null,
    imageCover: {
      src: "/media/newgang-poster.webp",
      alt: "新岗 · 本地求职流程管理与 JD 批注工具演示封面",
      badge: "MIT 开源 · 含演示短片",
    },
    video: {
      src: "/media/newgang-demo.mp4",
      poster: "/media/newgang-poster.webp",
      label: "产品演示短片",
      note: "展示按 Tab 独立筛选去重、JD 高亮划词批注、求职看板与本地 Markdown 同步全流程。",
    },
    links: [
      {
        type: "repository",
        label: "GitHub 开源仓库",
        href: "https://github.com/brownieexiaoo/newgang-boss-helper",
      },
    ],
    tags: ["多 Agent 研发", "Chrome / Edge 扩展", "本地优先", "Markdown 同步", "MIT 开源"],
  },
  {
    id: "p1",
    shortName: "企业级 AI 中台",
    domain: "AI 中台",
    num: "03",
    category: "enterprise",
    name: "企业级 AI 中台、工作流与测评体系",
    period: "2024.08 – 2026.04",
    role: "主导选型与中台设计",
    summary:
      "基于 Dify 私有化部署搭建公司级 AI 中台，统一接入标准并补齐权限管控、多租户隔离与并发调度；同步搭建 AI 测评一体化平台，在中台落地 11 条教育垂直 Dify 工作流，并用 Vibe Coding 将周学情报告脚本封装为业务侧可自助使用的异步 Web 工作台。",
    decisions: [
      {
        q: "为什么选 Dify，而不是继续自研",
        a: "前期从 0 到 1 搭建内部大模型平台 SceneGPT（钉钉鉴权、对话/生图/轻量知识库），运营复盘确认纯自研维护成本追不上开源社区迭代速度，沉淀“成本、迭代速度、稳定性、人才成本”四维选型标准后停掉自研转向 Dify，把自研精力花在权限、多租户与并发等企业级缺口上。",
      },
      {
        q: "中台如何支撑多业务线落地",
        a: "各业务线统一接入模型与成本监控，投产前必过测评平台回归；并在统一底座上沉淀 11 条教育垂直 Dify 工作流，避免重复造接入层。",
      },
      {
        q: "为什么用 Vibe Coding 把学情报告脚本封装成业务自助工作台",
        a: "周学情报告原本由个人写脚本调 Dify 工作流导出；业务需求变多后，该场景痛点具体、流程清晰、边界明确，正适合 AI Coding 快速交付，封装为支持批量提交、异步生成、进度可看、失败可重试的业务自助 Web 工具，实现可追踪、可复用。",
      },
    ],
    results: [
      "11 条教育垂直 Dify 工作流落地中台",
      "统一 AI 接入标准、权限隔离与成本监控",
      "测评平台：投产前评估 · 迭代回归",
      "Vibe Coding 学情自助工作台：批量异步生成，显著减少重复导出整理耗时",
    ],
    cover: "infra",
    imageCover: {
      src: "/media/dify-workflows-poster.webp",
      alt: "11 条教育垂直 Dify 工作流编排拓扑演示封面",
      badge: "已脱敏演示短片",
    },
    video: {
      src: "/media/dify-workflows-demo.mp4",
      poster: "/media/dify-workflows-poster.webp",
      label: "11 条工作流演示",
      note: "已脱敏 · 11 条教育垂直 Dify 工作流演示短片",
    },
    workflowGroups: [
      {
        code: "01",
        title: "原子标注底座",
        items: [
          { name: "知识点标注", detail: "调用标注服务异步轮询，返回知识点 ID 与标签" },
          { name: "题型标注", detail: "依据学科映射表分类并输出结构化题型" },
          { name: "高中数学难度标注", detail: "按八个维度评估单题，映射为六级难度" },
        ],
      },
      {
        code: "02",
        title: "智能答疑与学习",
        items: [
          { name: "学科答疑 v2.0 · 128 节点", detail: "识别学科并结合知识点标注，输出分步引导与相似题" },
          { name: "变式拓展", detail: "复用三项原子标注工具，从题库检索同源变式题" },
          { name: "思路图解", detail: "将解题步骤转为流程图、公式卡片与 HTML 页面" },
        ],
      },
      {
        code: "03",
        title: "写作与主观题精批",
        items: [
          { name: "智能点拨", detail: "动笔前拆解审题思路与写作要点指导" },
          { name: "点评报告", detail: "按学科与学段分流，输出多维评分、扣分项与总评" },
          { name: "作文逐句评价", detail: "生成逐句结构化批注并精准定位原文位置" },
          {
            name: "历史主观题批改 · 置信度与六级复评",
            detail: "按评分细则批改，输出置信度及六级复评风控标识",
          },
        ],
      },
      {
        code: "04",
        title: "家校学情交付",
        items: [
          {
            name: "周学情双 DOCX 诊断报告 · Vibe Coding 自助工作台",
            detail: "拉取周学情数据批量生成家长诊断与数据依据双 DOCX，并用 Vibe Coding 封装为业务自助 Web 工作台（批量提交、异步生成、进度可看、失败可重试）",
          },
        ],
      },
    ],
    tags: ["Dify 私有化", "11 条工作流", "AI-Infra", "权限 / 多租户", "测评体系", "Vibe Coding"],
  },
  {
    id: "p2",
    shortName: "妙博士 AI 助学机",
    domain: "教育 AI",
    num: "04",
    category: "enterprise",
    name: "妙博士 AI 助学机与英语智能命题系统",
    period: "2024.08 – 2026.07",
    role: "AIGC 产品经理",
    summary:
      "公司核心教育业务线的 AI 落地。C 端：校园场景 AI 助学机，全学科拍题答疑、作文评价，配套“妙笔智能”后台管理设备与账号。B 端：把英语教研“按标签翻语料”的流程，换成一句自然语言的 RAG 检索。",
    decisions: [
      {
        q: "RAG 优化方法框架怎么搭",
        a: "围绕该场景沉淀了 RAG 优化方法框架：Query 改写将口语需求结构化；向量管主题语义，BM25 管词数、难度等结构化字段；召回结果经 Rerank 重排后再进模型以兼顾准确与 Token 成本（属方法框架，按业务阶段逐步验证）。",
      },
      { q: "为什么不用生成", a: "找语料是检索问题。RAG 保证来源可溯、语料真实，生成不受控。" },
    ],
    results: ["500+ 所学校落地安装", "单次选材耗时缩短超 70%"],
    cover: "edu",
    tags: ["RAG 检索", "C 端软硬件", "B 端教研", "自然语言检索"],
  },
  {
    id: "p3",
    shortName: "小风知识库 Agent",
    domain: "知识库 Agent",
    num: "05",
    category: "enterprise",
    name: "小风智能助手 · 知识库 Agent",
    period: "2025.01 – 2025.03",
    role: "产品负责人",
    summary:
      "市场与业务团队熟悉复杂产品线的成本高。依托 AI 中台，把产品介绍与营销话术文档向量化，搭建知识库 Agent。不只是“查得到”，还给一线输出能用的营销策略建议。",
    decisions: [
      { q: "和普通问答的区别", a: "优化 Prompt 与业务对话逻辑，让助手基于产品事实给出策略建议，而不止复述文档。" },
    ],
    results: ["新人培训周期缩短 60%", "市场侧素材获取效率提升"],
    cover: "assistant",
    tags: ["知识库 Agent", "Prompt 工程", "向量化"],
  },
  {
    id: "sealmark",
    shortName: "SealMark",
    num: "06",
    category: "opensource",
    badge: "MIT 开源",
    name: "SealMark · 本地加密私密收藏夹",
    period: "2026.12 – 至今",
    role: "多 Agent 协同 · 隐私扩展",
    summary:
      "面向 Chrome 与 Firefox / Zen 的本地加密私密收藏夹。锁定时可通过公钥免密加密写入当前标签页，查看、编辑与删除须用主密码解锁私钥；标题与网址等元数据均不以明文存储，支持加密 JSON 备份与自动锁定。",
    decisions: [
      {
        q: "为什么采用 RSA-OAEP + AES-256-GCM 混合加密实现“锁着也能存”？",
        a: "普通私密收藏夹每次收藏都要先输入主密码，高频场景下阻力极大。用 PBKDF2-SHA256（600,000 次迭代）保护 RSA 私钥、每条收藏以 AES-256-GCM 加密并用 RSA-OAEP-2048 公钥封装密钥后，锁定态无需私钥即可安全写入，查看时再解锁，兼顾日常顺手与隐私边界。",
      },
      {
        q: "为什么坚持纯本地加密备份与双端构建，而不引入云端同步？",
        a: "私密书签属于高敏个人数据，不做云端托管可避免账号与服务端信任成本；通过导出加密 JSON 支持跨浏览器迁移，并配套 TypeScript 类型校验、Vitest 单元测试与 Chrome / Firefox 双端打包脚本。",
      },
    ],
    results: [
      "实现锁定态免密公钥写入、主密码解锁查看、手动/自动锁定与加密 JSON 备份",
      "支持 Chrome 与 Firefox / Zen 双端构建，配套 TypeScript 校验与 Vitest 单元测试",
      "已发布 v0.1.1（MIT 开源）并配套产品演示短片",
    ],
    cover: null,
    imageCover: {
      src: "/media/sealmark-poster.webp",
      alt: "SealMark 本地加密私密收藏夹演示封面：锁着也能存，公钥免密写入",
      badge: "MIT 开源 · 含演示短片",
    },
    video: {
      src: "/media/sealmark-demo.mp4",
      poster: "/media/sealmark-poster.webp",
      label: "产品演示短片",
      note: "展示锁定态免密公钥写入、主密码解锁整理与加密备份流程。",
    },
    links: [
      {
        type: "repository",
        label: "GitHub 开源仓库",
        href: "https://github.com/brownieexiaoo/sealmark",
      },
    ],
    tags: ["Web Crypto", "非对称加密", "Chrome / Firefox", "本地隐私", "MIT 开源"],
  },
  {
    id: "p6",
    shortName: "饰品出图 Skill",
    num: "07",
    category: "opensource",
    badge: "MIT 开源",
    name: "饰品积木式出图 Skill",
    period: "2026.11 – 至今",
    role: "独立设计 · 工作流封装",
    summary:
      "将「产品保真底座」与 P/O/L 风格积木解耦的开源跨 Agent 技能包：先做 3:4 白底板提取（Python + macOS Vision 原生抠图辅助）锁定饰品结构，配套 manifest 驱动对照板/店铺流拼图脚本、4 项验收红线、3 份通用 SOP 与空库建库模板，隔离只读安装包与本地业务工作区，并配 Python 单测与 GitHub Actions CI 自动校验。",
    decisions: [
      {
        q: "为什么要把产品保真底座与 P/O/L 风格积木解耦",
        a: "饰品出图最怕“好看但变款”：先通过 3:4 白底板提取脚本（Python + macOS Vision 原生抠图辅助）锁定产品结构与真实比例，再将人物（P）、穿搭（O）、光影（L）拆成可组合积木，配合五段式提示词拼装、4 项验收红线及 manifest 驱动对照板/店铺流拼图脚本，同图位按批次版本递增留痕，既保证结构不失真，又能稳定复用风格组合。",
      },
      {
        q: "为什么做只读安装包与业务工作区隔离 + CI 自动校验",
        a: "沉淀 3 份通用 SOP 与空库建库模板，把只读安装包与本地业务工作区彻底隔离，让开源用户开箱即用而不污染包体或混入私有数据；配套 Python 单元测试与 GitHub Actions CI 自动校验守住脚本契约与版本化批处理逻辑，让 Skill 具备跨 Agent 长期复用能力。",
      },
    ],
    results: [
      "MIT 开源跨 Agent 技能包 · Python 单测与 GitHub Actions CI 自动校验",
      "沉淀 3 份通用 SOP 与空库建库模板 · 只读安装包与业务工作区隔离",
      "基于 Remotion 制作产品演示短片并落地个人主页",
    ],
    cover: null,
    imageCover: {
      src: "/media/jewelry-skill-poster.webp",
      alt: "饰品积木式出图 Skill 演示封面：产品保真底座与 P/O/L 风格积木组合",
      badge: "MIT 开源 · 含演示短片",
    },
    video: {
      src: "/media/jewelry-skill-demo.mp4",
      poster: "/media/jewelry-skill-poster.webp",
      label: "产品演示短片",
      note: "产品演示短片 · 展示产品保真底座与 P/O/L 风格积木组合",
    },
    links: [
      {
        type: "repository",
        label: "GitHub 开源仓库",
        href: "https://github.com/brownieexiaoo/jewelry-image-workflow",
      },
    ],
    tags: ["Agent Skill", "开源项目", "工作流工程化", "图像一致性"],
  },
];

export const sections = [
  { id: "top", label: "介绍", span: "cover" },
  { id: "opensource", label: "个人开源", span: "standard", category: "opensource" },
  { id: "projects", label: "企业实战", span: "full", category: "enterprise" },
  { id: "about", label: "能力与成果", span: "standard" },
  { id: "methods", label: "方法手记", span: "narrow" },
  { id: "experience", label: "经历与联系", span: "wide" },
] as const;

export const SKILLS: Array<{ icon: string; label: string }> = [
  { icon: "brand-gpt", label: "Prompt 工程" },
  { icon: "brand-claude", label: "RAG 工程" },
  { icon: "icon-workflow", label: "Dify 工作流编排" },
  { icon: "icon-layers", label: "Agent Skill 封装" },
  { icon: "brand-gemini", label: "上下文管理" },
  { icon: "brand-qwen", label: "工具调用 / MCP" },
  { icon: "icon-database-search", label: "Codex / Antigravity" },
  { icon: "icon-plug", label: "MVP 快速搭建" },
  { icon: "brand-python", label: "Python 数据分析" },
  { icon: "brand-figma", label: "Axure / Figma" },
  { icon: "brand-postman", label: "Postman / Apifox" },
  { icon: "brand-apifox", label: "格式化约束输出" },
  { icon: "icon-terminal", label: "Token 成本监控" },
  { icon: "icon-badge-check", label: "输出质量评估" },
];

export const profile = {
  name: "肖予琪",
  role: "AI 产品经理",
  availability: "离职 · 随时到岗",
  portrait: "/assets/yuqi-xiao-cartoon.webp",
  status: "开放新机会",
  city: "杭州",
  province: "浙江",
  timezone: "UTC+8",
  experienceNote: "AIGC 应用落地",
  educationNote: "QS 前 30 · 2+2",
  resumeName: "肖予琪_简历.pdf",
  hero: {
    eyebrow: "求职方向 · AI 产品经理",
    title: "肖予琪\nAI 产品经理",
    subtitle: "爱丁堡大学认知科学（AI 方向）硕士，两年 AI 产品经验，涵盖企业级 AI 中台与教育应用。擅长将多 Agent 协作融入产品设计与开发，拥有独立开源项目实践。",
    primaryCta: { label: "看我做过的事", href: "#opensource" },
    secondaryCta: { label: "下载简历", href: "/files/xiao-yuqi-resume.pdf" },
  },
  stats: [
    { value: "500+", label: "学校完成落地安装", note: "妙博士 AI 助学机（产品整体）", projectId: "p2", icon: "icon-sparkles" },
    { value: ">70%", label: "单次选材耗时降幅", note: "RAG 英语命题系统", projectId: "p2", icon: "icon-database-search" },
    { value: "−60%", label: "新人熟悉产品周期", note: "小风知识库 Agent", projectId: "p3", icon: "icon-bot" },
  ],
  about: [
    "认知科学（AI 方向）硕士，在江西风向标做了两年 AIGC 产品。英语教研老师“找语料难”，我把它做成了自然语言检索；新员工培训周期长，我搭了知识库 Agent。两者后来都成了业务部门日常在用的东西。",
    "相比传统产品经理，我更擅长在模型能力、产品体验和成本之间做取舍，并用评估数据把“效果好不好”讲清楚——上什么档位的模型、什么时候该 rerank、能不能投产，先过测评，再说话。",
  ],
  threads: [
    {
      id: "t1",
      icon: "icon-layers",
      teaser: "为什么选 Dify 而非继续自研",
      caption: "底层开源引擎 + 上层业务中台，补齐权限与多租户隔离",
      label: "技术理解",
      line: "为什么选 Dify，而不是继续自研",
      detail: "主导 Dify 私有化部署的调研与选型，并在其上层搭建公司级 AI 中台，补上权限管控、多租户隔离与高并发调度。",
      projectRef: "企业级 AI 中台",
    },
    {
      id: "t2",
      icon: "icon-workflow",
      label: "场景设计",
      line: "把业务痛点翻译成 AI 方案",
      detail: "“找语料难”翻译成 RAG 自然语言检索；“培训周期长”翻译成知识库 Agent。方案都从真实痛点出发，不从模型出发。",
      projectRef: "英语命题系统 · 小风助手",
    },
    {
      id: "t3",
      icon: "icon-badge-check",
      label: "落地闭环",
      line: "上线之后，怎么证明效果",
      detail: "搭 AI 测评一体化平台做投产前评估与迭代回归；用 Vibe Coding 把学情报告封装成业务自助工具，闭环到真实使用。",
      projectRef: "测评平台 · 学情报告工具",
    },
  ],
  projects: items,
  methods: [
    {
      id: "m1",
      num: "A",
      name: "评估体系怎么搭",
      claim: "评估 = 可对比的分数，不是“感觉不错”",
      evidenceHeading: "项目实证",
      frameworkNote: null,
      layers: [
        { layer: "业务结果层", watch: "回报率、留存、用户反馈", evidence: "妙博士 500+ 学校落地安装；单次选材耗时缩短超 70%" },
        { layer: "用户体验层", watch: "等待、点踩、投诉", evidence: "学情平台：异步生成 · 进度可看 · 失败可重试" },
        { layer: "模型架构层", watch: "准确率、召回命中率", evidence: "小风助手答案准确率；命题系统召回命中率" },
      ],
      loop: "badcase 拆成因（模型 / 架构 / RAG 分块 / 偶发高频）→ 修复 → 高频必进回归集",
    },
    {
      id: "m2",
      num: "B",
      name: "RAG 调优四步",
      claim: "口语 query 先结构化，语义和结构化字段分开处理",
      evidenceHeading: "方法框架示例",
      frameworkNote: "以下为场景拆解与方法框架示例，按业务阶段逐步验证落地，非已全量上线声明。",
      layers: [
        { layer: "Query 改写", watch: "口语 → 结构化约束", evidence: "“环保议论文 500 词”先改写再检索" },
        { layer: "混合检索", watch: "向量 + BM25", evidence: "主题语义走向量；词数难度走过滤" },
        { layer: "Rerank", watch: "候选重排再进模型", evidence: "提准确率，同时省 Token" },
        { layer: "分块策略", watch: "按篇 / 按结构切", evidence: "语料按篇切，文档保留标题层级" },
      ],
      loop: null,
    },
    {
      id: "m3",
      num: "C",
      name: "模型怎么分层用",
      claim: "不是所有场景都上最贵的模型",
      evidenceHeading: "方法框架示例",
      frameworkNote: "以下为场景拆解与方法框架示例，按业务阶段逐步验证落地，非已全量上线声明。",
      layers: [
        { layer: "简单任务", watch: "知识库问答 · 格式整理", evidence: "低成本模型走中台统一接入" },
        { layer: "高要求场景", watch: "命题生成 · 客户可见输出", evidence: "强模型 + Prompt 约束 + 格式校验" },
        { layer: "兜底", watch: "主模型异常 / 超预算", evidence: "中台预留备用模型切换策略，保障业务连续性" },
      ],
      loop: "按任务分档路由，配合 Token 成本 / 并发 / 延迟监控",
    },
  ],
  stacks: {
    aigc: [
      "Prompt 工程",
      "RAG 工程",
      "Dify 工作流编排",
      "Agent Skill 封装",
      "上下文管理",
      "工具调用 / MCP",
      "格式化约束输出",
      "Token 成本监控",
      "输出质量评估",
    ],
    vibe: ["Codex / Antigravity", "MVP 快速搭建", "业务流程自动化", "技术方案评估"],
    product: ["需求调研分析", "PRD 与原型", "敏捷开发管理", "埋点设计", "Axure / Figma", "Python 数据分析", "Postman / Apifox"],
  },
  experience: [
    {
      company: "江西风向标智能科技",
      role: "AIGC 产品经理 · AIGC 应用开发部",
      period: "2024.08 – 2026.07",
      place: "南昌",
      line: "负责公司 AIGC 应用从 0 到 1 的探索与落地：从内部 AI 中台，做到外部教育类 AI 产品。",
    },
    {
      company: "江西金太阳教育研究",
      role: "产研轮岗实习生 · 信息技术中心",
      period: "2021.07 – 2021.08",
      place: "南昌",
      line: "跨岗参与产品规划、后端研发与软件测试，第一次搞清楚需求到系统之间的距离。",
    },
  ],
  education: [
    { school: "爱丁堡大学", degree: "认知科学（AI 方向）· 硕士", period: "2022 – 2023", note: "信息学院 · QS 前 30" },
    { school: "利物浦大学", degree: "计算机科学 · 本科", period: "2020 – 2022", note: "2+2 · 计算机科学学院" },
    { school: "西交利物浦大学", degree: "信息与计算科学 · 本科", period: "2018 – 2020", note: "智能工程学院" },
  ],
  contact: {
    email: "yuqi_xiao@outlook.com",
    github: {
      label: "github.com/brownieexiaoo",
      href: "https://github.com/brownieexiaoo",
    },
    location: "杭州 · 随时到岗",
    headline: "欢迎进一步聊聊。",
    lines: ["AI 产品经理 · 开放交流"],
  },
};
