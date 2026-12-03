// Prompts used to generate the assets in public/generated via qwen-image.
// Kept for regeneration / audit. All assets are label-free blueprint sketches;
// captions are rendered by code, so no model-rendered text ships in UI.
export const imagePrompts = [
  {
    id: "hero-topology",
    filename: "hero-topology.webp",
    section: "Hero",
    size: "1664x928",
    sourceMode: "abstract generated",
    prompt: "Abstract system topology: 5-7 nodes connected by thin lines, one filled deep-green square center node, blueprint grid on warm white. No text.",
    alt: "系统拓扑蓝图（生成示意图）",
  },
  {
    id: "identity-seal",
    filename: "identity-seal.webp",
    section: "Hero / identity",
    size: "1328x1328",
    sourceMode: "abstract generated",
    prompt: "Square ink seal mark, book merging into a circuit node, deep green stamp texture on warm white. No text.",
    alt: "印章式身份符号（生成视觉）",
  },
  {
    id: "project-infra-cover",
    filename: "project-infra-cover.webp",
    section: "Projects / p1",
    size: "1472x1140",
    sourceMode: "approved concept cover",
    prompt: "Layered platform architecture: foundation slab, middle platform band with lock, three app blocks on top. No text.",
    alt: "平台分层架构概念图（生成示意图）",
  },
  {
    id: "project-rag-cover",
    filename: "project-rag-cover.webp",
    section: "Projects / p2",
    size: "1472x1140",
    sourceMode: "approved concept cover",
    prompt: "Documents dissolving into dots through a funnel into one highlighted card. No text.",
    alt: "语料检索链路概念图（生成示意图）",
  },
  {
    id: "project-assistant-cover",
    filename: "project-assistant-cover.webp",
    section: "Projects / p3",
    size: "1472x1140",
    sourceMode: "approved concept cover",
    prompt: "Chat bubble containing an open book, lines to floating documents, small lightbulb. No text.",
    alt: "知识助手概念图（生成示意图）",
  },
  {
    id: "project-report-cover",
    filename: "project-report-cover.webp",
    section: "Projects / p4",
    size: "1472x1140",
    sourceMode: "approved concept cover",
    prompt: "Document cards on a conveyor through a machine block to a finished stack, one side retry loop. No text.",
    alt: "批量处理流水线概念图（生成示意图）",
  },
] as const;
