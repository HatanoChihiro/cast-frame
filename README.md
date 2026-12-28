<div align="center">

# CastFrame

**透明多窗画框 · 直播录屏专用 · 零依赖本地离线使用 · 拖拽排版 · 一键映射 OBS**  
**Transparent Multi-Window Frame · Streaming & Recording · Zero-Dependency Offline · Drag-and-Drop · One-Click OBS Sync**

![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-2ea44f?style=flat-square)
![Canvas](https://img.shields.io/badge/canvas-1080P%20%7C%202K%20%7C%209%3A16-7c5cff?style=flat-square)
![OBS WebSocket](https://img.shields.io/badge/OBS%20WebSocket-v5-38bdf8?style=flat-square)
![Local First](https://img.shields.io/badge/mode-local--first%20%2F%20offline-f59e0b?style=flat-square)
![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue?style=flat-square)

[简体中文](#简体中文) · [English](#english)

</div>

---

<a id="简体中文"></a>

## 简体中文

**CastFrame（透明多窗画框）** 是一款**直播录屏专用、零依赖、本地离线可用**的可视化多窗口画框工具。  
兼容 **OBS Studio**、**Streamlabs**、**PRISM Live**、**vMix** 等所有支持浏览器源的直播/录屏软件——直接用 Chrome / Edge 打开 `index.html` 拖拽排版，即可一键映射同步到 OBS，实现零损耗圆角透明镂空录制与直播。

![CastFrame 控制台与磨砂玻璃直播布局预览](./docs/preview-studio-zh.png)

| 手账贴纸质感 & 6 款顶部装饰 | 画布拖拽排版 & OBS 坐标同步 |
| :---: | :---: |
| ![手账贴纸质感与顶部装饰预览](./docs/preview-sticker-zh.png) | ![画布拖拽排版与 OBS 输出同步预览](./docs/preview-edit-zh.png) |

### 核心特性

- **多分辨率矢量画布**
  - 支持 **横屏 1080P (`1920×1080`)**、**横屏 2K (`2560×1440`)** 与 **竖屏 9:16 (`1080×1920`)**。
  - 横屏 1080P 与 2K 之间切换时，自动按 `4/3` 或 `3/4` 等比换算所有窗口坐标与尺寸。
  - 基于 SVG `<mask>` 精确圆角透明镂空，边框、阴影与文字均为原生矢量渲染，2K 下依然锐利。
- **类 Figma 多窗口自由排版**
  - 任意增删、复制、调整图层顺序，快捷添加 `16:9 屏幕`、`4:3 摄像头`、`9:16 竖屏/弹幕`、`自由框`。
  - **移动与缩放双向磁吸对齐**：拖动或缩放时自动吸附到画布中心、安全边距及其他窗口边缘并显示辅助线（按住 `Alt` 临时关闭磁吸，按住 `Shift` 缩放时临时解除比例锁定）。
  - **多选成组与批量对齐**：按住 `Ctrl` / `Shift` 点击（或点「全选」）可多选窗口成组移动，提供 **左/中/右、顶/中/底、等宽、等高、水平/垂直等距** 10 项对齐工具。
  - **灵活比例锁定**：支持 `16:9`、`4:3`、`1:1`、`9:16`、`自由比例` 及 **`锁定当前比例`**。
  - 支持 **`Ctrl + Z` 撤销（25 步）**、`Ctrl + D` 复制、`Delete` 删除与方向键 `1px` / `10px` 精调。
- **窗口标题、本机字体与边框定制**
  - **4 种窗口样式**：`macOS` 磨砂顶栏、`Windows` 极简顶栏、**`外置标题`**（贴边大字排版，支持 6 锚点、XY 偏移与一键归零、自动检测本机字体 + `queryLocalFonts` 读取全部系统字体、字号/字距/粗斜体、颜色自动跟随边框；支持 **`文字描边`** 自定义描边色/粗细、**`胶囊底色`** 自定义底色/不透明度/边框色/粗细/圆角）、`无标题`。
  - **边框、阴影与顶部装饰**：独立调节圆角（`0~36px`）、边框粗细（`0~10px`）、线型（实线/虚线/双线）、纯色/渐变/流光跑马灯/RGB 彩虹框、不透明度与霓虹外发光（`0~32px`）；支持 **`关闭 / 柔和 / 硬边`** 阴影（硬边阴影可自定义颜色）；内置 **6 款纯 CSS 手账顶部装饰**（斜纹胶带 / 双角胶带 / 圆头图钉 / 回形针 / 糖果圆贴 / 书签丝带，可自定义装饰色）。
  - **样式批量复用**：支持单窗口 **「复制/粘贴样式」**（保持各自大小位置不变）、**「样式应用到全部」** 与 **「统一设置全部」** 实时同步开关。
- **内置模板与自定义模板库**
  - 内置 6 套横/竖屏常用模板，支持保存、覆盖更新、重命名、删除自定义模板，以及 **JSON 导出 / 导入** 备份迁移。
  - 内置 **6 款深色 + 6 款亮色配色预设**，支持 **「磨砂玻璃 / 手账贴纸」** 双画布质感、自定义渐变/纯色背景、可调色背景纹理（细网格/点阵/斜纹）与暗角、自定义背景图（模糊 + 遮罩）、可隐藏顶栏、底部字幕留白与参考线。
- **浏览器排版 → OBS 无缝联动**
  - **智能运行环境识别**：在浏览器本地打开时右侧控制台默认常驻且画布自动避让；在 OBS 浏览器源或 `?cfg=` 链接中自动隐藏设置栏，纯净满屏输出。
  - **自包含场景链接（`?cfg=...`）**：任意模板或当前排版可一键复制为独立链接，OBS 多场景完全隔离、互不覆盖。
  - **内置纯前端 OBS WebSocket v5 客户端**：直连本地 `ws://127.0.0.1:4455`（支持 SHA-256 密码鉴权），每个模板独立记忆对应的 OBS 场景与浏览器源；点击 **「应用」** 确认对应关系后，修改/保存场景即可无缝刷新 OBS 浏览器源，并自动对齐各窗口绑定的采集源（支持 OBS 分组与 OBS WebSocket v5.7+ 多画布）。

### 内置场景模板

| 内置模板 | 分辨率 | 适用场景 |
| --- | --- | --- |
| **标准单屏 · 演示模板** | `1920×1080` | 软件演示、功能教程、16:9 自动适配与字幕留白 |
| **双屏对比 / 教学** | `1920×1080` | 左侧主操作区 + 右侧文档/预览双窗口联动 |
| **直播间 · 主屏 + 摄像头 + 弹幕** | `1920×1080` | 常规横屏直播（主画面 + 4:3 摄像头 + 弹幕互动区） |
| **录屏画中画 · 亮色讲解** | `1920×1080` | 清爽浅色磨砂风格录屏 + 右下角讲解摄像头 |
| **游戏直播 · 无顶栏沉浸** | `1920×1080` | 隐藏顶部标题栏，最大化无边框游戏主画面 + 摄像头 + 弹幕 |
| **竖屏直播 · 9:16 三段式** | `1080×1920` | 抖音/B站/小红书竖屏直播（上主画面 + 中摄像头 + 下弹幕） |

### 快速上手

1. **浏览器中排版**：用 Chrome / Edge 直接打开 `cast-frame/index.html`，按 `E` 拖拽调整窗口，配置标题、边框与背景并保存为模板。
2. **同步到 OBS（任选其一）**：
   - **方式 A（免 WebSocket · 复制链接）**：在「模板」或「OBS」页一键复制场景链接 → OBS 添加「浏览器源」→ **取消勾选本地文件** → 粘贴链接并设置对应画布宽高（`1920×1080` / `2560×1440` / `1080×1920`）。
   - **方式 B（推荐 · OBS WebSocket 无缝同步）**：在 OBS「工具 → WebSocket 服务器设置」开启服务（默认端口 `4455`）→ 在网页「OBS」页点击「连接 OBS」→ 核对目标场景与浏览器源后点击 **「应用」** 确认对应关系；之后在浏览器修改排版会自动刷新 OBS 并对齐已绑定的采集源（配置完成后可关闭浏览器，OBS 会永久保留配置）。
3. **放置采集画面**：将窗口采集 / 显示器采集 / 摄像头拖到 CastFrame 浏览器源**下方**，通过 WebSocket 一键对齐或按 `Ctrl + E` 填入对应坐标即可。

> **本地背景图同步提示**：浏览器按钮上传的图片仅存在当前浏览器缓存中。如需同步给 OBS，请在资源管理器选中图片按 `Ctrl + Shift + C`（复制文件地址）粘贴到「外观 → 图片路径 / URL」框内回车应用，或把图片放入 `cast-frame/` 目录填写 `./bg.jpg`。

---

<a id="english"></a>

## English

**CastFrame** is a **pure-frontend, zero-dependency, offline-first** multi-window transparent cutout stage and visual layout builder.  
Designed for **OBS Studio**, **Streamlabs**, **PRISM Live**, **vMix**, and any broadcasting/recording software that supports Browser Sources—open `index.html` directly in your browser, arrange your windows visually, and sync or copy a self-contained scene URL straight into your streaming software.

![CastFrame Studio & Frosted-Glass Livestream Preview](./docs/preview-studio-en.png)

| Sticker Journal Surface & 6 Top Decorations | Drag-and-Drop Layout & OBS Sync |
| :---: | :---: |
| ![Sticker Journal Surface & Top Decorations](./docs/preview-sticker-en.png) | ![Drag-and-Drop Layout & OBS Output Sync](./docs/preview-edit-en.png) |

### Key Features

- **Multi-Resolution Vector Canvas**
  - Supports **Landscape 1080P (`1920×1080`)**, **Landscape 2K (`2560×1440`)**, and **Vertical 9:16 (`1080×1920`)**.
  - Switching between 1080P and 2K automatically scales all window coordinates and dimensions (`4/3` or `3/4`).
  - Crisp SVG `<mask>` rounded-corner transparent cutouts with native vector borders, shadows, and typography.
- **Figma-Like Multi-Window Layout Editor**
  - Add, duplicate, delete, and reorder unlimited transparent cutout windows (`16:9 Screen`, `4:3 Webcam`, `9:16 Vertical/Chat`, `Freeform`).
  - **Bidirectional magnetic snapping**: smart alignment guides for both **moving and resizing** against canvas margins, centerlines, and other windows' edges (hold `Alt` to bypass snapping, `Shift` to temporarily unlock aspect ratio).
  - **Multi-select & batch alignment**: `Ctrl` / `Shift` + Click (or **Select All**) to move windows as a group, plus 10 batch tools: Align Left / Center X / Right / Top / Center Y / Bottom, Match Width / Height, Distribute Horizontally / Vertically.
  - **Flexible aspect-ratio lock**: `16:9`, `4:3`, `1:1`, `9:16`, `Freeform`, and **`Lock Current Ratio`** for custom window proportions.
  - **25-step Undo (`Ctrl + Z`)**, `Ctrl + D` duplicate, `Delete` remove, and arrow-key `1px` / `10px` nudging.
- **Window Title, Typography & Border Customization**
  - **4 window chrome styles**: `macOS` frosted bar, `Windows` minimal bar, **`Floating Edge Title`** (stream-overlay style bold typography sitting along any border edge), and `Frameless`.
  - **Floating title customization**: 6 anchor positions, X/Y pixel offsets with one-click reset, auto-detected system fonts + Local Font Access API (`queryLocalFonts`), font size, letter spacing, bold/italic, color (auto-matches border or custom), and backdrop (`Plain` / `Outlined` with custom stroke color & width / `Pill` with custom fill, opacity, border color, width & radius).
  - **Borders, shadows & top decorations**: per-window corner radius (`0–36px`), border width (`0–10px`), line style (`solid` / `dashed` / `double`), solid/gradient/marquee/RGB rainbow borders, opacity, outer neon glow (`0–32px`), **`Off / Soft / Hard`** shadow modes (custom hard-shadow color), and **6 pure-CSS top journal decorations** (`Washi Tape` / `Corner Tapes` / `Pushpin` / `Paperclip` / `Sticker Dots` / `Ribbon Tab` with custom decor color).
  - **Style brush**: one-click **Copy / Paste Style** (preserving geometry & titles), **Apply Style to All**, and live **Sync All Windows** toggle.
- **Built-In & Custom Scene Templates**
  - Ships with **6 ready-to-use templates** plus full custom template saving, updating, renaming, deleting, and **JSON Import / Export**.
  - **6 Dark + 6 Light color presets**, dual **`Frosted Glass` / `Sticker Journal`** surface styles, custom gradient/solid backgrounds, colorable pattern overlays (`Grid` / `Dots` / `Diagonal`) & vignette, custom background images (blur + dim/soft-white overlay), toggleable top title bar, and bottom subtitle safe-zone guides.
- **Browser Editor → OBS Seamless Workflow**
  - **Auto-docked editor in browser, pure output in OBS**: control drawer stays docked on the right in Chrome/Edge (auto-scaling the canvas so nothing is covered) and automatically hides inside OBS or `?cfg=` links.
  - **Self-contained scene URLs (`?cfg=...`)**: copy any template or live layout as a standalone URL—each OBS scene is 100% isolated with zero storage conflicts.
  - **Built-in OBS WebSocket v5 client (zero backend)**: connect directly to `ws://127.0.0.1:4455` (supports SHA-256 auth), bind capture sources per window (supports OBS Groups & OBS WebSocket v5.7+ multi-canvas), auto-align transforms (`SetSceneItemTransform`), and seamlessly refresh the bound Browser Source (`SetInputSettings`) after confirming the scene/source pairing.

### Quick Start

1. **Edit in your browser**: open `cast-frame/index.html` in Chrome or Edge. Press `E` to drag/resize windows, customize titles/borders/themes, and save your template.
2. **Send to OBS (two options)**:
   - **Option A — One-Click URL (No WebSocket needed)**: click **Copy Link** on any template (or **Copy Current OBS Scene Link** in the `OBS` tab) → in OBS add a **Browser Source** → **uncheck Local file** → paste the URL and set width/height (`1920×1080`, `2560×1440`, or `1080×1920`).
   - **Option B — OBS WebSocket Auto-Sync**: enable OBS *Tools → WebSocket Server Settings* (port `4455`) → connect in the `OBS` tab → select your target scene & browser source → click **Apply** to confirm pairing. Edits will seamlessly refresh OBS and auto-align bound capture sources.
3. **Place your capture sources underneath**: drag your Window / Display / Camera sources **below** the CastFrame Browser Source in OBS, then align via WebSocket or paste the `X / Y / W / H` coordinates in `Ctrl + E` (Transform → *Scale to inner bounds*).

> **Tip for local background images in OBS**: Browser file pickers cannot expose disk paths to OBS. To sync a local background image to OBS, copy its file path in Windows (`Ctrl + Shift + C`) and paste it into *Appearance → Image Path / URL* (auto-converted to `file:///`), or place the image inside `cast-frame/` and enter `./bg.jpg`.

---

## 快捷键一览 / Keyboard Shortcuts

| 快捷键 / Shortcut | 功能说明 (ZH) | Action (EN) |
| --- | --- | --- |
| `C` | 打开 / 收起右侧控制面板 | Toggle control drawer |
| `E` | 开启 / 退出画布拖拽布局模式 | Toggle canvas drag/resize mode |
| `Esc` | 收起面板（或退出布局模式） | Close drawer / exit layout mode |
| `Ctrl + Z` | 撤销上一步操作（最多 25 步） | Undo last action (up to 25 steps) |
| `Ctrl / Shift + 点击` | 多选 / 取消多选窗口 | Multi-select windows (canvas or list) |
| `方向键` / `Shift + 方向键` | `1px` / `10px` 微调选中窗口 | Nudge selected window(s) `1px` / `10px` |
| `Ctrl + D` | 快速复制当前选中窗口 | Duplicate selected window (edit mode) |
| `Delete` / `Backspace` | 删除当前选中窗口 | Delete selected window (edit mode) |
| 拖动时按住 `Alt` | 临时关闭磁吸对齐 | Temporarily disable magnetic snapping |
| 缩放时按住 `Shift` | 临时解除比例锁定 | Temporarily unlock aspect ratio |

---

## 本地预览与目录结构 / Local Preview & Project Structure

在 Chrome / Edge 中直接将本地素材拖入页面即可预览效果（Drag & drop local files in Chrome/Edge to preview）：
- **视频（`MP4` / `WebM`）**：在当前选中窗口内循环播放预览。
- **图片**：设为自定义背景图；**按住 `Shift` 拖入图片** 则作为截图载入当前选中窗口预览。

```text
cast-frame/
├── index.html   # 页面结构、SVG 多窗口透明镂空遮罩与控制台 UI
├── stage.css    # 深/浅色磨砂玻璃与手账贴纸样式、顶部装饰与编辑交互
├── i18n.js      # 中英双语界面快捷切换模块
├── stage.js     # 多窗口排版引擎、磁吸对齐、模板存储与 OBS WebSocket v5 客户端
├── docs/        # README 中英文实景演示截图
├── .gitignore   # 个人隐私素材与本地配置忽略规则
├── LICENSE      # GNU Affero General Public License v3.0 (AGPL-3.0)
└── README.md    # 中英双语说明文档
```

---

## 开源协议 / License

Copyright © 2026 [HatanoChihiro](https://github.com/HatanoChihiro)

本项目采用 **AGPL-3.0** 开源协议，若修改本项目并分发或部署为在线服务，须保持相同开源协议并公开修改后的源代码。  
This project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)** — see the [LICENSE](./LICENSE) file or [gnu.org/licenses/agpl-3.0](https://www.gnu.org/licenses/agpl-3.0.html) for details.
