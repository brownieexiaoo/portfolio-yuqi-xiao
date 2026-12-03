export const generatedAssets = {
  heroTopology: {
    src: "/generated/hero-topology.webp",
    alt: "系统拓扑蓝图：中台、RAG、Agent、测评平台节点连线（生成示意图）",
    status: "generated",
    type: "generated abstract system visual",
  },
  identitySeal: {
    src: "/generated/identity-seal.webp",
    alt: "“予”字意象的几何印章式身份符号（生成视觉）",
    status: "generated",
    type: "generated abstract identity symbol",
  },
  projects: {
    p1: { src: "/generated/project-infra-cover.webp", alt: "平台分层架构概念图（生成示意图，非产品截图）", status: "generated", type: "concept visual", userApprovedConceptVisual: true },
    p2: { src: "/generated/project-rag-cover.webp", alt: "语料检索链路概念图（生成示意图，非产品截图）", status: "generated", type: "concept visual", userApprovedConceptVisual: true },
    p3: { src: "/generated/project-assistant-cover.webp", alt: "知识助手对话概念图（生成示意图，非产品截图）", status: "generated", type: "concept visual", userApprovedConceptVisual: true },
    p4: { src: "/generated/project-report-cover.webp", alt: "批量处理流水线概念图（生成示意图，非产品截图）", status: "generated", type: "concept visual", userApprovedConceptVisual: true },
  },
} as const;
