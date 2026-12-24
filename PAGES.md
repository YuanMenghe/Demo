# GitHub Pages 部署与 Hub 导航说明

本仓库（`YuanMenghe/Demo`）通过 Actions 将多个演示子站统一部署到 GitHub Pages。

## 访问地址（重要）

| 用途 | URL | 说明 |
|------|-----|------|
| **项目聚合导航（Hub）** | **https://yuanmenghe.github.io/Demo/hub/Noah/** | 唯一入口，列出所有子站链接 |
| 站点根路径 | https://yuanmenghe.github.io/Demo/ | 仅显示 404，**不再**展示项目列表 |
| 各子站直链 | `https://yuanmenghe.github.io/Demo/<子项目目录>/` | 可单独分享，无需经过 Hub |
| MDT-demo 直链 | https://yuanmenghe.github.io/Demo/MDT-demo/ | 智汇MDT 升级版（含离线数据流水线） |

> Hub 路径由仓库 Secret `DEMO_HUB_SLUG`（当前为 `Noah`）决定。修改 Secret 后需重新部署，并同步更新本文档中的链接。

## 新增子站时必须做的事

每次向 Demo 站点**新增**一个可访问的子项目，除构建与拷贝静态资源外，**还必须**在 Hub 导航页增加对应卡片链接，否则用户只能从 Hub 入口找不到新项目。

### 1. 在 workflow 中构建并拷贝子站

编辑 [`.github/workflows/deploy-medical-copilot-pages.yml`](./.github/workflows/deploy-medical-copilot-pages.yml)：

1. 增加 `npm ci && npm run build`（或静态拷贝）步骤，并设置正确的 `BASE_PATH` / `VITE_BASE_PATH`（格式：`/${{ github.event.repository.name }}/<目录名>/`）。
2. 在 `Assemble full site` 中 `mkdir` 目标目录，并将构建产物 `cp` 到 `site/<目录名>/`。

### 2. 在 Hub 导航页添加链接（必做）

在同一 workflow 的 `Assemble full site` 步骤里，找到 **Hub: project navigation at secret path only** 段落，在 `<main class="grid">` 中追加一张卡片，例如：

```html
<a class="card" href="/${REPO_NAME}/your-new-project/">
  <span class="card-title">项目名称</span>
  <span class="card-desc">简短说明</span>
</a>
```

注意：

- 链接必须使用 **以 `/Demo/` 开头的绝对路径**（workflow 中写 `/\${REPO_NAME}/...`），不要用相对路径。
- 不要改 `site/index.html`（根目录 404）；聚合页只维护 `site/hub/${DEMO_HUB_SLUG}/index.html`。

### 3. 推送并验证

1. Push 到 `main`，等待 **Deploy to GitHub Pages** workflow 成功。
2. 打开 https://yuanmenghe.github.io/Demo/hub/Noah/ 确认新卡片出现且可跳转。
3. 直接访问 `https://yuanmenghe.github.io/Demo/<目录名>/` 确认子站本身正常。

## 仅更新已有子站

若只修改某个子项目代码、**没有新增子目录**，通常只需改子项目源码并 push，**不必**改 Hub 卡片（除非要改标题或说明文案）。

## 当前 Hub 子站一览（含静态页）

| 目录 | Hub 标题 |
|------|----------|
| `medical-copilot` | Medical Copilot |
| `fda-submission-gap-analyzer` | FDA Submission Gap Analyzer |
| `zhihui-mdt` | 智汇MDT |
| `plm` | PLM |
| `ai伦理审查辅助系统` | Noah AI · AI伦理审查辅助系统 |
| `roche-noah-ai-demo` | Roche NOAH AI · 若生科研平台 |
| `ZheEr_MiniProgram` | 淋巴瘤指南查询小程序 |
| `mdt-beone` | MDT_Beone CDSS |
| `MDT-demo` | MDT·BeOne |
| `medical-expert-collaboration-platform` | 医学专家协作平台 |
| `noah-ai-cvrm-demo` | **病例问答**（静态 HTML，合规交互示意） |
| `feishu-md-fixer` | **飞书 Markdown 清洗**（NOAH Markdown 助手） |
| `beone-sonrotoclax-rampup` | **BeOne · 百悦达® 患者爬坡助手**（索托克拉片 4 周爬坡与病例清单小程序） |
| `ex-partner-fugitive` | **未列入 Hub**（按站主要求不公开导航，仅直链：`/Demo/ex-partner-fugitive/`，密码保护） |
| `ex-partner-london` | **未列入 Hub**（第二部，仅直链：`/Demo/ex-partner-london/`，密码保护） |
| `madrid-esmo-2026` | **未列入 Hub**（行程随身页，仅直链：`/Demo/madrid-esmo-2026/`） |
| `paoye-twenty-years` | **未列入 Hub**（长文阅读页，仅直链：`/Demo/paoye-twenty-years/`） |
| `shanghai-biz-202612` | **未列入 Hub**（行程随身页，仅直链：`/Demo/shanghai-biz-202612/`，密码保护） |
| `deqing-annual-202612` | **未列入 Hub**（行程随身页，仅直链：`/Demo/deqing-annual-202612/`，多口令加密保护） |
| `everest-etripamil-demo` | **未列入 Hub**（仅直链：`/Demo/everest-etripamil-demo/`，交互演示原型） |
| `iso-audit-2026` | **未列入 Hub**（应知应会汇总页，仅直链：`/Demo/iso-audit-2026/`，密码加密保护） |

> `ex-partner-fugitive`、`ex-partner-london`、`madrid-esmo-2026`、`paoye-twenty-years`、`shanghai-biz-202612`、`deqing-annual-202612`、`everest-etripamil-demo` 与 `iso-audit-2026` 有意不加入 Hub：只做静态拷贝，**不**追加导航卡片。
> 维护方式见各自目录下的 `README.md`。

## 相关文件

- 部署 workflow：[`.github/workflows/deploy-medical-copilot-pages.yml`](./.github/workflows/deploy-medical-copilot-pages.yml)
- Hub Secret：仓库 **Settings → Secrets and variables → Actions → `DEMO_HUB_SLUG`**
