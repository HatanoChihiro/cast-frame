(() => {
  const LANG_STORAGE_KEY = 'cast-frame-lang-v1';

  const EXACT_ZH_TO_EN = {
    // 顶部角标与抽屉头
    '布局 (E)': 'Layout (E)',
    '完成布局 (E)': 'Done (E)',
    '设置 (C)': 'Settings (C)',
    'CastFrame 控制台': 'CastFrame Studio',
    '面板 ·': 'Panel ·',
    '拖拽布局 · 方向键微调选中窗口': 'Layout · Arrows to nudge',
    '窗口': 'Windows',
    '模板': 'Templates',
    '外观': 'Appearance',
    '输出': 'Output',
    'OBS': 'OBS',

    // Tab 1: 窗口
    '演示窗口列表': 'Stage Windows',
    '全选': 'Select All',
    '画布拖拽': 'Canvas Edit',
    '+ 16:9 屏幕': '+ 16:9 Screen',
    '+ 摄像头': '+ Webcam',
    '+ 竖屏/弹幕': '+ 9:16 / Chat',
    '+ 自由框': '+ Freeform',
    '提示：按住': 'Tip: Hold',
    '或': 'or',
    '点击列表/画布可多选窗口对齐；': 'click to multi-select;',
    '可撤销': 'to undo',
    '仅选当前': 'Single Only',
    '左对齐': 'Align Left',
    '水平居中': 'Center X',
    '右对齐': 'Align Right',
    '顶对齐': 'Align Top',
    '垂直居中': 'Center Y',
    '底对齐': 'Align Bottom',
    '等宽': 'Same W',
    '等高': 'Same H',
    '水平等距': 'Distribute X',
    '垂直等距': 'Distribute Y',
    '当前选中窗口': 'Selected Window',
    '复制窗口': 'Duplicate',
    '删除': 'Delete',
    '复制样式': 'Copy Style',
    '粘贴样式': 'Paste Style',
    '样式应用到全部': 'Apply to All',
    '统一设置全部': 'Sync All',
    '窗口名称（用于 OBS 标识）': 'Window Name (for OBS)',
    '比例锁定': 'Aspect Lock',
    '锁定当前比例': 'Lock Current',
    '自由比例': 'Freeform',
    '窗口标题与文字样式': 'Title & Typography',
    '窗口标题风格': 'Window Chrome Style',
    '窗口标题与边框样式': 'Window Chrome & Title Style',
    '外置标题': 'Floating',
    '无标题': 'Frameless',
    '窗口标题文字': 'Window Title',
    '窗口顶栏文字': 'Titlebar Text',
    '外置标题文字': 'Floating Title Text',
    '外置标题样式（字体、位置与颜色）': 'Floating Title Style (Font, Position & Color)',
    '外置标题样式（字体与位置）': 'Floating Title Style (Font & Position)',
    '粗体': 'Bold',
    '斜体': 'Italic',
    '标题位置': 'Anchor',
    '左上角': 'Top Left',
    '顶部居中': 'Top Center',
    '右上角': 'Top Right',
    '左下角': 'Bottom Left',
    '底部居中': 'Bottom Center',
    '右下角': 'Bottom Right',
    '文字样式': 'Backdrop',
    '纯文字（贴边）': 'Plain (Flush)',
    '深色描边': 'Outlined',
    '文字描边': 'Outlined',
    '描边颜色': 'Stroke Color',
    '描边粗细': 'Stroke Width',
    '胶囊底色': 'Frosted Pill',
    '底色不透明度': 'Fill Opacity',
    '胶囊边框': 'Pill Border',
    '胶囊圆角': 'Pill Radius',
    '全圆角': 'Full',
    '自动': 'Auto',
    '位置偏移': 'Position Offset',
    '偏移归零': 'Reset Offset',
    '阴影颜色': 'Shadow Color',
    '胶带颜色': 'Tape Color',
    '纹理颜色': 'Pattern Color',
    '选择字体（内置预设 + 本机已安装字体）': 'Font Family (Presets + Local Fonts)',
    '读取本机字体': 'Load Local Fonts',
    '内置推荐风格': 'Built-in Presets',
    '跟随界面默认': 'Default UI Font',
    '工业无衬线 (Bahnschrift)': 'Geometric Sans (Bahnschrift)',
    '粗黑标题 (Impact)': 'Heavy Display (Impact)',
    '圆体可爱 (幼圆)': 'Rounded (YouYuan)',
    '等宽极客 (Mono)': 'Monospace (Mono)',
    '优雅衬线 (Serif)': 'Classic Serif (Serif)',
    '本机已安装字体': 'Installed Local Fonts',
    '搜索 / 自定义字体名（可选，优先于上方预设）': 'Search / Custom Font Name (Optional)',
    '字号': 'Size',
    '字距': 'Tracking',
    '水平偏移 X': 'Offset X',
    '垂直偏移 Y': 'Offset Y',
    '标题颜色': 'Title Color',
    '跟随边框': 'Match Border',
    '跟随': 'Auto',
    '文字不透明度': 'Text Opacity',
    '圆角、边框与阴影': 'Radius, Border & Shadow',
    '阴影': 'Shadow',
    '本地预览素材（仅浏览器预览）': 'Local Preview Media (Browser Only)',
    '宽 W': 'W',
    '高 H': 'H',
    '单屏自动适配': 'Auto-Fit 16:9',
    '窗口圆角': 'Corner Radius',
    '边框与阴影': 'Border & Shadow',
    '窗口阴影': 'Drop Shadow',
    '边框粗细': 'Border Width',
    '无': 'None',
    '线型': 'Style',
    '实线': 'Solid',
    '虚线': 'Dashed',
    '双线': 'Double',
    '边框色彩': 'Border Color Mode',
    '纯色选择': 'Solid Color',
    '边框颜色': 'Border Color',
    '跑马灯流动效果': 'Marquee Animation',
    'RGB 彩虹': 'RGB Rainbow',
    '跑马灯周期（越小越快）': 'Marquee Cycle (Lower = Faster)',
    '跟随主题': 'Theme Auto',
    '默认': 'Auto',
    '边框不透明度': 'Border Opacity',
    '外发光强度': 'Outer Glow',
    '关闭': 'Off',
    '当前窗口本地预览素材（仅浏览器预览）': 'Local Preview Media (Browser Only)',
    '载入视频 / 截图': 'Load Video / Image',
    '清空当前': 'Clear Current',
    '清空全部': 'Clear All',
    '暂停 / 播放': 'Play / Pause',
    '取消静音': 'Unmute',
    '静音': 'Mute',

    // Tab 2: 模板
    '保存当前布局为模板': 'Save Current Layout as Template',
    '标准单屏': 'Single Screen',
    '自定义配置': 'Custom Layout',
    '模板名称': 'Template Name',
    '分类标签': 'Category',
    '演示': 'Demo',
    '直播': 'Live',
    '录屏': 'Screencast',
    '游戏': 'Gaming',
    '教学': 'Teaching',
    '自定义': 'Custom',
    '另存为新模板': 'Save as New',
    '另存模板': 'Save New',
    '覆盖保存当前模板': 'Overwrite Current',
    '保存覆盖': 'Overwrite',
    '当前': 'Active',
    '内置场景模板': 'Built-In Templates',
    '我的自定义模板': 'My Custom Templates',
    '导出 JSON': 'Export JSON',
    '导入': 'Import',
    '复制链接': 'Copy URL',
    '标准单屏 · 演示模板': 'Standard Single Screen',
    '16:9 居中单屏 + 顶栏 + 字幕留白': 'Centered 16:9 + Top Bar + Subtitle Margin',
    '双屏对比 / 教学': 'Dual Screen / Teaching',
    '左 16:9 主操作区 + 右侧副屏/文档': 'Left 16:9 Main + Right Docs/Preview',
    '直播间 · 主屏 + 摄像头 + 弹幕': 'Livestream · Main + Cam + Chat',
    '16:9 主画面 + 右上 4:3 摄像头 + 右下弹幕区': '16:9 Main + 4:3 Cam + Chat Panel',
    '录屏画中画 · 亮色讲解': 'Screencast PiP · Light',
    '清爽亮色大屏 + 右下角讲解摄像头': 'Light Frosted Main + Presenter Cam',
    '游戏直播 · 无顶栏沉浸': 'Gaming Stream · Frameless',
    '隐藏顶栏 + 无边框游戏大屏 + 摄像头 + 弹幕': 'No Top Bar + Frameless Game + Cam + Chat',
    '竖屏直播 · 9:16 三段式': 'Vertical Live · 9:16 Stacked',
    '1080×1920 竖屏 · 上主画面 + 中摄像头 + 下弹幕区': '1080×1920 · Main + Webcam + Chat',

    // Tab 3: 外观
    '画布分辨率与方向（横屏切换时自动等比换算坐标）': 'Canvas Resolution (Auto-scales 1080P ↔ 2K)',
    '横屏 1080P': '1080P',
    '横屏 2K': '2K QHD',
    '竖屏 1080P': '9:16 Vertical',
    '顶部标题栏': 'Top Title Bar',
    '显示': 'Show',
    '标题栏宽度': 'Bar Width',
    '随窗口对齐': 'Match Windows',
    '画布通栏': 'Full Width',
    '左侧演示主题': 'Left Topic Title',
    '左侧品牌标签（可留空）': 'Brand Pill (Optional)',
    '右侧版本号': 'Version Badge',
    '右侧补充标签（可选）': 'Right Sub-Badge (Optional)',
    '主题与背景画面': 'Theme & Background',
    '界面明暗': 'Color Mode',
    '深色': 'Dark',
    '浅色': 'Light',
    '深色模式': 'Dark Mode',
    '浅色模式': 'Light Mode',
    '画布质感': 'Surface Style',
    '磨砂玻璃': 'Frosted Glass',
    '手账贴纸': 'Sticker Journal',
    '阴影风格': 'Shadow Style',
    '柔和': 'Soft',
    '硬边': 'Hard',
    '顶部装饰': 'Top Decor',
    '和纸胶带': 'Washi Tape',
    '斜纹胶带': 'Washi Tape',
    '双角胶带': 'Corner Tapes',
    '圆头图钉': 'Pushpin',
    '回形针': 'Paperclip',
    '糖果圆贴': 'Sticker Dots',
    '书签丝带': 'Ribbon Tab',
    '装饰颜色': 'Decor Color',
    '深色主题': 'Dark Presets',
    '亮色主题': 'Light Presets',
    '黑曜紫': 'Obsidian',
    '深空蓝': 'Midnight',
    '极光靛': 'Aurora',
    '暖墨金': 'Warm Ink',
    '纯暗灰': 'Matte',
    '蓝莓可可': 'Blueberry Cocoa',
    '晨雾紫': 'Mist Violet',
    '奶油纸': 'Cream',
    '晴空蓝': 'Sky Breeze',
    '青瓷绿': 'Celadon',
    '极简白': 'Alabaster',
    '奶油草莓': 'Cream Strawberry',
    '选择自定义背景图': 'Choose Local Image',
    '清除图片': 'Clear Image',
    '图片路径 / URL（OBS 同步推荐：右键图片「复制文件地址」直接粘贴）': 'Image Path / URL (Paste Windows path or ./bg.jpg for OBS)',
    '应用': 'Apply',
    '背景模糊度': 'Background Blur',
    '背景压暗遮罩': 'Darken Overlay',
    '背景柔白遮罩': 'Soft Light Overlay',
    '整体风格与强调色': 'Theme & Style',
    '整体主题与强调色': 'Theme & Accent Color',
    '窗口一键风格': 'Quick Window Style',
    '背景画面': 'Background',
    '纹理与暗角': 'Pattern & Vignette',
    '品牌强调色（联动顶栏徽章与高光）': 'Accent Color (Top Bar & Highlights)',
    '默认紫': 'Default Purple',
    '背景画面设计': 'Background Design',
    '预设': 'Presets',
    '渐变': 'Gradient',
    '纯色': 'Solid',
    '起始色': 'Start Color',
    '结束色': 'End Color',
    '渐变角度': 'Gradient Angle',
    '背景纯色': 'Solid Color',
    '背景纹理叠加': 'Background Pattern',
    '细网格': 'Grid',
    '点阵': 'Dots',
    '斜纹': 'Diagonal',
    '纹理不透明度': 'Pattern Opacity',
    '画布暗角': 'Canvas Vignette',
    '自定义背景图、模糊与遮罩': 'Custom Image, Blur & Overlay',
    '全部窗口一键风格': 'Global Window Style Presets',
    '经典 macOS': 'Classic macOS',
    '极简无框': 'Clean Frameless',
    '霓虹发光': 'Neon Glow',
    '流光跑马灯': 'Gradient Marquee',
    '外置大字标': 'Floating Title',
    'RGB 彩虹框': 'RGB Rainbow Frame',
    '手账贴纸风': 'Sticker Journal',
    '顶栏样式': 'Bar Style',
    '磨砂': 'Glass',
    '实色': 'Solid',
    '无底栏': 'Minimal',
    '顶栏尺寸': 'Bar Size',
    '紧凑': 'Compact',
    '标准': 'Standard',
    '醒目': 'Large',
    '底部字幕留白': 'Bottom Subtitle Margin',
    '底部字幕与辅助参考': 'Subtitle Margin & Guides',
    '画布辅助参考（OBS 录制前请关闭）': 'Canvas Guides (Hide before OBS recording)',
    '显示字幕安全区参考线': 'Show Subtitle Safe-Zone Guide',
    '显示各窗口镂空对齐信息': 'Show Window Cutout Guides',
    '撤销': 'Undo',
    '布局': 'Layout',
    '辅助线': 'Guides',
    '重置': 'Reset',
    '已将所选风格一键应用到全部窗口（按 Ctrl+Z 可撤销）': 'Applied style preset to all windows (Ctrl+Z to undo)',
    '确定重置为默认单屏模板吗？当前未保存为模板的布局与背景图将被清空。': 'Reset to the default single-screen template? Unsaved layout and background image will be cleared.',
    '底部字幕预留高度': 'Subtitle Margin Height',
    '底部字幕渐变托底（增强字幕可读性）': 'Bottom Subtitle Gradient Scrim',
    '显示字幕安全区参考线（录制前请关闭）': 'Show Subtitle Safe-Zone Guide',
    '显示各窗口镂空对齐信息（OBS 录制前请关闭）': 'Show Window Cutout Guides',

    // Tab 4: OBS
    '一键导入 OBS（推荐工作流）': 'One-Click OBS Scene URL',
    '一键复制当前 OBS 场景链接': 'Copy Current OBS Scene URL',
    'OBS WebSocket 自动对齐': 'OBS WebSocket Auto-Align',
    '未连接': 'Disconnected',
    '连接中...': 'Connecting...',
    '已连接': 'Connected',
    'WebSocket 地址': 'WebSocket URL',
    '密码（可选）': 'Password (Optional)',
    '连接 OBS': 'Connect OBS',
    '断开 OBS': 'Disconnect',
    '刷新来源': 'Refresh',
    '一键对齐全部': 'Align All',
    '目标 OBS 场景': 'Target OBS Scene',
    '画面适配方式': 'Bounds Fit',
    '等比适应(不裁)': 'Scale Inner',
    '等比铺满(裁剪)': 'Scale Outer',
    '拉伸铺满': 'Stretch',
    '演示台浏览器源（每个模板独立记住对应关系）': 'Stage Browser Source (Saved Per Template)',
    '确认对应关系后，修改/保存时自动无缝刷新 OBS': 'Auto-refresh OBS & align sources after applying',
    '位置 X': 'Pos X',
    '位置 Y': 'Pos Y',
    '宽度 W': 'Width W',
    '高度 H': 'Height H',
    '复制坐标': 'Copy Coords',
    '对齐': 'Align',
    '-- 绑定 OBS 采集源 --': '-- Bind OBS Source --',
    '-- 不自动刷新浏览器源 --': '-- Do Not Auto-Refresh --',
    '-- 未检测到浏览器源 --': '-- No Browser Source Found --',
    '复制全部窗口坐标': 'Copy All Window Coords',
    '重置为默认单屏模板': 'Reset to Default Template',
  };

  const PLACEHOLDER_ZH_TO_EN = {
    '主屏幕': 'Main Screen',
    '例如：MAIN / CAM / 主画面': 'e.g. MAIN / CAM / GAME',
    '点击下拉搜索或输入本机任意字体名': 'Search or type any system font name',
    '例如：B站直播间 / 教程录屏': 'e.g. Stream Layout / Tutorial',
    '输入名称另存为模板...': 'Template name to save...',
    '例如：核心功能演示与实战教程': 'e.g. Feature Walkthrough & Live Demo',
    '例如：新功能演示 / 直播中': 'e.g. Live / Tutorial',
    '如：D:\\壁纸\\bg.jpg 或 ./bg.jpg 或 https://...': 'e.g. D:\\bg.jpg or ./bg.jpg or https://...',
    '无密码留空': 'Optional',
    '自动': 'Auto',
    '跟随边框': 'Match Border',
  };

  const REGEX_ZH_TO_EN = [
    [/^窗口 #(\d+) 属性（样式同步全部）$/, 'Window #$1 (Syncing All)'],
    [/^窗口 #(\d+) 属性$/, 'Window #$1 Properties'],
    [/^已多选 (\d+) 个窗口（可直接一起拖动或对齐）$/, '$1 windows selected (drag or align together)'],
    [/^锁定当前 \(([^)]+)\)$/, 'Lock Current ($1)'],
    [/^OBS 透明镂空坐标（([^）]+)）$/, 'OBS Cutout Coordinates ($1)'],
    [/^检测到本机常用字体 \((\d+)\)$/, 'Detected Local Fonts ($1)'],
    [/^本机全部已安装字体 \((\d+)\)$/, 'All Installed System Fonts ($1)'],
    [/^(\d+) 个窗口 · (亮色|深色)$/, (_, n, t) => `${n} window(s) · ${t === '亮色' ? 'Light' : 'Dark'}`],
    [/^已确认同步：(.+) →「(.+)」$/, 'Synced: $1 → "$2"'],
    [/^已确认场景「(.+)」（未绑定自动刷新浏览器源）$/, 'Confirmed scene "$1" (no auto-refresh browser source)'],
    [/^待确认：请核对上方场景与浏览器源后点击「应用」，避免误覆盖其他画布$/, 'Pending: verify scene & browser source, then click "Apply"'],
    [/^提示：该垂直插件场景未向 OBS WebSocket 开放内部采集源列表.*$/, 'Note: This vertical plugin scene does not expose items to OBS WebSocket (browser source still auto-refreshes; align capture sources via Ctrl+E).'],
    [/^已开启画布拖拽布局.*$/, 'Canvas edit mode enabled (drag/resize windows, press E to exit)'],
    [/^已退出布局编辑模式$/, 'Exited canvas edit mode'],
    [/^已添加窗口：(.+)$/, 'Added window: $1'],
    [/^已复制窗口：(.+)$/, 'Duplicated window: $1'],
    [/^已删除窗口：(.+)$/, 'Deleted window: $1'],
    [/^至少需要保留 1 个演示窗口$/, 'At least 1 window is required'],
    [/^已完成批量对齐（按 Ctrl\+Z 可撤销）$/, 'Aligned selected windows (Ctrl+Z to undo)'],
    [/^已撤销上一步操作$/, 'Undid last action'],
    [/^没有可撤销的操作$/, 'Nothing to undo'],
    [/^已切换模板：(.+)$/, 'Switched template: $1'],
    [/^已保存新模板：(.+)$/, 'Saved new template: $1'],
    [/^已覆盖保存模板：(.+)$/, 'Updated template: $1'],
    [/^已删除模板：(.+)$/, 'Deleted template: $1'],
    [/^已重命名为：(.+)$/, 'Renamed to: $1'],
    [/^请先输入模板名称$/, 'Please enter a template name'],
    [/^已复制「(.+)」OBS 场景链接.*$/, 'Copied OBS scene URL for "$1"'],
    [/^已复制「(.+)」的样式.*$/, 'Copied style from "$1"'],
    [/^已将样式粘贴到「(.+)」$/, 'Pasted style to "$1"'],
    [/^已将「(.+)」的样式同步应用到全部 (\d+) 个窗口$/, 'Applied "$1" style to all $2 windows'],
    [/^已开启「统一设置全部」.*$/, 'Sync All enabled: style edits apply to all windows'],
    [/^已关闭「统一设置全部」.*$/, 'Sync All disabled: editing selected window only'],
    [/^已应用并刷新 OBS 浏览器源「(.+)」$/, 'Applied & refreshed OBS source "$1"'],
    [/^已连接 OBS（当前场景：(.+)）$/, 'Connected to OBS (Scene: $1)'],
    [/^已断开 OBS WebSocket 连接$/, 'Disconnected from OBS'],
    [/^已一键对齐 (\d+) 个已绑定的 OBS 采集源$/, 'Aligned $1 bound OBS source(s)'],
    [/^已将 OBS 来源「(.+)」对齐到「(.+)」$/, 'Aligned OBS "$1" → "$2"'],
    [/^已读取本机全部 (\d+) 款字体$/, 'Loaded all $1 installed system fonts'],
    [/^已检测 (\d+) 款本机常用字体.*$/, 'Detected $1 installed local fonts'],
    [/^跟随边框 \((#[0-9A-F]{6})\)$/, 'Match Border ($1)'],
    [/^已重置为默认单屏模板$/, 'Reset to default template'],
  ];

  const originalTextMap = new WeakMap();
  const originalAttrMap = new WeakMap();

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {
      // ignore
    }
    const nav = (navigator.language || 'zh-CN').toLowerCase();
    return nav.startsWith('zh') ? 'zh' : 'en';
  }

  let currentLang = detectInitialLang();

  function translateText(text, lang = currentLang) {
    if (lang !== 'en' || !text) return text;
    const trimmed = text.trim();
    if (!trimmed) return text;
    if (Object.prototype.hasOwnProperty.call(EXACT_ZH_TO_EN, trimmed)) {
      return text.replace(trimmed, EXACT_ZH_TO_EN[trimmed]);
    }
    for (const [regex, replacement] of REGEX_ZH_TO_EN) {
      if (regex.test(trimmed)) {
        return text.replace(trimmed, trimmed.replace(regex, replacement));
      }
    }
    return text;
  }

  function rememberAttr(el, attr) {
    let map = originalAttrMap.get(el);
    if (!map) {
      map = {};
      originalAttrMap.set(el, map);
    }
    if (!(attr in map)) {
      map[attr] = el.getAttribute(attr) || '';
    }
    return map[attr];
  }

  function translateSubtree(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      if (parent && parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE') {
        const curVal = node.nodeValue || '';
        const prevOrig = originalTextMap.get(node);
        // 若 DOM 动态写入了新的中文内容，同步更新原始记录
        if (prevOrig === undefined || (currentLang === 'zh' && curVal !== prevOrig)) {
          originalTextMap.set(node, curVal);
        } else if (/[\u4e00-\u9fa5]/.test(curVal) && curVal !== prevOrig) {
          originalTextMap.set(node, curVal);
        }
        const orig = originalTextMap.get(node);
        const nextVal = currentLang === 'en' ? translateText(orig, 'en') : orig;
        if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
      }
      node = walker.nextNode();
    }

    root.querySelectorAll('input[placeholder], optgroup[label]').forEach((el) => {
      if (el.hasAttribute('placeholder')) {
        const orig = rememberAttr(el, 'placeholder');
        const next = currentLang === 'en' ? PLACEHOLDER_ZH_TO_EN[orig] || translateText(orig, 'en') : orig;
        if (el.getAttribute('placeholder') !== next) el.setAttribute('placeholder', next);
      }
      if (el.tagName === 'OPTGROUP' && el.hasAttribute('label')) {
        const cur = el.getAttribute('label') || '';
        if (/[\u4e00-\u9fa5]/.test(cur)) {
          let map = originalAttrMap.get(el);
          if (!map) {
            map = {};
            originalAttrMap.set(el, map);
          }
          map.label = cur;
        }
        const orig = rememberAttr(el, 'label');
        const next = currentLang === 'en' ? translateText(orig, 'en') : orig;
        if (el.getAttribute('label') !== next) el.setAttribute('label', next);
      }
    });
  }

  function applyPageI18n() {
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.title =
      currentLang === 'en'
        ? 'CastFrame · Transparent Multi-Window Frame'
        : 'CastFrame · 透明多窗画框';

    translateSubtree(document.getElementById('control-drawer'));
    translateSubtree(document.getElementById('corner-trigger-zone'));

    const btn = document.getElementById('lang-toggle-btn');
    if (btn) {
      btn.textContent = currentLang === 'en' ? '中' : 'EN';
      btn.title = currentLang === 'en' ? '切换为简体中文' : 'Switch to English';
    }
    const ghBtn = document.getElementById('github-link-btn');
    if (ghBtn) {
      const ghLabel = currentLang === 'en' ? 'GitHub Repository & Support' : 'GitHub 仓库 / 支持与反馈';
      ghBtn.title = ghLabel;
      ghBtn.setAttribute('aria-label', ghLabel);
    }
  }

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch {
      // ignore
    }
    applyPageI18n();
  }

  window.CastFrameI18n = {
    getLang: () => currentLang,
    setLang,
    toggleLang: () => setLang(currentLang === 'en' ? 'zh' : 'en'),
    t: (text) => translateText(text, currentLang),
    apply: applyPageI18n,
  };
})();
