# 肖予琪 · AI 产品经理个人网站

方向：**自适应 Bento 横向舞台**（对标 `horizontal.framer.website` 的版式比例、微高光阴影、3D 点阵地球与交互跑马灯）× 报告式克制文案。

## 运行

```bash
npm install
npm run dev      # 开发 http://localhost:5173
npm run build    # 产物 dist/（tsc + vite，已验证通过）
npm run preview  # 本地预览 dist
```

## 技术栈

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · Framer Motion · lucide-react

## 新增项目

在 `src/data/content.ts` 的 `items` 数组末尾添加一项。必填字段为唯一的 `id`、`category`（`opensource` 或 `enterprise`）、`name`、`period`、`role`、`summary`。可选 `span` 控制相对宽度（`sm` / `md` / `lg`，默认 `md`）；封面、视频、链接、决策和结果见 `src/data/profile.ts` 的 `Project` 类型。

桌面开源项目每两项共用一列，取较宽者的权重，落单项目独占一列；企业项目每三项一组，右侧列表切换左侧主图和摘要，点击主图查看详情。尾组仅一项时用横版主卡。新增列沿轨道向右延展，超宽章节用方向键分屏查看。窄屏和打印按单列排列。桌面封面下方列出前五个代表项目，可用 `shortName` 设置入口简称。

## 结构

`content.ts` 的 `sections` 同时控制顶栏与轨道顺序。列宽由 `Rail.tsx` 的语义档位和项目网格所需最小宽度共同决定；桌面卡带按宽度在 516–628px 间缩放，并为上下控件留出空间。

| 模块 | 宽度档位 | 组件 |
|---|---|---|
| 介绍 | cover | `Hero.tsx`、`DottedGlobe.tsx` |
| 成果与主线 | standard | `About.tsx` |
| 个人开源与技能跑马灯 | standard | `Projects.tsx`、`ProjectCard.tsx` |
| 企业实战 | full | `Projects.tsx`、`EnterpriseShowcase.tsx`、`ProjectCard.tsx` |
| 方法手记 | narrow | `Methods.tsx` |
| 经历与联系 | wide | `Experience.tsx`、`Contact.tsx` |

## 响应式

- 视口宽度 ≥ 860px 且高度 ≥ 660px：横向 Bento 舞台，支持纵向滚轮、触屏与触控板横滑、`Shift + 滚轮` 和键盘方向键。导航跳转与高亮共用章节位置。高度 660–735px 时收紧上下控件的边距，为章节标签留出空间。
- 其余视口：纵向堆叠，内容区最大宽度 860px，卡片高度自适应。顶部保留主题切换、复制邮箱与简历下载；底部保留联系卡。横竖屏切换时保留当前章节。
- 修改横向舞台断点时，同步更新 `tailwind.config.js` 的 `stage` 与 `Rail.tsx` 的 `STAGE_QUERY`。

舞台与固定层：`Rail.tsx`（全高舞台 + `Column` + `useRail`）、`railContext.ts`（主题与详情弹窗状态）、`DetailModal.tsx`（项目 16:9 演示视频 / `omni-mem` 架构大图点击放大 / 工作流清单 / 3 组 20 项能力全景 / 方法 / 主线详情弹窗）、`Navbar.tsx`（顶部居中 64×36 暗/亮色切换胶囊 + 6 章节跳转）、`StageChrome.tsx`（底部居中署名与邮箱复制 / GitHub 图标）、`FloatingBrandExport.tsx`（右下角 PDF 导出与简历下载）、`Card.tsx`（卡片基元、`GitHubIcon` 与内联 `SpriteIcon`）。

## 部署（Cloudflare Pages）

纯静态 SPA，构建产物 `dist/`（含 `public/media/` 下三支 Web 优化 MP4 演示短片与首帧封面：`omni-mem`、`饰品 Skill`、`Dify 11 条工作流`，单文件均低于 Cloudflare Pages 25 MiB 上限）。

### 方式一：Git 集成（推荐）

在 Cloudflare Pages 项目里改构建配置：

| 项 | 值 |
|---|---|
| Root directory | `xiao-yuqi-site`（若仓库根就是该目录则留空） |
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 由 `.nvmrc` 固定为 `22` |

`package-lock.json` 与 `package.json` 已同步，Cloudflare 默认的 `npm ci` 可直接通过；`public/_redirects` 提供 SPA 回退，`public/_headers` 给哈希资源设一年 immutable 缓存。

### 方式二：本地构建直传

```bash
npm ci
npm run build
npx wrangler pages deploy dist --project-name portfolio-yuqi-xiao --branch main
```

### 注意

- 站内资源全部使用根路径（`/assets`、`/generated`、`/files`），需部署在域名根目录，不支持子路径托管。
- 简历更新后，替换 `public/files/xiao-yuqi-resume.pdf` 再重新构建。
