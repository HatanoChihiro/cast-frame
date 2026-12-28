(() => {
  const ORIENTATION_SIZES = {
    landscape: { w: 1920, h: 1080, label: '横屏 1080P (1920×1080)' },
    'landscape-2k': { w: 2560, h: 1440, label: '横屏 2K (2560×1440)' },
    portrait: { w: 1080, h: 1920, label: '竖屏 1080P (1080×1920)' },
  };
  const MAX_UNDO_STEPS = 25;

  function normalizeOrientation(o) {
    return Object.prototype.hasOwnProperty.call(ORIENTATION_SIZES, o) ? o : 'landscape';
  }

  let CANVAS_W = 1920;
  let CANVAS_H = 1080;
  const TOP_BAR_TOP = 22;
  const TOP_BAR_H = 60;
  const GAP_TOP_TO_MOCKUP = 16;
  const GAP_MOCKUP_TO_SUBTITLE = 14;
  const CHROME_BAR_H = 36;
  const DEFAULT_RADIUS = 14;
  const MIN_WIN_W = 120;
  const MIN_WIN_H = 80;
  const SNAP_THRESHOLD = 10;

  const STORAGE_KEY_V1 = 'wna-demo-stage-state-v1';
  const STORAGE_KEY = 'wna-demo-stage-state-v2';
  const TEMPLATES_KEY = 'wna-demo-stage-templates-v1';
  const OBS_WS_CONFIG_KEY = 'wna-demo-stage-obs-ws-v1';
  const TEMPLATE_OBS_BINDINGS_KEY = 'cast-frame-tpl-obs-bindings-v1';
  const IDB_NAME = 'wna-demo-stage-assets';
  const IDB_STORE = 'blobs';
  const IDB_BG_KEY = 'custom-bg-image';

  const ASPECT_RATIOS = {
    '16:9': 16 / 9,
    '4:3': 4 / 3,
    '1:1': 1,
    '9:16': 9 / 16,
    custom: null,
    free: null,
  };

  const LIGHT_PRESETS = new Set([
    'mist-violet',
    'cream-paper',
    'sky-breeze',
    'celadon-mint',
    'pure-alabaster',
    'strawberry-cream',
  ]);
  const NO_GLOW_PRESETS = new Set(['matte', 'pure-alabaster']);
  const LEGACY_STICKER_PRESETS = new Set(['strawberry-cream', 'blueberry-night']);
  const PRESET_META = {
    'strawberry-cream': {
      patternColor: '#b56876',
      dimColor: '#fff9f5',
      sticker: {
        ink: '#5c3d34',
        surface: '#fffdf9',
        surfaceAlt: '#ffefe6',
        shadow: 'rgba(92, 61, 52, 0.86)',
        text: '#4f352e',
        pillBg: '#f8e6ea',
        pillText: '#58333c',
        badgeBg: '#fbf0db',
        badgeText: '#563f26',
        accent: '#c87d87',
        accentText: '#fffaf7',
        brandDot: '#f5d07a',
      },
      tape: {
        a: 'rgba(219, 162, 172, 0.84)',
        aStripe: 'rgba(255, 245, 238, 0.94)',
        b: 'rgba(245, 208, 122, 0.78)',
        bStripe: 'rgba(255, 250, 242, 0.94)',
        border: 'rgba(92, 61, 52, 0.42)',
        shadow: 'rgba(92, 61, 52, 0.22)',
      },
      decor: {
        solid: '#d48490',
        alt: '#f5d07a',
        ink: '#5c3d34',
        stripe: '#fffaf7',
      },
    },
    'blueberry-night': {
      patternColor: '#d694a3',
      dimColor: '#1d1724',
      sticker: {
        ink: '#6b5375',
        surface: '#241c2d',
        surfaceAlt: '#2c2237',
        shadow: '#100b14',
        text: '#f6ecf2',
        pillBg: '#322640',
        pillText: '#f3d9e2',
        badgeBg: '#352a45',
        badgeText: '#f5d07a',
        accent: '#d694a3',
        accentText: '#2c1522',
        brandDot: '#f5d07a',
      },
      tape: {
        a: 'rgba(214, 148, 163, 0.62)',
        aStripe: 'rgba(74, 56, 86, 0.82)',
        b: 'rgba(181, 154, 214, 0.58)',
        bStripe: 'rgba(62, 48, 78, 0.84)',
        border: 'rgba(246, 236, 242, 0.28)',
        shadow: 'rgba(16, 11, 20, 0.55)',
      },
      decor: {
        solid: '#d694a3',
        alt: '#b59ad6',
        ink: '#f6ecf2',
        stripe: '#241c2d',
      },
    },
  };

  function resolveSurfaceStyle(rawSurface, rawPreset) {
    if (rawSurface === 'sticker' || rawSurface === 'glass') return rawSurface;
    return LEGACY_STICKER_PRESETS.has(rawPreset) ? 'sticker' : 'glass';
  }

  function getLegacyWindowDefaults(rawState) {
    if (rawState && rawState.surfaceStyle === undefined && LEGACY_STICKER_PRESETS.has(rawState.preset)) {
      return { shadowStyle: 'hard', windowDecor: 'tape' };
    }
    return { shadowStyle: 'soft', windowDecor: 'none' };
  }

  // ==================== 内置场景模板 ====================
  const BUILTIN_TEMPLATES = [
    {
      id: 'builtin-plugin-demo',
      name: '标准单屏 · 演示模板',
      category: '演示',
      description: '16:9 居中单屏 + 顶栏 + 字幕留白',
      builtin: true,
      snapshot: {
        showTopBar: true,
        topBarAlign: 'auto',
        topic: '功能演示与教程录制',
        brand: 'CastFrame',
        version: 'v1.0',
        subBadge: '',
        theme: 'dark',
        preset: 'obsidian',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 22,
        subtitleHeight: 104,
        showSubtitleScrim: true,
        windows: [
          {
            id: 'win-1',
            name: '主屏幕',
            x: 224,
            y: 134,
            w: 1472,
            h: 828,
            aspectRatio: '16:9',
            chromeStyle: 'macos',
            windowTitle: '演示窗口',
            radius: 14,
            autoFit: true,
          },
        ],
      },
    },
    {
      id: 'builtin-dual-screen',
      name: '双屏对比 / 教学',
      category: '教学',
      description: '左 16:9 主操作区 + 右侧副屏/文档',
      builtin: true,
      snapshot: {
        showTopBar: true,
        topBarAlign: 'full',
        topic: '双屏联动演示与实时预览',
        brand: 'CastFrame',
        version: 'Dual View',
        subBadge: '教学模式',
        theme: 'dark',
        preset: 'midnight',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 20,
        subtitleHeight: 88,
        showSubtitleScrim: true,
        windows: [
          {
            id: 'win-1',
            name: '主操作屏',
            x: 48,
            y: 184,
            w: 1184,
            h: 666,
            aspectRatio: '16:9',
            chromeStyle: 'macos',
            windowTitle: '主操作窗口',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-2',
            name: '右侧副屏',
            x: 1256,
            y: 184,
            w: 616,
            h: 666,
            aspectRatio: 'free',
            chromeStyle: 'macos',
            windowTitle: '实时预览 / 文档',
            radius: 14,
            autoFit: false,
          },
        ],
      },
    },
    {
      id: 'builtin-livestream',
      name: '直播间 · 主屏 + 摄像头 + 弹幕',
      category: '直播',
      description: '16:9 主画面 + 右上 4:3 摄像头 + 右下弹幕区',
      builtin: true,
      snapshot: {
        showTopBar: true,
        topBarAlign: 'full',
        topic: '今日直播主题 · 开发与闲聊',
        brand: 'LIVE',
        version: '直播中',
        subBadge: '欢迎提问',
        theme: 'dark',
        preset: 'aurora',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 18,
        subtitleHeight: 0,
        showSubtitleScrim: false,
        windows: [
          {
            id: 'win-1',
            name: '直播主画面',
            x: 40,
            y: 164,
            w: 1440,
            h: 810,
            aspectRatio: '16:9',
            chromeStyle: 'macos',
            windowTitle: '主屏幕采集',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-2',
            name: '主播摄像头',
            x: 1504,
            y: 128,
            w: 376,
            h: 282,
            aspectRatio: '4:3',
            chromeStyle: 'frameless',
            windowTitle: '摄像头',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-3',
            name: '弹幕 / 聊天室',
            x: 1504,
            y: 430,
            w: 376,
            h: 544,
            aspectRatio: 'free',
            chromeStyle: 'frameless',
            windowTitle: '聊天室',
            radius: 14,
            autoFit: false,
          },
        ],
      },
    },
    {
      id: 'builtin-screencast-pip',
      name: '录屏画中画 · 亮色讲解',
      category: '录屏',
      description: '清爽亮色大屏 + 右下角讲解摄像头',
      builtin: true,
      snapshot: {
        showTopBar: true,
        topBarAlign: 'full',
        topic: '功能演示与实操录屏教程',
        brand: 'ScreenCast',
        version: '1080P',
        subBadge: '实操演示',
        theme: 'light',
        preset: 'mist-violet',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 0,
        subtitleHeight: 76,
        showSubtitleScrim: true,
        windows: [
          {
            id: 'win-1',
            name: '录屏主画面',
            x: 48,
            y: 156,
            w: 1408,
            h: 792,
            aspectRatio: '16:9',
            chromeStyle: 'macos',
            windowTitle: '桌面录屏',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-2',
            name: '讲解摄像头',
            x: 1480,
            y: 654,
            w: 392,
            h: 294,
            aspectRatio: '4:3',
            chromeStyle: 'frameless',
            windowTitle: '摄像头',
            radius: 18,
            autoFit: false,
          },
        ],
      },
    },
    {
      id: 'builtin-gaming',
      name: '游戏直播 · 无顶栏沉浸',
      category: '游戏',
      description: '隐藏顶栏 + 无边框游戏大屏 + 摄像头 + 弹幕',
      builtin: true,
      snapshot: {
        showTopBar: false,
        topBarAlign: 'full',
        topic: '游戏实况直播',
        brand: 'GAMING',
        version: '60FPS',
        subBadge: '',
        theme: 'dark',
        preset: 'warm',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 20,
        subtitleHeight: 0,
        showSubtitleScrim: false,
        windows: [
          {
            id: 'win-1',
            name: '游戏画面',
            x: 36,
            y: 126,
            w: 1472,
            h: 828,
            aspectRatio: '16:9',
            chromeStyle: 'frameless',
            windowTitle: '游戏采集',
            radius: 12,
            autoFit: false,
          },
          {
            id: 'win-2',
            name: '主播摄像头',
            x: 1532,
            y: 126,
            w: 352,
            h: 264,
            aspectRatio: '4:3',
            chromeStyle: 'frameless',
            windowTitle: '摄像头',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-3',
            name: '弹幕 / 状态',
            x: 1532,
            y: 414,
            w: 352,
            h: 540,
            aspectRatio: 'free',
            chromeStyle: 'frameless',
            windowTitle: '弹幕区',
            radius: 14,
            autoFit: false,
          },
        ],
      },
    },
    {
      id: 'builtin-portrait-live',
      name: '竖屏直播 · 9:16 三段式',
      category: '直播',
      description: '1080×1920 竖屏 · 上主画面 + 中摄像头 + 下弹幕区',
      builtin: true,
      snapshot: {
        orientation: 'portrait',
        showTopBar: true,
        topBarAlign: 'full',
        topic: '竖屏直播中 · 欢迎互动交流',
        brand: 'LIVE 9:16',
        version: '直播中',
        subBadge: '',
        theme: 'dark',
        preset: 'aurora',
        bgUrl: '',
        bgBlur: 0,
        bgDim: 18,
        subtitleHeight: 0,
        showSubtitleScrim: false,
        windows: [
          {
            id: 'win-1',
            name: '主画面',
            x: 36,
            y: 140,
            w: 1008,
            h: 567,
            aspectRatio: '16:9',
            chromeStyle: 'macos',
            windowTitle: '主画面采集',
            radius: 14,
            autoFit: false,
          },
          {
            id: 'win-2',
            name: '主播摄像头',
            x: 36,
            y: 731,
            w: 1008,
            h: 567,
            aspectRatio: '16:9',
            chromeStyle: 'frameless',
            windowTitle: '摄像头',
            radius: 16,
            borderWidth: 2,
            borderColor: '#a78bfa',
            borderOpacity: 75,
            borderGlow: 12,
            autoFit: false,
          },
          {
            id: 'win-3',
            name: '弹幕 / 互动区',
            x: 36,
            y: 1322,
            w: 1008,
            h: 540,
            aspectRatio: 'free',
            chromeStyle: 'frameless',
            windowTitle: '弹幕互动',
            radius: 14,
            autoFit: false,
          },
        ],
      },
    },
  ];

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeDefaultState() {
    return {
      activeTemplateId: BUILTIN_TEMPLATES[0].id,
      orientation: 'landscape',
      surfaceStyle: 'glass',
      accentColor: '',
      bgMode: 'preset',
      bgSolidColor: '#121524',
      bgGradStart: '#0f172a',
      bgGradEnd: '#312e81',
      bgGradAngle: 135,
      bgPattern: 'none',
      bgPatternOpacity: 14,
      bgPatternColor: '',
      bgVignette: 0,
      topBarStyle: 'glass',
      topBarSize: 'md',
      showSubtitleGuide: false,
      showEmptyHint: false,
      ...cloneData(BUILTIN_TEMPLATES[0].snapshot),
    };
  }

  let state = makeDefaultState();
  let customTemplates = [];
  let selectedWindowId = 'win-1';
  let selectedWindowIds = new Set(['win-1']);
  let editMode = false;
  let isEmbeddedUrlConfig = false;
  let copiedWindowStyle = null;
  let syncAllWindowStyle = false;
  const undoStack = [];
  let currentCanvasScale = 1;
  let customBgObjectUrl = '';
  // 每个窗口独立的本地预览媒体：{ [winId]: { type: 'video'|'image', url: string, muted: boolean } }
  const previewMediaMap = new Map();

  // ==================== DOM 引用 ====================
  const $ = (id) => document.getElementById(id);
  const viewportShell = $('viewport-shell');
  const stageCanvas = $('stage-canvas');
  const bgSvg = $('bg-svg');
  const maskBgRect = $('mask-bg-rect');
  const previewMediaContainer = $('preview-media-container');
  const cutoutHolesGroup = $('cutout-holes-group');
  const bgPresetBase = $('bg-preset-base');
  const bgPresetGlow = $('bg-preset-glow');
  const bgCustomGrad = $('bg-custom-grad');
  const bgCustomGradStop1 = $('bg-custom-grad-stop1');
  const bgCustomGradStop2 = $('bg-custom-grad-stop2');
  const bgCustomImage = $('bg-custom-image');
  const bgPatternOverlay = $('bg-pattern-overlay');
  const bgBlurNode = $('bg-blur-node');
  const bgDimOverlay = $('bg-dim-overlay');
  const bgVignetteOverlay = $('bg-vignette-overlay');
  const subtitleScrim = $('subtitle-scrim');

  const topBar = $('top-bar');
  const brandPill = $('brand-pill');
  const brandDivider = $('brand-divider');
  const topicTitle = $('topic-title');
  const subtitleBadge = $('subtitle-badge');
  const versionBadge = $('version-badge');

  const windowsContainer = $('windows-container');
  const snapGuidesLayer = $('snap-guides-layer');
  const subtitleGuide = $('subtitle-guide');
  const subtitleGuideLabel = $('subtitle-guide-label');

  const toggleEditBtn = $('toggle-edit-btn');
  const cornerEditLabel = $('corner-edit-label');
  const openControlsBtn = $('open-controls-btn');
  const closeControlsBtn = $('close-controls-btn');
  const langToggleBtn = $('lang-toggle-btn');
  const controlDrawer = $('control-drawer');
  const drawerTabs = $('drawer-tabs');

  // Tab 1: 窗口
  const selectAllWinsBtn = $('select-all-wins-btn');
  const toggleEditMode = $('toggle-edit-mode');
  const windowListEl = $('window-list');
  const multiAlignBar = $('multi-align-bar');
  const multiAlignLabel = $('multi-align-label');
  const clearMultiSelectBtn = $('clear-multi-select-btn');
  const btnDistX = $('btn-dist-x');
  const btnDistY = $('btn-dist-y');
  const selectedWindowSection = $('selected-window-section');
  const selectedWindowHeading = $('selected-window-heading');
  const winDuplicateBtn = $('win-duplicate-btn');
  const winDeleteBtn = $('win-delete-btn');
  const winCopyStyleBtn = $('win-copy-style-btn');
  const winPasteStyleBtn = $('win-paste-style-btn');
  const winApplyStyleAllBtn = $('win-apply-style-all-btn');
  const toggleSyncAllStyle = $('toggle-sync-all-style');
  const inputWinName = $('input-win-name');
  const inputWinAspect = $('input-win-aspect');
  const optWinAspectCustom = $('opt-win-aspect-custom');
  const chromeStyleSwitch = $('chrome-style-switch');
  const fieldWinTitle = $('field-win-title');
  const labelWinTitle = $('label-win-title');
  const inputWindowTitle = $('input-window-title');
  const floatingTitleOptions = $('floating-title-options');
  const toggleTitleBold = $('toggle-title-bold');
  const toggleTitleItalic = $('toggle-title-italic');
  const inputTitlePos = $('input-title-pos');
  const inputTitleBackdrop = $('input-title-backdrop');
  const floatingOutlineOptions = $('floating-outline-options');
  const inputTitleStrokeColor = $('input-title-stroke-color');
  const inputTitleStrokeColorHex = $('input-title-stroke-color-hex');
  const resetTitleStrokeColorBtn = $('reset-title-stroke-color-btn');
  const inputTitleStrokeWidth = $('input-title-stroke-width');
  const valTitleStrokeWidth = $('val-title-stroke-width');
  const floatingPillOptions = $('floating-pill-options');
  const inputTitlePillBg = $('input-title-pill-bg');
  const inputTitlePillBgHex = $('input-title-pill-bg-hex');
  const resetTitlePillBgBtn = $('reset-title-pill-bg-btn');
  const inputTitlePillOpacity = $('input-title-pill-opacity');
  const valTitlePillOpacity = $('val-title-pill-opacity');
  const fieldTitlePillBorder = $('field-title-pill-border');
  const inputTitlePillBorder = $('input-title-pill-border');
  const inputTitlePillBorderHex = $('input-title-pill-border-hex');
  const resetTitlePillBorderBtn = $('reset-title-pill-border-btn');
  const inputTitlePillBw = $('input-title-pill-bw');
  const valTitlePillBw = $('val-title-pill-bw');
  const inputTitlePillRadius = $('input-title-pill-radius');
  const valTitlePillRadius = $('val-title-pill-radius');
  const resetTitleOffsetBtn = $('reset-title-offset-btn');
  const inputTitleFontPreset = $('input-title-font-preset');
  const localFontsOptgroup = $('local-fonts-optgroup');
  const localFontsDatalist = $('local-fonts-datalist');
  const loadLocalFontsBtn = $('load-local-fonts-btn');
  const inputTitleFontCustom = $('input-title-font-custom');
  const inputTitleSize = $('input-title-size');
  const valTitleSize = $('val-title-size');
  const inputTitleSpacing = $('input-title-spacing');
  const valTitleSpacing = $('val-title-spacing');
  const inputTitleOx = $('input-title-ox');
  const valTitleOx = $('val-title-ox');
  const inputTitleOy = $('input-title-oy');
  const valTitleOy = $('val-title-oy');
  const valTitleColor = $('val-title-color');
  const resetTitleColorBtn = $('reset-title-color-btn');
  const titleColorSwatches = $('title-color-swatches');
  const inputTitleColor = $('input-title-color');
  const inputTitleColorHex = $('input-title-color-hex');
  const inputTitleOpacity = $('input-title-opacity');
  const valTitleOpacity = $('val-title-opacity');
  const inputWinX = $('input-win-x');
  const inputWinY = $('input-win-y');
  const inputWinW = $('input-win-w');
  const inputWinH = $('input-win-h');
  const winCenterXBtn = $('win-center-x-btn');
  const winCenterYBtn = $('win-center-y-btn');
  const winAutofitBtn = $('win-autofit-btn');
  const inputWinRadius = $('input-win-radius');
  const valWinRadius = $('val-win-radius');
  const winShadowSwitch = $('win-shadow-switch');
  const fieldWinShadowColor = $('field-win-shadow-color');
  const inputWinShadowColor = $('input-win-shadow-color');
  const inputWinShadowColorHex = $('input-win-shadow-color-hex');
  const resetWinShadowColorBtn = $('reset-win-shadow-color-btn');
  const fieldWinDecor = $('field-win-decor');
  const inputWinDecor = $('input-win-decor');
  const fieldWinDecorColor = $('field-win-decor-color');
  const inputWinDecorColor = $('input-win-decor-color');
  const inputWinDecorColorHex = $('input-win-decor-color-hex');
  const resetWinDecorColorBtn = $('reset-win-decor-color-btn');
  const inputWinBorderWidth = $('input-win-border-width');
  const valWinBorderWidth = $('val-win-border-width');
  const fieldWinBorderStyle = $('field-win-border-style');
  const inputWinBorderStyle = $('input-win-border-style');
  const valWinBorderColor = $('val-win-border-color');
  const winBorderColorBlock = $('win-border-color-block');
  const winBorderModeSwitch = $('win-border-mode-switch');
  const winBorderSolidPanel = $('win-border-solid-panel');
  const winBorderGradientPanel = $('win-border-gradient-panel');
  const winBorderSwatches = $('win-border-swatches');
  const inputWinBorderColor = $('input-win-border-color');
  const inputWinBorderColorHex = $('input-win-border-color-hex');
  const winBorderGradPresets = $('win-border-grad-presets');
  const winBorderGradColorsRow = $('win-border-grad-colors-row');
  const inputWinBorderG1 = $('input-win-border-g1');
  const inputWinBorderG1Hex = $('input-win-border-g1-hex');
  const inputWinBorderG2 = $('input-win-border-g2');
  const inputWinBorderG2Hex = $('input-win-border-g2-hex');
  const fieldWinBorderGradAngle = $('field-win-border-grad-angle');
  const inputWinBorderGradAngle = $('input-win-border-grad-angle');
  const valWinBorderGradAngle = $('val-win-border-grad-angle');
  const toggleWinBorderMarquee = $('toggle-win-border-marquee');
  const toggleWinBorderRainbow = $('toggle-win-border-rainbow');
  const fieldWinBorderMarqueeSpeed = $('field-win-border-marquee-speed');
  const inputWinBorderMarqueeSpeed = $('input-win-border-marquee-speed');
  const valWinBorderMarqueeSpeed = $('val-win-border-marquee-speed');
  const fieldWinBorderOpacity = $('field-win-border-opacity');
  const inputWinBorderOpacity = $('input-win-border-opacity');
  const valWinBorderOpacity = $('val-win-border-opacity');
  const inputWinBorderGlow = $('input-win-border-glow');
  const valWinBorderGlow = $('val-win-border-glow');
  const inputMediaFile = $('input-media-file');
  const clearMediaBtn = $('clear-media-btn');
  const clearAllMediaBtn = $('clear-all-media-btn');
  const videoControlsRow = $('video-controls-row');
  const togglePlayBtn = $('toggle-play-btn');
  const toggleMuteBtn = $('toggle-mute-btn');

  // Tab 2: 模板
  const activeTemplateBadge = $('active-template-badge');
  const inputTplName = $('input-tpl-name');
  const inputTplCategory = $('input-tpl-category');
  const saveNewTplBtn = $('save-new-tpl-btn');
  const updateCurTplBtn = $('update-cur-tpl-btn');
  const builtinTemplateList = $('builtin-template-list');
  const customTemplateList = $('custom-template-list');
  const exportTplsBtn = $('export-tpls-btn');
  const importTplsFile = $('import-tpls-file');

  // Tab 3: 外观
  const orientationSwitch = $('orientation-switch');
  const valAccentColor = $('val-accent-color');
  const accentColorSwatches = $('accent-color-swatches');
  const inputAccentColor = $('input-accent-color');
  const inputAccentColorHex = $('input-accent-color-hex');
  const bgModeSwitch = $('bg-mode-switch');
  const bgModePresetPanel = $('bg-mode-preset-panel');
  const bgModeGradientPanel = $('bg-mode-gradient-panel');
  const bgModeSolidPanel = $('bg-mode-solid-panel');
  const inputBgGradStart = $('input-bg-grad-start');
  const inputBgGradStartHex = $('input-bg-grad-start-hex');
  const inputBgGradEnd = $('input-bg-grad-end');
  const inputBgGradEndHex = $('input-bg-grad-end-hex');
  const inputBgGradAngle = $('input-bg-grad-angle');
  const valBgGradAngle = $('val-bg-grad-angle');
  const inputBgSolidColor = $('input-bg-solid-color');
  const inputBgSolidColorHex = $('input-bg-solid-color-hex');
  const bgPatternSwitch = $('bg-pattern-switch');
  const fieldBgPatternColor = $('field-bg-pattern-color');
  const inputBgPatternColor = $('input-bg-pattern-color');
  const inputBgPatternColorHex = $('input-bg-pattern-color-hex');
  const resetBgPatternColorBtn = $('reset-bg-pattern-color-btn');
  const fieldBgPatternOpacity = $('field-bg-pattern-opacity');
  const inputBgPatternOpacity = $('input-bg-pattern-opacity');
  const valBgPatternOpacity = $('val-bg-pattern-opacity');
  const inputBgVignette = $('input-bg-vignette');
  const valBgVignette = $('val-bg-vignette');
  const globalWindowStylePresets = $('global-window-style-presets');
  const toggleTopBar = $('toggle-top-bar');
  const topBarFields = $('top-bar-fields');
  const topbarAlignSwitch = $('topbar-align-switch');
  const topbarStyleSwitch = $('topbar-style-switch');
  const topbarSizeSwitch = $('topbar-size-switch');
  const inputTopic = $('input-topic');
  const inputBrand = $('input-brand');
  const inputVersion = $('input-version');
  const inputSubBadge = $('input-sub-badge');
  const themeModeSwitch = $('theme-mode-switch');
  const surfaceStyleSwitch = $('surface-style-switch');
  const presetGrid = $('preset-grid');
  const presetGridLight = $('preset-grid-light');
  const inputBgFile = $('input-bg-file');
  const clearBgBtn = $('clear-bg-btn');
  const inputBgUrl = $('input-bg-url');
  const applyBgUrlBtn = $('apply-bg-url-btn');
  const fieldBgBlur = $('field-bg-blur');
  const inputBgBlur = $('input-bg-blur');
  const valBgBlur = $('val-bg-blur');
  const labelBgDim = $('label-bg-dim');
  const inputBgDim = $('input-bg-dim');
  const valBgDim = $('val-bg-dim');
  const inputSubtitleHeight = $('input-subtitle-height');
  const valSubtitleHeight = $('val-subtitle-height');
  const fieldSubtitleScrim = $('field-subtitle-scrim');
  const toggleSubtitleScrim = $('toggle-subtitle-scrim');
  const toggleSubtitleGuide = $('toggle-subtitle-guide');
  const toggleEmptyHint = $('toggle-empty-hint');

  // 统一底栏
  const footerGuidesPopover = $('footer-guides-popover');
  const footerUndoBtn = $('footer-undo-btn');
  const footerEditBtn = $('footer-edit-btn');
  const footerGuidesBtn = $('footer-guides-btn');
  const footerCopyUrlBtn = $('footer-copy-url-btn');

  // Tab 4: OBS
  const obsWsStatus = $('obs-ws-status');
  const inputObsWsUrl = $('input-obs-ws-url');
  const inputObsWsPass = $('input-obs-ws-pass');
  const obsWsConnectBtn = $('obs-ws-connect-btn');
  const obsWsRefreshBtn = $('obs-ws-refresh-btn');
  const obsAlignAllBtn = $('obs-align-all-btn');
  const obsWsConnectedPanel = $('obs-ws-connected-panel');
  const inputObsScene = $('input-obs-scene');
  const inputObsBoundsType = $('input-obs-bounds-type');
  const inputObsBrowserSource = $('input-obs-browser-source');
  const obsApplyBindingBtn = $('obs-apply-binding-btn');
  const obsBindingHint = $('obs-binding-hint');
  const toggleObsLiveSync = $('toggle-obs-live-sync');
  const obsCoordsHeading = $('obs-coords-heading');
  const obsCoordsList = $('obs-coords-list');
  const copyAllCoordsBtn = $('copy-all-coords-btn');
  const copyUrlBtn = $('copy-url-btn');
  const resetAllBtn = $('reset-all-btn');
  const toastEl = $('toast');

  // ==================== OBS WebSocket v5 状态 ====================
  let obsSocket = null;
  let obsConnected = false;
  let obsConnecting = false;
  let obsReqSeq = 0;
  const obsPendingReqs = new Map();
  let obsScenes = [];
  const obsSceneMetaMap = new Map(); // sceneName -> { sceneName, sceneUuid, canvasUuid, canvasName }
  let obsCurrentScene = '';
  let obsSceneItems = [];
  let obsSceneItemsUnsupported = false;
  let obsBrowserNames = [];
  let obsBrowserSourceName = '';
  let obsBindingConfirmed = false;
  let templateObsBindings = {}; // { [templateId]: { obsSceneName, obsBrowserSourceName } }
  let obsBoundsType = 'OBS_BOUNDS_SCALE_INNER';
  let obsLiveSync = true;
  let obsAutoSyncTimer = null;

  // ==================== 工具函数 ====================
  function buildRoundedRectPath(x, y, w, h, rTop, rBottom) {
    const rt = Math.max(0, Math.min(rTop, w / 2, h / 2));
    const rb = Math.max(0, Math.min(rBottom, w / 2, h / 2));
    return [
      `M ${x + rt} ${y}`,
      `H ${x + w - rt}`,
      rt ? `A ${rt} ${rt} 0 0 1 ${x + w} ${y + rt}` : '',
      `V ${y + h - rb}`,
      rb ? `A ${rb} ${rb} 0 0 1 ${x + w - rb} ${y + h}` : '',
      `H ${x + rb}`,
      rb ? `A ${rb} ${rb} 0 0 1 ${x} ${y + h - rb}` : '',
      `V ${y + rt}`,
      rt ? `A ${rt} ${rt} 0 0 1 ${x + rt} ${y}` : '',
      'Z',
    ].filter(Boolean).join(' ');
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeBgUrl(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
      s = s.slice(1, -1).trim();
    }
    // 支持直接粘贴 Windows 文件绝对路径（如 D:\Pictures\bg.png）自动转为 file:/// URI
    if (/^[a-zA-Z]:[\\/]/.test(s)) {
      const unixPath = s.replace(/\\/g, '/');
      return encodeURI(`file:///${unixPath}`).replace(/#/g, '%23');
    }
    return s;
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(2)})`;
  }

  function normalizeHexColor(raw) {
    let s = String(raw || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return '';
    return `#${s.toLowerCase()}`;
  }

  function getActiveTopBarHeight() {
    if (state.topBarSize === 'sm') return 46;
    if (state.topBarSize === 'lg') return 74;
    return TOP_BAR_H;
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function encodeConfigToParam(snapshot) {
    const json = JSON.stringify(snapshot);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeConfigFromParam(encoded) {
    try {
      const base64 = String(encoded).replace(/-/g, '+').replace(/_/g, '/');
      const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
      const binary = atob(base64 + pad);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function buildObsSceneUrl(snapshot) {
    const baseUrl = window.location.href.split(/[?#]/)[0];
    const encoded = encodeConfigToParam(snapshot);
    return `${baseUrl}?cfg=${encoded}`;
  }

  async function copyObsSceneUrl(snapshot, label, warnLocalBg = false) {
    const url = buildObsSceneUrl(snapshot);
    try {
      await navigator.clipboard.writeText(url);
      if (warnLocalBg) {
        showToast(`已复制「${label}」OBS 链接（提示：自定义背景图请放到 cast-frame 目录并填相对路径，OBS 才能加载）`);
      } else {
        showToast(`已复制「${label}」OBS 场景链接，直接粘贴到 OBS 浏览器源即可`);
      }
    } catch {
      showToast('复制失败，请检查浏览器剪贴板权限');
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const translated = window.CastFrameI18n ? window.CastFrameI18n.t(msg) : msg;
    toastEl.textContent = translated;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // ==================== IndexedDB 背景图存储 ====================
  function openAssetDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveBlobByKey(key, blob) {
    try {
      const db = await openAssetDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }

  async function loadBlobByKey(key) {
    try {
      const db = await openAssetDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function deleteBlobByKey(key) {
    try {
      const db = await openAssetDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
  }

  // ==================== 窗口几何计算 ====================
  function computeAutoFitRect(chromeStyle) {
    const hasTitlebar = chromeStyle === 'macos' || chromeStyle === 'windows';
    const chromeH = hasTitlebar ? CHROME_BAR_H : 0;
    const mockupTop = state.showTopBar ? TOP_BAR_TOP + getActiveTopBarHeight() + GAP_TOP_TO_MOCKUP : 36;
    const availBottom = CANVAS_H - state.subtitleHeight - (state.subtitleHeight > 0 ? GAP_MOCKUP_TO_SUBTITLE : 36);
    const maxScreenH = Math.max(360, availBottom - mockupTop - chromeH);
    const maxScreenW = CANVAS_W - 144;

    const unit = Math.floor(Math.min(maxScreenW / 16, maxScreenH / 9));
    const screenW = unit * 16;
    const screenH = unit * 9;
    const screenX = Math.round((CANVAS_W - screenW) / 2);
    const totalMockupH = chromeH + screenH;
    const verticalSlack = Math.max(0, availBottom - mockupTop - totalMockupH);
    const frameTop = Math.round(mockupTop + verticalSlack / 2);
    const screenY = frameTop + chromeH;

    return { x: screenX, y: screenY, w: screenW, h: screenH };
  }

  function resolveWindowMetrics(win) {
    const hasTitlebar = win.chromeStyle === 'macos' || win.chromeStyle === 'windows';
    const chromeH = hasTitlebar ? CHROME_BAR_H : 0;
    let screenX = Math.round(win.x);
    let screenY = Math.round(win.y);
    let screenW = Math.round(win.w);
    let screenH = Math.round(win.h);

    if (win.autoFit) {
      const rect = computeAutoFitRect(win.chromeStyle);
      screenX = rect.x;
      screenY = rect.y;
      screenW = rect.w;
      screenH = rect.h;
    } else {
      screenW = clamp(screenW, MIN_WIN_W, CANVAS_W);
      screenH = clamp(screenH, MIN_WIN_H, CANVAS_H - chromeH);
      screenX = clamp(screenX, 0, CANVAS_W - screenW);
      screenY = clamp(screenY, chromeH, CANVAS_H - screenH);
    }

    return {
      frameX: screenX,
      frameY: screenY - chromeH,
      frameW: screenW,
      frameH: screenH + chromeH,
      screenX,
      screenY,
      screenW,
      screenH,
      chromeH,
      hasTitlebar,
      radius: clamp(Number(win.radius ?? DEFAULT_RADIUS), 0, 36),
    };
  }

  const VALID_CHROME_STYLES = new Set(['macos', 'windows', 'floating', 'frameless']);
  const VALID_TITLE_POS = new Set(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']);
  const VALID_TITLE_BACKDROP = new Set(['none', 'outline', 'pill']);
  const VALID_WINDOW_DECORS = new Set(['none', 'tape', 'corners', 'pin', 'clip', 'dots', 'ribbon']);
  const WINDOW_STYLE_KEYS = [
    'chromeStyle',
    'titlePos',
    'titleBackdrop',
    'titleStrokeColor',
    'titleStrokeWidth',
    'titlePillBg',
    'titlePillOpacity',
    'titlePillBorder',
    'titlePillBorderWidth',
    'titlePillRadius',
    'titleFont',
    'titleCustomFont',
    'titleFontSize',
    'titleLetterSpacing',
    'titleOffsetX',
    'titleOffsetY',
    'titleBold',
    'titleItalic',
    'titleColor',
    'titleOpacity',
    'radius',
    'borderWidth',
    'borderStyle',
    'borderColorMode',
    'borderColor',
    'borderGradStart',
    'borderGradEnd',
    'borderGradAngle',
    'borderMarquee',
    'borderMarqueeRainbow',
    'borderMarqueeSpeed',
    'borderOpacity',
    'borderGlow',
    'shadowEnabled',
    'shadowStyle',
    'shadowColor',
    'windowDecor',
    'windowDecorColor',
  ];
  const WINDOW_STYLE_KEY_SET = new Set(WINDOW_STYLE_KEYS);

  function extractWindowStyle(win) {
    const style = {};
    WINDOW_STYLE_KEYS.forEach((k) => {
      if (win[k] !== undefined) style[k] = win[k];
    });
    return style;
  }

  function getWindowAspectRatio(win) {
    if (!win) return null;
    if (win.aspectRatio === 'custom') {
      const r = Number(win.customRatio);
      if (Number.isFinite(r) && r > 0) return r;
      const m = resolveWindowMetrics(win);
      return m.screenH > 0 ? m.screenW / m.screenH : null;
    }
    return ASPECT_RATIOS[win.aspectRatio] || null;
  }

  function normalizeWindow(raw, idx, defaults = {}) {
    const chromeStyle = VALID_CHROME_STYLES.has(raw.chromeStyle) ? raw.chromeStyle : 'macos';
    const aspectRatio = Object.prototype.hasOwnProperty.call(ASPECT_RATIOS, raw.aspectRatio)
      ? raw.aspectRatio
      : '16:9';
    const borderStyle =
      raw.borderStyle === 'dashed' || raw.borderStyle === 'double' ? raw.borderStyle : 'solid';
    const titlePos = VALID_TITLE_POS.has(raw.titlePos) ? raw.titlePos : 'top-left';
    const titleBackdrop = VALID_TITLE_BACKDROP.has(raw.titleBackdrop) ? raw.titleBackdrop : 'none';
    const shadowStyle =
      raw.shadowStyle === 'hard' || raw.shadowStyle === 'soft'
        ? raw.shadowStyle
        : defaults.shadowStyle === 'hard'
          ? 'hard'
          : 'soft';
    const windowDecor = VALID_WINDOW_DECORS.has(raw.windowDecor)
      ? raw.windowDecor
      : VALID_WINDOW_DECORS.has(defaults.windowDecor)
        ? defaults.windowDecor
        : 'none';
    const rawCustomRatio = Number(raw.customRatio);
    return {
      id: raw.id || `win-${idx + 1}`,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : `窗口 ${idx + 1}`,
      x: Number.isFinite(Number(raw.x)) ? Math.round(Number(raw.x)) : 224,
      y: Number.isFinite(Number(raw.y)) ? Math.round(Number(raw.y)) : 134,
      w: Number.isFinite(Number(raw.w)) ? Math.round(Number(raw.w)) : 1472,
      h: Number.isFinite(Number(raw.h)) ? Math.round(Number(raw.h)) : 828,
      aspectRatio,
      customRatio: Number.isFinite(rawCustomRatio) && rawCustomRatio > 0 ? rawCustomRatio : null,
      chromeStyle,
      windowTitle: typeof raw.windowTitle === 'string' ? raw.windowTitle : '',
      titlePos,
      titleBackdrop,
      titleStrokeColor: normalizeHexColor(raw.titleStrokeColor),
      titleStrokeWidth:
        raw.titleStrokeWidth !== null && raw.titleStrokeWidth !== undefined && raw.titleStrokeWidth !== '' && Number.isFinite(Number(raw.titleStrokeWidth))
          ? clamp(Number(raw.titleStrokeWidth), 1, 10)
          : null,
      titlePillBg: normalizeHexColor(raw.titlePillBg),
      titlePillOpacity:
        raw.titlePillOpacity !== null && raw.titlePillOpacity !== undefined && raw.titlePillOpacity !== '' && Number.isFinite(Number(raw.titlePillOpacity))
          ? clamp(Number(raw.titlePillOpacity), 15, 100)
          : null,
      titlePillBorder: normalizeHexColor(raw.titlePillBorder),
      titlePillBorderWidth:
        raw.titlePillBorderWidth !== null && raw.titlePillBorderWidth !== undefined && raw.titlePillBorderWidth !== '' && Number.isFinite(Number(raw.titlePillBorderWidth))
          ? clamp(Number(raw.titlePillBorderWidth), 0, 6)
          : null,
      titlePillRadius:
        raw.titlePillRadius !== null && raw.titlePillRadius !== undefined && raw.titlePillRadius !== '' && Number.isFinite(Number(raw.titlePillRadius))
          ? clamp(Number(raw.titlePillRadius), 0, 32)
          : null,
      titleFont: typeof raw.titleFont === 'string' ? raw.titleFont : '',
      titleCustomFont: typeof raw.titleCustomFont === 'string' ? raw.titleCustomFont : '',
      titleFontSize: Number.isFinite(Number(raw.titleFontSize)) ? clamp(Number(raw.titleFontSize), 14, 96) : 42,
      titleLetterSpacing: Number.isFinite(Number(raw.titleLetterSpacing)) ? clamp(Number(raw.titleLetterSpacing), -2, 16) : 2,
      titleOffsetX: Number.isFinite(Number(raw.titleOffsetX)) ? clamp(Number(raw.titleOffsetX), -160, 160) : 0,
      titleOffsetY: Number.isFinite(Number(raw.titleOffsetY)) ? clamp(Number(raw.titleOffsetY), -100, 100) : 0,
      titleBold: raw.titleBold !== undefined ? Boolean(raw.titleBold) : true,
      titleItalic: Boolean(raw.titleItalic),
      titleColor: typeof raw.titleColor === 'string' ? raw.titleColor : '',
      titleOpacity: Number.isFinite(Number(raw.titleOpacity)) ? clamp(Number(raw.titleOpacity), 10, 100) : 100,
      radius: Number.isFinite(Number(raw.radius)) ? clamp(Number(raw.radius), 0, 36) : DEFAULT_RADIUS,
      borderWidth: Number.isFinite(Number(raw.borderWidth)) ? clamp(Number(raw.borderWidth), 0, 10) : 1,
      borderStyle,
      borderColorMode: raw.borderColorMode === 'gradient' ? 'gradient' : 'solid',
      borderColor: typeof raw.borderColor === 'string' ? raw.borderColor : '',
      borderGradStart: normalizeHexColor(raw.borderGradStart) || '#a855f7',
      borderGradEnd: normalizeHexColor(raw.borderGradEnd) || '#38bdf8',
      borderGradAngle: Number.isFinite(Number(raw.borderGradAngle)) ? clamp(Number(raw.borderGradAngle), 0, 360) : 135,
      borderMarquee: Boolean(raw.borderMarquee),
      borderMarqueeRainbow: Boolean(raw.borderMarqueeRainbow),
      borderMarqueeSpeed: Number.isFinite(Number(raw.borderMarqueeSpeed)) ? clamp(Number(raw.borderMarqueeSpeed), 1, 12) : 4,
      borderOpacity: Number.isFinite(Number(raw.borderOpacity)) ? clamp(Number(raw.borderOpacity), 10, 100) : 100,
      borderGlow: Number.isFinite(Number(raw.borderGlow)) ? clamp(Number(raw.borderGlow), 0, 32) : 0,
      shadowEnabled: raw.shadowEnabled !== undefined ? Boolean(raw.shadowEnabled) : true,
      shadowStyle,
      shadowColor: normalizeHexColor(raw.shadowColor),
      windowDecor,
      windowDecorColor: normalizeHexColor(raw.windowDecorColor),
      obsSourceName: typeof raw.obsSourceName === 'string' ? raw.obsSourceName : '',
      autoFit: Boolean(raw.autoFit),
    };
  }

  function getSelectedWindow() {
    if (!state.windows.length) return null;
    return state.windows.find((w) => w.id === selectedWindowId) || state.windows[0];
  }

  function ensureValidSelection() {
    if (!state.windows.length) {
      selectedWindowId = '';
      selectedWindowIds.clear();
      return;
    }
    const validIds = new Set(state.windows.map((w) => w.id));
    for (const id of Array.from(selectedWindowIds)) {
      if (!validIds.has(id)) selectedWindowIds.delete(id);
    }
    if (!validIds.has(selectedWindowId)) {
      selectedWindowId = state.windows[0].id;
    }
    selectedWindowIds.add(selectedWindowId);
  }

  function selectSingleWindow(winId) {
    selectedWindowId = winId;
    selectedWindowIds = new Set([winId]);
  }

  function toggleWindowSelection(winId) {
    if (selectedWindowIds.has(winId)) {
      if (selectedWindowIds.size > 1) {
        selectedWindowIds.delete(winId);
        if (selectedWindowId === winId) {
          selectedWindowId = Array.from(selectedWindowIds)[0];
        }
      }
    } else {
      selectedWindowIds.add(winId);
      selectedWindowId = winId;
    }
  }

  function pushUndoSnapshot() {
    undoStack.push({
      snapshot: cloneData(extractSnapshotFromState()),
      selectedWindowId,
      selectedWindowIds: Array.from(selectedWindowIds),
    });
    if (undoStack.length > MAX_UNDO_STEPS) {
      undoStack.shift();
    }
    syncFooterUI();
  }

  function performUndo() {
    if (!undoStack.length) {
      showToast('没有可撤销的操作');
      return;
    }
    const entry = undoStack.pop();
    const snap = entry.snapshot;
    const legacyWinDefaults = getLegacyWindowDefaults(snap);
    state = {
      ...state,
      ...snap,
      orientation: normalizeOrientation(snap.orientation),
      surfaceStyle: resolveSurfaceStyle(snap.surfaceStyle, snap.preset),
      windows: (snap.windows || []).map((w, i) => normalizeWindow(w, i, legacyWinDefaults)),
    };
    selectedWindowId = entry.selectedWindowId || (state.windows[0] && state.windows[0].id) || '';
    selectedWindowIds = new Set(entry.selectedWindowIds && entry.selectedWindowIds.length ? entry.selectedWindowIds : [selectedWindowId]);
    syncCanvasDimensions();
    saveState();
    syncAllUI();
    render();
    showToast('已撤销上一步操作');
  }

  // ==================== 状态持久化 & 模板存储 ====================
  function saveState() {
    if (isEmbeddedUrlConfig) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    scheduleObsAutoSync();
  }

  function loadCustomTemplates() {
    try {
      const raw = localStorage.getItem(TEMPLATES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          customTemplates = parsed.filter((t) => t && t.id && t.name && t.snapshot);
        }
      }
    } catch {
      customTemplates = [];
    }
  }

  function saveCustomTemplates() {
    try {
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(customTemplates));
    } catch {
      // ignore
    }
  }

  function getAllTemplates() {
    return [...BUILTIN_TEMPLATES, ...customTemplates];
  }

  function findTemplateByIdOrName(query) {
    if (!query) return null;
    const all = getAllTemplates();
    return (
      all.find((t) => t.id === query) ||
      all.find((t) => t.name.toLowerCase() === query.toLowerCase()) ||
      null
    );
  }

  function extractSnapshotFromState() {
    return {
      orientation: normalizeOrientation(state.orientation),
      surfaceStyle: state.surfaceStyle === 'sticker' ? 'sticker' : 'glass',
      obsSceneName: state.obsSceneName || '',
      obsBrowserSourceName: state.obsBrowserSourceName || '',
      accentColor: state.accentColor || '',
      bgMode: state.bgMode === 'gradient' || state.bgMode === 'solid' ? state.bgMode : 'preset',
      bgSolidColor: state.bgSolidColor || '#121524',
      bgGradStart: state.bgGradStart || '#0f172a',
      bgGradEnd: state.bgGradEnd || '#312e81',
      bgGradAngle: Number.isFinite(Number(state.bgGradAngle)) ? clamp(Number(state.bgGradAngle), 0, 360) : 135,
      bgPattern:
        state.bgPattern === 'grid' || state.bgPattern === 'dots' || state.bgPattern === 'diagonal'
          ? state.bgPattern
          : 'none',
      bgPatternOpacity: Number.isFinite(Number(state.bgPatternOpacity))
        ? clamp(Number(state.bgPatternOpacity), 4, 50)
        : 14,
      bgPatternColor: normalizeHexColor(state.bgPatternColor),
      bgVignette: Number.isFinite(Number(state.bgVignette)) ? clamp(Number(state.bgVignette), 0, 80) : 0,
      showTopBar: state.showTopBar,
      topBarAlign: state.topBarAlign,
      topBarStyle: state.topBarStyle === 'solid' || state.topBarStyle === 'minimal' ? state.topBarStyle : 'glass',
      topBarSize: state.topBarSize === 'sm' || state.topBarSize === 'lg' ? state.topBarSize : 'md',
      topic: state.topic,
      brand: state.brand,
      version: state.version,
      subBadge: state.subBadge,
      theme: state.theme,
      preset: state.preset,
      bgUrl: state.bgUrl,
      bgBlur: state.bgBlur,
      bgDim: state.bgDim,
      subtitleHeight: state.subtitleHeight,
      showSubtitleScrim: state.showSubtitleScrim,
      windows: cloneData(state.windows),
    };
  }

  function getTemplateObsBinding(tpl) {
    const stored = (tpl && tpl.id && templateObsBindings[tpl.id]) || {};
    const snap = (tpl && tpl.snapshot) || {};
    return {
      obsSceneName: snap.obsSceneName || stored.obsSceneName || '',
      obsBrowserSourceName: snap.obsBrowserSourceName || stored.obsBrowserSourceName || '',
    };
  }

  function saveTemplateObsBinding(tplId, sceneName, browserSourceName) {
    if (!tplId) return;
    templateObsBindings[tplId] = {
      obsSceneName: sceneName || '',
      obsBrowserSourceName: browserSourceName || '',
    };
    try {
      localStorage.setItem(TEMPLATE_OBS_BINDINGS_KEY, JSON.stringify(templateObsBindings));
    } catch {
      // ignore
    }
    const customTpl = customTemplates.find((t) => t.id === tplId);
    if (customTpl && customTpl.snapshot) {
      customTpl.snapshot.obsSceneName = sceneName || '';
      customTpl.snapshot.obsBrowserSourceName = browserSourceName || '';
      saveCustomTemplates();
    }
  }

  async function applyTemplate(tpl, silent = false) {
    if (!tpl || !tpl.snapshot) return;
    const snap = cloneData(tpl.snapshot);
    const binding = getTemplateObsBinding(tpl);
    const legacyWinDefaults = getLegacyWindowDefaults(snap);
    const normalizedWindows =
      Array.isArray(snap.windows) && snap.windows.length
        ? snap.windows.map((w, i) => normalizeWindow(w, i, legacyWinDefaults))
        : cloneData(BUILTIN_TEMPLATES[0].snapshot.windows);

    state = {
      ...makeDefaultState(),
      showSubtitleGuide: state.showSubtitleGuide,
      showEmptyHint: state.showEmptyHint,
      orientation: normalizeOrientation(snap.orientation),
      ...snap,
      surfaceStyle: resolveSurfaceStyle(snap.surfaceStyle, snap.preset),
      obsSceneName: binding.obsSceneName,
      obsBrowserSourceName: binding.obsBrowserSourceName,
      windows: normalizedWindows,
      activeTemplateId: tpl.id,
    };
    selectSingleWindow(state.windows[0] ? state.windows[0].id : '');
    clearTimeout(obsAutoSyncTimer);

    // 切换模板时按该模板保存的「模板 -> OBS 场景 -> 浏览器源」绑定关系自动切换
    if (obsConnected) {
      const hasValidScene = Boolean(binding.obsSceneName && obsScenes.includes(binding.obsSceneName));
      if (hasValidScene) {
        obsCurrentScene = binding.obsSceneName;
        inputObsScene.value = obsCurrentScene;
      }
      obsBrowserSourceName = binding.obsBrowserSourceName || '';
      await refreshObsSceneItems(true);

      const hasValidBrowser = Boolean(
        binding.obsBrowserSourceName && obsBrowserNames.includes(binding.obsBrowserSourceName)
      );
      obsBindingConfirmed = hasValidBrowser || (hasValidScene && !binding.obsBrowserSourceName);
      updateObsBindingHint();
    } else {
      obsBindingConfirmed = false;
    }
    syncCanvasDimensions();

    // 尝试恢复该自定义模板保存的本地背景图
    if (!state.bgUrl && !tpl.builtin) {
      const tplBg = await loadBlobByKey(`tpl-bg-${tpl.id}`);
      if (tplBg) {
        if (customBgObjectUrl) URL.revokeObjectURL(customBgObjectUrl);
        customBgObjectUrl = URL.createObjectURL(tplBg);
        void saveBlobByKey(IDB_BG_KEY, tplBg);
      }
    }

    // 直接保存本地状态，不因切换浏览模板而盲目覆盖 OBS（修改或点应用时才会同步）
    if (!isEmbeddedUrlConfig) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
    }
    syncAllUI();
    render();
    if (!silent) {
      if (obsConnected && obsBindingConfirmed && obsBrowserSourceName) {
        showToast(`已切换模板：${tpl.name}（自动绑定 → ${obsBrowserSourceName}）`);
      } else {
        showToast(`已切换模板：${tpl.name}`);
      }
    }
  }

  function loadInitialState() {
    loadCustomTemplates();

    // 1. 优先读取 v2 状态；若无则尝试从 v1 平滑迁移
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const legacyWinDefaults = getLegacyWindowDefaults(parsed);
        const windows =
          Array.isArray(parsed.windows) && parsed.windows.length
            ? parsed.windows.map((w, i) => normalizeWindow(w, i, legacyWinDefaults))
            : cloneData(BUILTIN_TEMPLATES[0].snapshot.windows);
        state = {
          ...makeDefaultState(),
          ...parsed,
          surfaceStyle: resolveSurfaceStyle(parsed.surfaceStyle, parsed.preset),
          windows,
        };
      } else {
        const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
        if (rawV1) {
          const v1 = JSON.parse(rawV1);
          const base = makeDefaultState();
          state = {
            ...base,
            topic: v1.topic ?? base.topic,
            brand: v1.brand ?? base.brand,
            version: v1.version ?? base.version,
            subBadge: v1.subBadge ?? base.subBadge,
            theme: v1.theme === 'light' ? 'light' : 'dark',
            preset: v1.preset || base.preset,
            bgUrl: v1.bgUrl || '',
            bgBlur: Number(v1.bgBlur) || 0,
            bgDim: Number.isFinite(Number(v1.bgDim)) ? Number(v1.bgDim) : 22,
            subtitleHeight: Number.isFinite(Number(v1.subtitleHeight)) ? Number(v1.subtitleHeight) : 104,
            showSubtitleScrim: v1.showSubtitleScrim ?? true,
            showSubtitleGuide: Boolean(v1.showSubtitleGuide),
            showEmptyHint: Boolean(v1.showEmptyHint),
            windows: [
              {
                ...base.windows[0],
                chromeStyle:
                  v1.chromeStyle === 'windows' || v1.chromeStyle === 'frameless'
                    ? v1.chromeStyle
                    : 'macos',
                windowTitle: v1.windowTitle ?? base.windows[0].windowTitle,
              },
            ],
          };
        }
      }
    } catch {
      state = makeDefaultState();
    }

    // 2. URL 参数覆盖（最高优先级：?cfg= / #cfg= 自包含场景快照，实现浏览器编辑 -> OBS 独立复用）
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const rawCfg = params.get('cfg') || hashParams.get('cfg');
    if (rawCfg) {
      const decoded = decodeConfigFromParam(rawCfg);
      if (decoded && Array.isArray(decoded.windows) && decoded.windows.length) {
        isEmbeddedUrlConfig = true;
        const legacyWinDefaults = getLegacyWindowDefaults(decoded);
        state = {
          ...makeDefaultState(),
          ...decoded,
          surfaceStyle: resolveSurfaceStyle(decoded.surfaceStyle, decoded.preset),
          windows: decoded.windows.map((w, i) => normalizeWindow(w, i, legacyWinDefaults)),
          showSubtitleGuide: false,
          showEmptyHint: false,
        };
        ensureValidSelection();
        return;
      }
    }

    if (params.has('template')) {
      const tpl = findTemplateByIdOrName(params.get('template'));
      if (tpl) {
        const snap = cloneData(tpl.snapshot);
        const legacyWinDefaults = getLegacyWindowDefaults(snap);
        state = {
          ...state,
          ...snap,
          surfaceStyle: resolveSurfaceStyle(snap.surfaceStyle, snap.preset),
          windows: snap.windows.map((w, i) => normalizeWindow(w, i, legacyWinDefaults)),
          activeTemplateId: tpl.id,
        };
      }
    }
    if (params.has('topBar')) {
      const v = params.get('topBar');
      state.showTopBar = v !== '0' && v !== 'false';
    }
    if (params.has('topic')) state.topic = params.get('topic') || '';
    if (params.has('brand')) state.brand = params.get('brand') || '';
    if (params.has('version')) state.version = params.get('version') || '';
    if (params.has('sub')) state.subBadge = params.get('sub') || '';
    if (params.has('preset')) {
      state.preset = params.get('preset') || state.preset;
      if (!params.has('theme')) {
        state.theme = LIGHT_PRESETS.has(state.preset) ? 'light' : 'dark';
      }
      if (!params.has('surface')) {
        state.surfaceStyle = resolveSurfaceStyle(undefined, state.preset);
      }
    }
    if (params.has('surface')) {
      const s = params.get('surface');
      if (s === 'sticker' || s === 'glass') state.surfaceStyle = s;
    }
    if (params.has('theme')) {
      const t = params.get('theme');
      if (t === 'light' || t === 'dark') state.theme = t;
    }
    if (params.has('bg')) state.bgUrl = params.get('bg') || '';
    if (params.has('blur')) state.bgBlur = clamp(Number(params.get('blur')) || 0, 0, 24);
    if (params.has('dim')) state.bgDim = clamp(Number(params.get('dim')) || 0, 0, 75);
    if (params.has('chrome') && state.windows[0]) {
      const c = params.get('chrome');
      if (VALID_CHROME_STYLES.has(c)) state.windows[0].chromeStyle = c;
    }
    if (params.has('title') && state.windows[0]) {
      state.windows[0].windowTitle = params.get('title') || '';
    }
    if (params.has('subtitleHeight')) {
      state.subtitleHeight = clamp(Number(params.get('subtitleHeight')) || 0, 0, 200);
    }

    ensureValidSelection();
  }

  // ==================== 画布尺寸与缩放 ====================
  function syncCanvasDimensions() {
    const orient = normalizeOrientation(state.orientation);
    state.orientation = orient;
    const size = ORIENTATION_SIZES[orient];
    CANVAS_W = size.w;
    CANVAS_H = size.h;

    stageCanvas.style.width = `${CANVAS_W}px`;
    stageCanvas.style.height = `${CANVAS_H}px`;
    bgSvg.setAttribute('viewBox', `0 0 ${CANVAS_W} ${CANVAS_H}`);
    bgSvg.style.width = `${CANVAS_W}px`;
    bgSvg.style.height = `${CANVAS_H}px`;
    [maskBgRect, bgPresetBase, bgPresetGlow, bgCustomImage, bgPatternOverlay, bgDimOverlay, bgVignetteOverlay].forEach((el) => {
      if (!el) return;
      el.setAttribute('width', String(CANVAS_W));
      el.setAttribute('height', String(CANVAS_H));
    });
    subtitleScrim.setAttribute('width', String(CANVAS_W));

    inputWinX.max = String(CANVAS_W);
    inputWinY.max = String(CANVAS_H);
    inputWinW.max = String(CANVAS_W);
    inputWinH.max = String(CANVAS_H);
    obsCoordsHeading.textContent = `OBS 透明镂空坐标（${CANVAS_W}×${CANVAS_H}）`;

    updateCanvasScale();
  }

  function isObsRuntime() {
    return Boolean(window.obsstudio) || isEmbeddedUrlConfig;
  }

  function updateCanvasScale() {
    const docked = !isObsRuntime() && controlDrawer.classList.contains('is-open') && window.innerWidth > 900;
    const reservedRight = docked ? 434 : 0;
    viewportShell.style.paddingRight = `${reservedRight}px`;
    const availW = Math.max(320, window.innerWidth - reservedRight);
    currentCanvasScale = Math.min(availW / CANVAS_W, window.innerHeight / CANVAS_H);
    stageCanvas.style.transform = `scale(${currentCanvasScale})`;
  }

  // ==================== DOM 创建与渲染 ====================
  function createWindowFrameEl(win) {
    const frame = document.createElement('div');
    frame.className = `mockup-frame style-${win.chromeStyle}`;
    frame.dataset.winId = win.id;

    frame.innerHTML = `
      <div class="mockup-titlebar">
        <div class="window-dots" aria-hidden="true">
          <span class="dot dot-close"></span>
          <span class="dot dot-min"></span>
          <span class="dot dot-max"></span>
        </div>
        <div class="mockup-window-title"></div>
        <div class="window-controls-win" aria-hidden="true">
          <span class="win-btn win-min"></span>
          <span class="win-btn win-max"></span>
          <span class="win-btn win-close"></span>
        </div>
      </div>
      <div class="mockup-screen-border"></div>
      <div class="mockup-gradient-border" aria-hidden="true"></div>
      <div class="mockup-floating-title"></div>
      <div class="mockup-edit-tag"></div>
      <div class="resize-handle" data-dir="nw"></div>
      <div class="resize-handle" data-dir="ne"></div>
      <div class="resize-handle" data-dir="sw"></div>
      <div class="resize-handle" data-dir="se"></div>
      <div class="resize-handle" data-dir="n"></div>
      <div class="resize-handle" data-dir="s"></div>
      <div class="resize-handle" data-dir="w"></div>
      <div class="resize-handle" data-dir="e"></div>
    `;
    return frame;
  }

  function createPreviewLayerEl(win) {
    const layer = document.createElement('div');
    layer.className = 'preview-media-layer';
    layer.dataset.winId = win.id;
    layer.innerHTML = `
      <video class="preview-media-el preview-video" loop muted playsinline></video>
      <img class="preview-media-el preview-image" alt="" />
      <div class="preview-empty-hint">
        <div class="preview-empty-badge"></div>
        <div class="preview-empty-dims"></div>
        <div class="preview-empty-tip"></div>
      </div>
    `;
    return layer;
  }

  function render(opts = {}) {
    ensureValidSelection();
    stageCanvas.classList.toggle('is-edit-mode', editMode);
    toggleEditBtn.classList.toggle('is-active', editMode);
    cornerEditLabel.textContent = editMode ? '完成布局 (E)' : '布局 (E)';

    const isLight = state.theme === 'light';
    const surfaceStyle = state.surfaceStyle === 'sticker' ? 'sticker' : 'glass';
    const presetMeta = state.bgMode === 'preset' ? PRESET_META[state.preset] || null : null;
    stageCanvas.classList.toggle('theme-light', isLight);
    stageCanvas.classList.toggle('surface-sticker', surfaceStyle === 'sticker');

    // 0. 品牌强调色联动
    const accentHex = normalizeHexColor(state.accentColor);
    if (accentHex) {
      stageCanvas.style.setProperty('--stage-accent', accentHex);
      stageCanvas.style.setProperty('--stage-accent-soft', hexToRgba(accentHex, isLight ? 0.14 : 0.2));
      stageCanvas.style.setProperty('--stage-accent-border', hexToRgba(accentHex, isLight ? 0.36 : 0.48));
      stageCanvas.style.setProperty('--stage-accent-glow', hexToRgba(accentHex, 0.72));
      stageCanvas.style.setProperty('--stage-accent-text', isLight ? accentHex : '#f8fafc');
      stageCanvas.style.setProperty('--stage-accent-badge-bg', hexToRgba(accentHex, isLight ? 0.16 : 0.28));
    } else {
      stageCanvas.style.removeProperty('--stage-accent');
      stageCanvas.style.removeProperty('--stage-accent-soft');
      stageCanvas.style.removeProperty('--stage-accent-border');
      stageCanvas.style.removeProperty('--stage-accent-glow');
      stageCanvas.style.removeProperty('--stage-accent-text');
      stageCanvas.style.removeProperty('--stage-accent-badge-bg');
    }

    // 0.1 手账贴纸质感与和纸胶带配色变量
    const stickerProps = [
      ['--sticker-ink', 'ink'],
      ['--sticker-surface', 'surface'],
      ['--sticker-surface-alt', 'surfaceAlt'],
      ['--sticker-shadow', 'shadow'],
      ['--sticker-text', 'text'],
      ['--sticker-pill-bg', 'pillBg'],
      ['--sticker-pill-text', 'pillText'],
      ['--sticker-badge-bg', 'badgeBg'],
      ['--sticker-badge-text', 'badgeText'],
      ['--sticker-accent', 'accent'],
      ['--sticker-accent-text', 'accentText'],
      ['--sticker-brand-dot', 'brandDot'],
    ];
    if (presetMeta && presetMeta.sticker) {
      stickerProps.forEach(([cssVar, key]) => {
        stageCanvas.style.setProperty(cssVar, presetMeta.sticker[key]);
      });
    } else {
      stickerProps.forEach(([cssVar]) => {
        stageCanvas.style.removeProperty(cssVar);
      });
    }

    if (presetMeta && presetMeta.tape) {
      stageCanvas.style.setProperty('--tape-a', presetMeta.tape.a);
      stageCanvas.style.setProperty('--tape-a-stripe', presetMeta.tape.aStripe);
      stageCanvas.style.setProperty('--tape-b', presetMeta.tape.b);
      stageCanvas.style.setProperty('--tape-b-stripe', presetMeta.tape.bStripe);
      stageCanvas.style.setProperty('--tape-border', presetMeta.tape.border);
      stageCanvas.style.setProperty('--tape-shadow', presetMeta.tape.shadow);
    } else {
      const baseTapeHex = accentHex || (isLight ? '#7c5cff' : '#a78bfa');
      stageCanvas.style.setProperty('--tape-a', hexToRgba(baseTapeHex, isLight ? 0.42 : 0.56));
      stageCanvas.style.setProperty('--tape-a-stripe', isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(30, 35, 52, 0.84)');
      stageCanvas.style.setProperty('--tape-b', isLight ? 'rgba(245, 208, 122, 0.72)' : 'rgba(245, 208, 122, 0.54)');
      stageCanvas.style.setProperty('--tape-b-stripe', isLight ? 'rgba(255, 250, 242, 0.94)' : 'rgba(34, 30, 48, 0.84)');
      stageCanvas.style.setProperty('--tape-border', isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(248, 250, 252, 0.26)');
      stageCanvas.style.setProperty('--tape-shadow', isLight ? 'rgba(15, 23, 42, 0.2)' : 'rgba(0, 0, 0, 0.45)');
    }

    if (presetMeta && presetMeta.decor) {
      stageCanvas.style.setProperty('--decor-solid', presetMeta.decor.solid);
      stageCanvas.style.setProperty('--decor-alt', presetMeta.decor.alt);
      stageCanvas.style.setProperty('--decor-ink', presetMeta.decor.ink);
      stageCanvas.style.setProperty('--decor-stripe', presetMeta.decor.stripe);
    } else {
      stageCanvas.style.setProperty('--decor-solid', accentHex || (isLight ? '#7c5cff' : '#a78bfa'));
      stageCanvas.style.setProperty('--decor-alt', '#f5d07a');
      stageCanvas.style.setProperty('--decor-ink', isLight ? '#334155' : '#e2e8f0');
      stageCanvas.style.setProperty('--decor-stripe', isLight ? '#ffffff' : '#1e2230');
    }

    // 1. 计算所有窗口几何
    const resolvedList = state.windows.map((win, index) => ({
      win,
      index,
      metrics: resolveWindowMetrics(win),
    }));

    // 2. 顶部标题栏定位、样式与内容
    topBar.hidden = !state.showTopBar;
    const tbStyle = state.topBarStyle === 'solid' || state.topBarStyle === 'minimal' ? state.topBarStyle : 'glass';
    const tbSize = state.topBarSize === 'sm' || state.topBarSize === 'lg' ? state.topBarSize : 'md';
    topBar.className = `top-bar topbar-${tbStyle} topbar-${tbSize}`;
    if (state.showTopBar) {
      if (state.topBarAlign === 'auto' && resolvedList.length === 1) {
        topBar.style.left = `${resolvedList[0].metrics.frameX}px`;
        topBar.style.width = `${resolvedList[0].metrics.frameW}px`;
      } else if (state.topBarAlign === 'auto' && resolvedList.length > 1) {
        const minX = Math.min(...resolvedList.map((r) => r.metrics.frameX));
        const maxX = Math.max(...resolvedList.map((r) => r.metrics.frameX + r.metrics.frameW));
        topBar.style.left = `${minX}px`;
        topBar.style.width = `${Math.max(400, maxX - minX)}px`;
      } else {
        topBar.style.left = '40px';
        topBar.style.width = `${CANVAS_W - 80}px`;
      }

      const hasBrand = state.brand.trim().length > 0;
      brandPill.textContent = state.brand.trim();
      brandPill.hidden = !hasBrand;
      brandDivider.hidden = !hasBrand || state.topic.trim().length === 0;
      topicTitle.textContent = state.topic.trim();

      const hasSubBadge = state.subBadge.trim().length > 0;
      subtitleBadge.textContent = state.subBadge.trim();
      subtitleBadge.hidden = !hasSubBadge;

      const hasVersion = state.version.trim().length > 0;
      versionBadge.textContent = state.version.trim();
      versionBadge.hidden = !hasVersion;
    }

    // 3. 同步 SVG 透明镂空遮罩路径（每个窗口独立一个 <path>）
    cutoutHolesGroup.innerHTML = '';
    for (const { metrics } of resolvedList) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const rTop = metrics.hasTitlebar ? 0 : metrics.radius;
      const rBottom = metrics.radius;
      path.setAttribute('fill', '#000000');
      path.setAttribute(
        'd',
        buildRoundedRectPath(
          metrics.screenX,
          metrics.screenY,
          metrics.screenW,
          metrics.screenH,
          rTop,
          rBottom
        )
      );
      cutoutHolesGroup.appendChild(path);
    }

    // 4. 同步样机窗口 DOM（复用已有节点以保持拖拽和视频播放流畅）
    const existingFrames = new Map();
    windowsContainer.querySelectorAll('.mockup-frame').forEach((el) => {
      existingFrames.set(el.dataset.winId, el);
    });
    const existingPreviews = new Map();
    previewMediaContainer.querySelectorAll('.preview-media-layer').forEach((el) => {
      existingPreviews.set(el.dataset.winId, el);
    });

    const activeIds = new Set(resolvedList.map((r) => r.win.id));
    for (const [id, el] of existingFrames) {
      if (!activeIds.has(id)) el.remove();
    }
    for (const [id, el] of existingPreviews) {
      if (!activeIds.has(id)) el.remove();
    }

    for (const { win, index, metrics } of resolvedList) {
      // 样机框（仅在新建或层级变化时才调整 DOM 顺序，避免破坏 pointerCapture）
      let frameEl = existingFrames.get(win.id);
      if (!frameEl) {
        frameEl = createWindowFrameEl(win);
        windowsContainer.appendChild(frameEl);
      } else if (windowsContainer.children[index] !== frameEl) {
        windowsContainer.insertBefore(frameEl, windowsContainer.children[index] || null);
      }

      const isPrimarySel = win.id === selectedWindowId;
      const isMultiSel = !isPrimarySel && selectedWindowIds.has(win.id);
      const bw = Number.isFinite(Number(win.borderWidth)) ? clamp(Number(win.borderWidth), 0, 10) : 1;
      const isGradBorder = win.borderColorMode === 'gradient' && bw > 0;
      const isMarquee = isGradBorder && Boolean(win.borderMarquee);

      const wDecor = VALID_WINDOW_DECORS.has(win.windowDecor) ? win.windowDecor : 'none';
      frameEl.className = `mockup-frame style-${win.chromeStyle}${
        isPrimarySel ? ' is-selected' : isMultiSel ? ' is-multi-selected' : ''
      }${isGradBorder ? ' has-gradient-border' : ''}${isMarquee ? ' is-marquee' : ''}${
        wDecor !== 'none' ? ` decor-${wDecor}` : ''
      }`;
      frameEl.style.left = `${metrics.frameX}px`;
      frameEl.style.top = `${metrics.frameY}px`;
      frameEl.style.width = `${metrics.frameW}px`;
      frameEl.style.height = `${metrics.frameH}px`;
      frameEl.style.setProperty('--win-radius', `${metrics.radius}px`);

      // 窗口边框与阴影自定义属性
      const bStyle = win.borderStyle === 'dashed' || win.borderStyle === 'double' ? win.borderStyle : 'solid';
      const bOpacity = Number.isFinite(Number(win.borderOpacity)) ? clamp(Number(win.borderOpacity), 10, 100) / 100 : 1;
      const bGlow = Number.isFinite(Number(win.borderGlow)) ? clamp(Number(win.borderGlow), 0, 32) : 0;
      const shadowOn = win.shadowEnabled !== false;
      const g1 = normalizeHexColor(win.borderGradStart) || '#a855f7';
      const g2 = normalizeHexColor(win.borderGradEnd) || '#38bdf8';
      const gAngle = Number.isFinite(Number(win.borderGradAngle)) ? clamp(Number(win.borderGradAngle), 0, 360) : 135;
      const isRainbow = Boolean(win.borderMarqueeRainbow);
      const mSpeed = Number.isFinite(Number(win.borderMarqueeSpeed)) ? clamp(Number(win.borderMarqueeSpeed), 1, 12) : 4;

      frameEl.style.setProperty('--win-border-width', `${bw}px`);
      frameEl.style.setProperty('--win-border-style', bStyle);
      frameEl.style.setProperty('--win-border-opacity', bOpacity.toFixed(2));
      if (isGradBorder) {
        const diag = Math.ceil(Math.hypot(metrics.frameW, metrics.frameH)) + 40;
        frameEl.style.setProperty('--win-diag', `${diag}px`);
        const staticGrad = isRainbow
          ? `linear-gradient(${gAngle}deg, #ff4d6d, #fbbf24, #34d399, #38bdf8, #a855f7)`
          : `linear-gradient(${gAngle}deg, ${g1}, ${g2})`;
        const marqueeGrad = isRainbow
          ? 'conic-gradient(from 0deg, #ff4d6d, #fbbf24, #34d399, #38bdf8, #a855f7, #ff4d6d)'
          : `conic-gradient(from 0deg, ${g1}, ${g2}, ${g1})`;
        frameEl.style.setProperty('--win-border-grad', staticGrad);
        frameEl.style.setProperty('--win-border-marquee-grad', marqueeGrad);
        frameEl.style.setProperty('--win-marquee-speed', `${mSpeed}s`);
      }
      if (win.borderColor) {
        const rgba = hexToRgba(win.borderColor, bOpacity);
        if (rgba) frameEl.style.setProperty('--win-border-color', rgba);
        else frameEl.style.removeProperty('--win-border-color');
      } else {
        frameEl.style.removeProperty('--win-border-color');
      }

      if (bw === 0) {
        frameEl.style.setProperty('--win-inner-stroke', 'none');
      } else {
        frameEl.style.removeProperty('--win-inner-stroke');
      }

      const shadowParts = [];
      if (shadowOn) {
        if (win.shadowStyle === 'hard') {
          const customHardShadow = normalizeHexColor(win.shadowColor);
          const presetHardShadow = presetMeta && presetMeta.sticker && presetMeta.sticker.shadow;
          const hardShadowColor =
            (customHardShadow ? hexToRgba(customHardShadow, 0.88) : null) ||
            (isLight
              ? (win.borderColor ? hexToRgba(win.borderColor, 0.86) : null) ||
                presetHardShadow ||
                'rgba(15, 23, 42, 0.78)'
              : presetHardShadow || 'rgba(0, 0, 0, 0.72)');
          shadowParts.push(`5px 5px 0 ${hardShadowColor}`);
        } else {
          shadowParts.push(
            isLight
              ? '0 24px 64px rgba(15, 23, 42, 0.16), 0 6px 20px rgba(15, 23, 42, 0.08)'
              : '0 28px 72px rgba(0, 0, 0, 0.56), 0 8px 24px rgba(0, 0, 0, 0.36)'
          );
        }
      }
      if (wDecor !== 'none') {
        const decorHex = normalizeHexColor(win.windowDecorColor);
        if (decorHex) {
          const tapeRgba = hexToRgba(decorHex, isLight ? 0.78 : 0.66);
          frameEl.style.setProperty('--decor-solid', decorHex);
          frameEl.style.setProperty('--tape-a', tapeRgba);
          frameEl.style.setProperty('--tape-b', tapeRgba);
        } else {
          frameEl.style.removeProperty('--decor-solid');
          frameEl.style.removeProperty('--tape-a');
          frameEl.style.removeProperty('--tape-b');
        }
      } else {
        frameEl.style.removeProperty('--decor-solid');
        frameEl.style.removeProperty('--tape-a');
        frameEl.style.removeProperty('--tape-b');
      }
      if (bGlow > 0) {
        const glowHex = isGradBorder ? g1 : win.borderColor || '#8b6eff';
        const glowRgba = hexToRgba(glowHex, Math.min(0.85, bOpacity * 0.72));
        if (glowRgba) shadowParts.push(`0 0 ${bGlow}px ${glowRgba}`);
      }
      frameEl.style.setProperty('--win-shadow', shadowParts.length ? shadowParts.join(', ') : 'none');

      const titleEl = frameEl.querySelector('.mockup-window-title');
      if (titleEl) titleEl.textContent = win.windowTitle;

      const floatTitleEl = frameEl.querySelector('.mockup-floating-title');
      if (floatTitleEl) {
        const tPos = VALID_TITLE_POS.has(win.titlePos) ? win.titlePos : 'top-left';
        const tBackdrop = VALID_TITLE_BACKDROP.has(win.titleBackdrop) ? win.titleBackdrop : 'none';
        floatTitleEl.textContent = (win.windowTitle || '').trim();
        floatTitleEl.className = `mockup-floating-title pos-${tPos} backdrop-${tBackdrop}`;

        const customFont = (win.titleCustomFont || '').trim();
        const presetFont = (win.titleFont || '').trim();
        const fontStack = customFont
          ? `"${customFont.replace(/"/g, '')}", ${presetFont || 'var(--font-ui)'}`
          : presetFont;
        if (fontStack) floatTitleEl.style.setProperty('--title-font', fontStack);
        else floatTitleEl.style.removeProperty('--title-font');

        const fSize = Number.isFinite(Number(win.titleFontSize)) ? clamp(Number(win.titleFontSize), 14, 96) : 42;
        const fSpace = Number.isFinite(Number(win.titleLetterSpacing)) ? clamp(Number(win.titleLetterSpacing), -2, 16) : 2;
        const ox = Number.isFinite(Number(win.titleOffsetX)) ? clamp(Number(win.titleOffsetX), -160, 160) : 0;
        const oy = Number.isFinite(Number(win.titleOffsetY)) ? clamp(Number(win.titleOffsetY), -100, 100) : 0;

        floatTitleEl.style.setProperty('--title-size', `${fSize}px`);
        floatTitleEl.style.setProperty('--title-spacing', `${fSpace}px`);
        floatTitleEl.style.setProperty('--title-weight', win.titleBold !== false ? '700' : '400');
        floatTitleEl.style.setProperty('--title-style', win.titleItalic ? 'italic' : 'normal');
        floatTitleEl.style.setProperty('--title-ox', `${ox}px`);
        floatTitleEl.style.setProperty('--title-oy', `${oy}px`);

        const resolvedTitleHex =
          normalizeHexColor(win.titleColor) ||
          (isGradBorder ? g1 : normalizeHexColor(win.borderColor)) ||
          (isLight ? '#0f172a' : '#f8fafc');
        const tOpacity = Number.isFinite(Number(win.titleOpacity))
          ? clamp(Number(win.titleOpacity), 10, 100) / 100
          : 1;
        const resolvedTitleColor = hexToRgba(resolvedTitleHex, tOpacity) || resolvedTitleHex;
        floatTitleEl.style.setProperty('--title-color', resolvedTitleColor);

        // 描边样式细节
        const strokeHex = normalizeHexColor(win.titleStrokeColor);
        if (strokeHex) floatTitleEl.style.setProperty('--title-stroke-color', strokeHex);
        else floatTitleEl.style.removeProperty('--title-stroke-color');
        if (win.titleStrokeWidth !== null && win.titleStrokeWidth !== undefined) {
          floatTitleEl.style.setProperty('--title-stroke-width', `${win.titleStrokeWidth}px`);
        } else {
          floatTitleEl.style.removeProperty('--title-stroke-width');
        }

        // 胶囊样式细节
        const pillBgHex = normalizeHexColor(win.titlePillBg);
        const hasPillOpacity = win.titlePillOpacity !== null && win.titlePillOpacity !== undefined;
        if (pillBgHex || hasPillOpacity) {
          const defaultPillBase =
            surfaceStyle === 'sticker'
              ? (presetMeta && presetMeta.sticker && presetMeta.sticker.surface) || (isLight ? '#ffffff' : '#1e2230')
              : isLight
                ? '#ffffff'
                : '#0d101a';
          const defaultPillAlpha = surfaceStyle === 'sticker' ? 1 : isLight ? 0.86 : 0.84;
          const alpha = hasPillOpacity ? clamp(Number(win.titlePillOpacity), 15, 100) / 100 : defaultPillAlpha;
          const pillBgCss = hexToRgba(pillBgHex || defaultPillBase, alpha) || defaultPillBase;
          floatTitleEl.style.setProperty('--title-pill-bg', pillBgCss);
        } else {
          floatTitleEl.style.removeProperty('--title-pill-bg');
        }

        const pillBorderHex = normalizeHexColor(win.titlePillBorder);
        if (pillBorderHex) floatTitleEl.style.setProperty('--title-pill-border', pillBorderHex);
        else floatTitleEl.style.removeProperty('--title-pill-border');

        if (win.titlePillBorderWidth !== null && win.titlePillBorderWidth !== undefined) {
          floatTitleEl.style.setProperty('--title-pill-bw', `${win.titlePillBorderWidth}px`);
        } else {
          floatTitleEl.style.removeProperty('--title-pill-bw');
        }

        if (win.titlePillRadius !== null && win.titlePillRadius !== undefined) {
          const radVal = clamp(Number(win.titlePillRadius), 0, 32);
          floatTitleEl.style.setProperty('--title-pill-radius', `${radVal >= 32 ? 999 : radVal}px`);
        } else {
          floatTitleEl.style.removeProperty('--title-pill-radius');
        }
      }

      const borderEl = frameEl.querySelector('.mockup-screen-border');
      if (borderEl) borderEl.style.top = metrics.hasTitlebar ? `${metrics.chromeH}px` : '0px';

      const editTag = frameEl.querySelector('.mockup-edit-tag');
      if (editTag) {
        editTag.textContent = `#${index + 1} ${win.name} · ${metrics.screenW}×${metrics.screenH}`;
      }

      // 预览媒体层（仅在新建或层级变化时调整顺序）
      let previewEl = existingPreviews.get(win.id);
      if (!previewEl) {
        previewEl = createPreviewLayerEl(win);
        previewMediaContainer.appendChild(previewEl);
      } else if (previewMediaContainer.children[index] !== previewEl) {
        previewMediaContainer.insertBefore(previewEl, previewMediaContainer.children[index] || null);
      }

      previewEl.style.left = `${metrics.screenX}px`;
      previewEl.style.top = `${metrics.screenY}px`;
      previewEl.style.width = `${metrics.screenW}px`;
      previewEl.style.height = `${metrics.screenH}px`;
      previewEl.style.borderRadius = metrics.hasTitlebar
        ? `0 0 ${metrics.radius}px ${metrics.radius}px`
        : `${metrics.radius}px`;

      const media = previewMediaMap.get(win.id);
      const vid = previewEl.querySelector('.preview-video');
      const img = previewEl.querySelector('.preview-image');
      const hint = previewEl.querySelector('.preview-empty-hint');

      if (media && media.type === 'video') {
        if (vid.getAttribute('src') !== media.url) {
          vid.src = media.url;
          vid.muted = media.muted;
          void vid.play().catch(() => {});
        }
        vid.classList.add('is-active');
        img.classList.remove('is-active');
      } else if (media && media.type === 'image') {
        if (img.getAttribute('src') !== media.url) {
          img.src = media.url;
        }
        img.classList.add('is-active');
        vid.classList.remove('is-active');
      } else {
        if (vid.getAttribute('src')) {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
        }
        vid.classList.remove('is-active');
        if (img.getAttribute('src')) img.removeAttribute('src');
        img.classList.remove('is-active');
      }

      const showHint = state.showEmptyHint && !media;
      hint.classList.toggle('is-visible', showHint);
      if (showHint) {
        hint.querySelector('.preview-empty-badge').textContent = `#${index + 1} ${win.name} · OBS 透明镂空`;
        hint.querySelector('.preview-empty-dims').textContent = `${metrics.screenW} × ${metrics.screenH}`;
        hint.querySelector('.preview-empty-tip').textContent = `X: ${metrics.screenX}  Y: ${metrics.screenY}  W: ${metrics.screenW}  H: ${metrics.screenH}`;
      }
    }

    // 5. 背景预设 / 自定义渐变 / 纯色与自定义图片
    const bgMode = state.bgMode === 'gradient' || state.bgMode === 'solid' ? state.bgMode : 'preset';
    if (bgMode === 'solid') {
      const solidHex = normalizeHexColor(state.bgSolidColor) || '#121524';
      bgPresetBase.setAttribute('fill', solidHex);
      bgPresetGlow.setAttribute('visibility', 'hidden');
    } else if (bgMode === 'gradient') {
      const gStart = normalizeHexColor(state.bgGradStart) || '#0f172a';
      const gEnd = normalizeHexColor(state.bgGradEnd) || '#312e81';
      const angleDeg = Number.isFinite(Number(state.bgGradAngle)) ? clamp(Number(state.bgGradAngle), 0, 360) : 135;
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      const dx = Math.cos(rad) * 50;
      const dy = Math.sin(rad) * 50;
      bgCustomGrad.setAttribute('x1', `${(50 - dx).toFixed(1)}%`);
      bgCustomGrad.setAttribute('y1', `${(50 - dy).toFixed(1)}%`);
      bgCustomGrad.setAttribute('x2', `${(50 + dx).toFixed(1)}%`);
      bgCustomGrad.setAttribute('y2', `${(50 + dy).toFixed(1)}%`);
      bgCustomGradStop1.setAttribute('stop-color', gStart);
      bgCustomGradStop2.setAttribute('stop-color', gEnd);
      bgPresetBase.setAttribute('fill', 'url(#bg-custom-grad)');
      bgPresetGlow.setAttribute('visibility', 'hidden');
    } else {
      bgPresetBase.setAttribute('fill', `url(#preset-${state.preset})`);
      if (NO_GLOW_PRESETS.has(state.preset)) {
        bgPresetGlow.setAttribute('visibility', 'hidden');
      } else {
        bgPresetGlow.setAttribute('visibility', 'visible');
        bgPresetGlow.setAttribute('fill', `url(#preset-${state.preset}-glow)`);
      }
    }

    const activeImageHref = normalizeBgUrl(state.bgUrl) || customBgObjectUrl;
    if (activeImageHref) {
      bgCustomImage.setAttribute('href', activeImageHref);
      bgCustomImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', activeImageHref);
      bgCustomImage.setAttribute('visibility', 'visible');
    } else {
      bgCustomImage.removeAttribute('href');
      bgCustomImage.removeAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href');
      bgCustomImage.setAttribute('visibility', 'hidden');
    }

    bgBlurNode.setAttribute('stdDeviation', String(state.bgBlur));
    if (state.bgBlur > 0) {
      bgCustomImage.setAttribute('filter', 'url(#bg-blur-filter)');
    } else {
      bgCustomImage.removeAttribute('filter');
    }

    // 背景纹理叠加
    const pat = state.bgPattern === 'grid' || state.bgPattern === 'dots' || state.bgPattern === 'diagonal' ? state.bgPattern : 'none';
    const patOpacity = Number.isFinite(Number(state.bgPatternOpacity)) ? clamp(Number(state.bgPatternOpacity), 4, 50) : 14;
    if (pat !== 'none') {
      bgPatternOverlay.setAttribute('fill', `url(#bg-pattern-${pat})`);
      bgPatternOverlay.setAttribute('opacity', (patOpacity / 100).toFixed(2));
      bgPatternOverlay.setAttribute('visibility', 'visible');
      bgSvg.style.color =
        normalizeHexColor(state.bgPatternColor) ||
        (presetMeta && presetMeta.patternColor) ||
        (isLight ? '#0f172a' : '#ffffff');
    } else {
      bgPatternOverlay.setAttribute('visibility', 'hidden');
      bgPatternOverlay.setAttribute('opacity', '0');
    }

    bgDimOverlay.setAttribute('fill', (presetMeta && presetMeta.dimColor) || (isLight ? '#ffffff' : '#06080f'));
    bgDimOverlay.setAttribute('opacity', (state.bgDim / 100).toFixed(2));
    labelBgDim.textContent = isLight ? '背景柔白遮罩' : '背景压暗遮罩';

    // 画布暗角
    const vig = Number.isFinite(Number(state.bgVignette)) ? clamp(Number(state.bgVignette), 0, 80) : 0;
    if (vig > 0) {
      bgVignetteOverlay.setAttribute('visibility', 'visible');
      bgVignetteOverlay.setAttribute('opacity', (vig / 100).toFixed(2));
    } else {
      bgVignetteOverlay.setAttribute('visibility', 'hidden');
      bgVignetteOverlay.setAttribute('opacity', '0');
    }

    // 6. 底部字幕托底与参考线
    const scrimH = state.subtitleHeight > 0 ? Math.max(120, state.subtitleHeight + 56) : 120;
    subtitleScrim.setAttribute('y', String(CANVAS_H - scrimH));
    subtitleScrim.setAttribute('height', String(scrimH));
    subtitleScrim.setAttribute(
      'fill',
      isLight ? 'url(#subtitle-scrim-grad-light)' : 'url(#subtitle-scrim-grad)'
    );
    subtitleScrim.setAttribute('opacity', state.showSubtitleScrim && state.subtitleHeight > 0 ? '1' : '0');

    subtitleGuide.hidden = !state.showSubtitleGuide || state.subtitleHeight <= 0;
    subtitleGuide.style.height = `${state.subtitleHeight}px`;
    subtitleGuideLabel.textContent = `字幕预留空间 · ${state.subtitleHeight}px（录制前请在设置中关闭此参考线）`;

    // 7. 同步 OBS 坐标卡片列表 & 数值显示（拖拽中跳过重建 OBS 列表以保持流畅）
    if (!opts.skipObsList) {
      renderObsCoordsList(resolvedList);
    }
    valBgBlur.textContent = `${state.bgBlur}px`;
    valBgDim.textContent = `${state.bgDim}%`;
    valSubtitleHeight.textContent = `${state.subtitleHeight}px`;
    syncFooterUI();
    if (!opts.skipObsList && window.CastFrameI18n) {
      window.CastFrameI18n.apply();
    }
  }

  // ==================== 控制台面板渲染 ====================
  function renderWindowList() {
    windowListEl.innerHTML = '';
    selectAllWinsBtn.disabled = state.windows.length < 2;
    state.windows.forEach((win, idx) => {
      const m = resolveWindowMetrics(win);
      const isPrimary = win.id === selectedWindowId;
      const isMulti = !isPrimary && selectedWindowIds.has(win.id);
      const item = document.createElement('div');
      item.className = `window-item${isPrimary ? ' is-selected' : isMulti ? ' is-multi-selected' : ''}`;
      item.dataset.winId = win.id;
      item.innerHTML = `
        <div class="window-item-main">
          <div class="window-item-title">#${idx + 1} ${escapeHtml(win.name)}</div>
          <div class="window-item-meta">${m.screenW}×${m.screenH} · (${m.screenX}, ${m.screenY})${win.autoFit ? ' · 自动' : ''}</div>
        </div>
        <div class="window-item-actions">
          <button type="button" class="tiny-icon-btn" data-action="up" title="下移一层" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="tiny-icon-btn" data-action="down" title="上移一层" ${idx === state.windows.length - 1 ? 'disabled' : ''}>↓</button>
        </div>
      `;
      windowListEl.appendChild(item);
    });

    const multiCount = selectedWindowIds.size;
    multiAlignBar.hidden = multiCount < 2;
    if (multiCount >= 2) {
      multiAlignLabel.textContent = `已多选 ${multiCount} 个窗口（可直接一起拖动或对齐）`;
      btnDistX.disabled = multiCount < 3;
      btnDistY.disabled = multiCount < 3;
    }
  }

  function syncSelectedWindowInputs() {
    const win = getSelectedWindow();
    if (!win) {
      selectedWindowSection.hidden = true;
      return;
    }
    selectedWindowSection.hidden = false;
    const idx = state.windows.findIndex((w) => w.id === win.id);
    const m = resolveWindowMetrics(win);

    selectedWindowHeading.textContent = syncAllWindowStyle
      ? `窗口 #${idx + 1} 属性（样式同步全部）`
      : `窗口 #${idx + 1} 属性`;
    winDeleteBtn.disabled = state.windows.length <= 1;
    winPasteStyleBtn.disabled = !copiedWindowStyle;
    winApplyStyleAllBtn.disabled = state.windows.length <= 1;
    toggleSyncAllStyle.checked = syncAllWindowStyle;

    inputWinName.value = win.name;
    inputWinAspect.value = win.aspectRatio;
    if (win.aspectRatio === 'custom') {
      const r = getWindowAspectRatio(win);
      optWinAspectCustom.textContent = r ? `锁定当前 (${r.toFixed(2)}:1)` : '锁定当前比例';
    } else {
      optWinAspectCustom.textContent = '锁定当前比例';
    }
    chromeStyleSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.chrome === win.chromeStyle);
    });
    fieldWinTitle.hidden = win.chromeStyle === 'frameless';
    labelWinTitle.textContent = win.chromeStyle === 'floating' ? '外置标题文字' : '窗口顶栏文字';
    inputWindowTitle.value = win.windowTitle;

    const isFloating = win.chromeStyle === 'floating';
    floatingTitleOptions.hidden = !isFloating;
    if (isFloating) {
      const fSize = Number.isFinite(Number(win.titleFontSize)) ? clamp(Number(win.titleFontSize), 14, 96) : 42;
      const fSpace = Number.isFinite(Number(win.titleLetterSpacing)) ? clamp(Number(win.titleLetterSpacing), -2, 16) : 2;
      const ox = Number.isFinite(Number(win.titleOffsetX)) ? clamp(Number(win.titleOffsetX), -160, 160) : 0;
      const oy = Number.isFinite(Number(win.titleOffsetY)) ? clamp(Number(win.titleOffsetY), -100, 100) : 0;
      toggleTitleBold.checked = win.titleBold !== false;
      toggleTitleItalic.checked = Boolean(win.titleItalic);
      inputTitlePos.value = VALID_TITLE_POS.has(win.titlePos) ? win.titlePos : 'top-left';
      const curBackdrop = VALID_TITLE_BACKDROP.has(win.titleBackdrop) ? win.titleBackdrop : 'none';
      inputTitleBackdrop.value = curBackdrop;

      floatingOutlineOptions.hidden = curBackdrop !== 'outline';
      if (curBackdrop === 'outline') {
        const sc = normalizeHexColor(win.titleStrokeColor);
        const defaultStroke = state.theme === 'light' ? '#ffffff' : '#080a12';
        inputTitleStrokeColor.value = sc || defaultStroke;
        if (document.activeElement !== inputTitleStrokeColorHex) {
          inputTitleStrokeColorHex.value = sc ? sc.toUpperCase() : '';
        }
        resetTitleStrokeColorBtn.hidden = !sc;
        const sw = win.titleStrokeWidth;
        const defaultSw = state.surfaceStyle === 'sticker' ? 4 : 2;
        inputTitleStrokeWidth.value = String(sw !== null && sw !== undefined ? sw : defaultSw);
        valTitleStrokeWidth.textContent = sw !== null && sw !== undefined ? `${sw}px` : '自动';
      }

      floatingPillOptions.hidden = curBackdrop !== 'pill';
      if (curBackdrop === 'pill') {
        const pb = normalizeHexColor(win.titlePillBg);
        const defaultPb = state.theme === 'light' ? '#ffffff' : '#0d101a';
        inputTitlePillBg.value = pb || defaultPb;
        if (document.activeElement !== inputTitlePillBgHex) {
          inputTitlePillBgHex.value = pb ? pb.toUpperCase() : '';
        }
        resetTitlePillBgBtn.hidden = !pb;

        const po = win.titlePillOpacity;
        const defaultPo = state.surfaceStyle === 'sticker' ? 100 : state.theme === 'light' ? 86 : 84;
        inputTitlePillOpacity.value = String(po !== null && po !== undefined ? po : defaultPo);
        valTitlePillOpacity.textContent = po !== null && po !== undefined ? `${po}%` : '自动';

        const pbr = normalizeHexColor(win.titlePillBorder);
        const inheritedBorder =
          (win.borderColorMode === 'gradient'
            ? normalizeHexColor(win.borderGradStart) || '#a855f7'
            : normalizeHexColor(win.borderColor)) || (state.theme === 'light' ? '#334155' : '#a78bfa');
        inputTitlePillBorder.value = pbr || inheritedBorder;
        if (document.activeElement !== inputTitlePillBorderHex) {
          inputTitlePillBorderHex.value = pbr ? pbr.toUpperCase() : '';
        }
        resetTitlePillBorderBtn.hidden = !pbr;

        const pbw = win.titlePillBorderWidth;
        const defaultPbw = state.surfaceStyle === 'sticker' ? 2.5 : 1.5;
        inputTitlePillBw.value = String(pbw !== null && pbw !== undefined ? pbw : defaultPbw);
        valTitlePillBw.textContent =
          pbw !== null && pbw !== undefined ? (pbw === 0 ? '无' : `${pbw}px`) : '自动';
        fieldTitlePillBorder.hidden = pbw === 0;

        const pr = win.titlePillRadius;
        inputTitlePillRadius.value = String(pr !== null && pr !== undefined ? pr : 32);
        valTitlePillRadius.textContent =
          pr !== null && pr !== undefined && pr < 32 ? `${pr}px` : '全圆角';
      }
      const curCustomFont = (win.titleCustomFont || '').trim();
      const localOptVal = curCustomFont ? `local:${curCustomFont}` : '';
      const hasLocalOpt =
        localOptVal &&
        Array.from(localFontsOptgroup.options).some((opt) => opt.value === localOptVal);
      inputTitleFontPreset.value = hasLocalOpt ? localOptVal : win.titleFont || '';
      inputTitleFontCustom.value = curCustomFont;
      inputTitleSize.value = String(fSize);
      valTitleSize.textContent = `${fSize}px`;
      inputTitleSpacing.value = String(fSpace);
      valTitleSpacing.textContent = `${fSpace}px`;
      inputTitleOx.value = String(ox);
      valTitleOx.textContent = `${ox}px`;
      inputTitleOy.value = String(oy);
      valTitleOy.textContent = `${oy}px`;
      resetTitleOffsetBtn.hidden = ox === 0 && oy === 0;
      const tColor = normalizeHexColor(win.titleColor);
      const inheritedHex =
        (win.borderColorMode === 'gradient'
          ? normalizeHexColor(win.borderGradStart) || '#a855f7'
          : normalizeHexColor(win.borderColor)) || (state.theme === 'light' ? '#0f172a' : '#f8fafc');
      const tOpacity = Number.isFinite(Number(win.titleOpacity)) ? clamp(Number(win.titleOpacity), 10, 100) : 100;
      valTitleColor.textContent = tColor ? tColor.toUpperCase() : `跟随边框 (${inheritedHex.toUpperCase()})`;
      resetTitleColorBtn.hidden = !tColor;
      inputTitleColor.value = tColor || inheritedHex;
      if (document.activeElement !== inputTitleColorHex) {
        inputTitleColorHex.value = tColor ? tColor.toUpperCase() : '';
        inputTitleColorHex.placeholder = inheritedHex.toUpperCase();
      }
      titleColorSwatches.querySelectorAll('.swatch-btn').forEach((btn) => {
        btn.classList.toggle('is-active', (btn.dataset.color || '').toLowerCase() === tColor.toLowerCase());
      });
      inputTitleOpacity.value = String(tOpacity);
      valTitleOpacity.textContent = `${tOpacity}%`;
    }

    inputWinX.value = String(m.screenX);
    inputWinY.value = String(m.screenY);
    inputWinW.value = String(m.screenW);
    inputWinH.value = String(m.screenH);
    inputWinRadius.value = String(m.radius);
    valWinRadius.textContent = `${m.radius}px`;

    const bw = Number.isFinite(Number(win.borderWidth)) ? clamp(Number(win.borderWidth), 0, 10) : 1;
    const bStyle = win.borderStyle === 'dashed' || win.borderStyle === 'double' ? win.borderStyle : 'solid';
    const bMode = win.borderColorMode === 'gradient' ? 'gradient' : 'solid';
    const bColor = win.borderColor || '';
    const g1 = normalizeHexColor(win.borderGradStart) || '#a855f7';
    const g2 = normalizeHexColor(win.borderGradEnd) || '#38bdf8';
    const gAngle = Number.isFinite(Number(win.borderGradAngle)) ? clamp(Number(win.borderGradAngle), 0, 360) : 135;
    const isMarquee = Boolean(win.borderMarquee);
    const isRainbow = Boolean(win.borderMarqueeRainbow);
    const mSpeed = Number.isFinite(Number(win.borderMarqueeSpeed)) ? clamp(Number(win.borderMarqueeSpeed), 1, 12) : 4;
    const bOpacity = Number.isFinite(Number(win.borderOpacity)) ? clamp(Number(win.borderOpacity), 10, 100) : 100;
    const bGlow = Number.isFinite(Number(win.borderGlow)) ? clamp(Number(win.borderGlow), 0, 32) : 0;

    const shadowMode = win.shadowEnabled === false ? 'none' : win.shadowStyle === 'hard' ? 'hard' : 'soft';
    winShadowSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.shadowMode === shadowMode);
    });
    fieldWinShadowColor.hidden = shadowMode !== 'hard';
    if (shadowMode === 'hard') {
      const shc = normalizeHexColor(win.shadowColor);
      inputWinShadowColor.value = shc || (state.theme === 'light' ? '#334155' : '#000000');
      if (document.activeElement !== inputWinShadowColorHex) {
        inputWinShadowColorHex.value = shc ? shc.toUpperCase() : '';
      }
      resetWinShadowColorBtn.hidden = !shc;
    }

    const wDecor = VALID_WINDOW_DECORS.has(win.windowDecor) ? win.windowDecor : 'none';
    const canDecor = win.chromeStyle === 'floating' || win.chromeStyle === 'frameless';
    fieldWinDecor.hidden = !canDecor;
    inputWinDecor.value = wDecor;
    fieldWinDecorColor.hidden = !(canDecor && wDecor !== 'none');
    if (canDecor && wDecor !== 'none') {
      const dcolor = normalizeHexColor(win.windowDecorColor);
      inputWinDecorColor.value = dcolor || normalizeHexColor(state.accentColor) || '#dba2ac';
      if (document.activeElement !== inputWinDecorColorHex) {
        inputWinDecorColorHex.value = dcolor ? dcolor.toUpperCase() : '';
      }
      resetWinDecorColorBtn.hidden = !dcolor;
    }

    const hasBorder = bw > 0;
    inputWinBorderWidth.value = String(bw);
    valWinBorderWidth.textContent = hasBorder ? `${bw}px` : '无';
    fieldWinBorderStyle.hidden = !hasBorder || bMode === 'gradient';
    inputWinBorderStyle.value = bStyle;
    inputWinBorderStyle.disabled = bMode === 'gradient';
    winBorderColorBlock.hidden = !hasBorder;
    fieldWinBorderOpacity.hidden = !hasBorder;

    winBorderModeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.borderMode === bMode);
    });
    winBorderSolidPanel.hidden = bMode !== 'solid';
    winBorderGradientPanel.hidden = bMode !== 'gradient';

    valWinBorderColor.textContent = bColor ? bColor.toUpperCase() : '跟随主题';
    if (bColor) inputWinBorderColor.value = bColor;
    if (document.activeElement !== inputWinBorderColorHex) {
      inputWinBorderColorHex.value = bColor ? bColor.toUpperCase() : '';
    }
    winBorderSwatches.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', (btn.dataset.color || '').toLowerCase() === bColor.toLowerCase());
    });

    inputWinBorderG1.value = g1;
    if (document.activeElement !== inputWinBorderG1Hex) inputWinBorderG1Hex.value = g1.toUpperCase();
    inputWinBorderG2.value = g2;
    if (document.activeElement !== inputWinBorderG2Hex) inputWinBorderG2Hex.value = g2.toUpperCase();
    winBorderGradColorsRow.hidden = isRainbow;
    inputWinBorderGradAngle.value = String(gAngle);
    valWinBorderGradAngle.textContent = `${gAngle}°`;
    fieldWinBorderGradAngle.hidden = isMarquee;
    toggleWinBorderMarquee.checked = isMarquee;
    toggleWinBorderRainbow.checked = isRainbow;
    fieldWinBorderMarqueeSpeed.hidden = !isMarquee;
    inputWinBorderMarqueeSpeed.value = String(mSpeed);
    valWinBorderMarqueeSpeed.textContent = `${mSpeed.toFixed(1)}s`;
    winBorderGradPresets.querySelectorAll('.swatch-btn').forEach((btn) => {
      if (btn.dataset.rainbow === '1') {
        btn.classList.toggle('is-active', isRainbow);
      } else {
        btn.classList.toggle(
          'is-active',
          !isRainbow &&
            (btn.dataset.g1 || '').toLowerCase() === g1.toLowerCase() &&
            (btn.dataset.g2 || '').toLowerCase() === g2.toLowerCase()
        );
      }
    });
    inputWinBorderOpacity.value = String(bOpacity);
    valWinBorderOpacity.textContent = `${bOpacity}%`;
    inputWinBorderGlow.value = String(bGlow);
    valWinBorderGlow.textContent = bGlow === 0 ? '关闭' : `${bGlow}px`;

    const media = previewMediaMap.get(win.id);
    const isVideo = Boolean(media && media.type === 'video');
    clearMediaBtn.hidden = !media;
    clearAllMediaBtn.hidden = previewMediaMap.size === 0;
    videoControlsRow.hidden = !isVideo;
    if (isVideo) {
      toggleMuteBtn.textContent = media.muted ? '取消静音' : '静音';
    }
  }

  function renderObsCoordsList(resolvedList) {
    obsCoordsList.innerHTML = '';
    resolvedList.forEach(({ win, index, metrics }) => {
      const card = document.createElement('div');
      card.className = 'obs-coords-card';

      let bindHtml = '';
      if (obsConnected) {
        const boundName = win.obsSourceName || '';
        const optionsHtml = [
          `<option value="">-- 绑定 OBS 采集源 --</option>`,
          ...obsSceneItems.map((item) => {
            const sel = item.sourceName === boundName ? ' selected' : '';
            const label = item.displayLabel || item.sourceName;
            return `<option value="${escapeHtml(item.sourceName)}"${sel}>${escapeHtml(label)}</option>`;
          }),
        ].join('');
        const hasMatch = Boolean(boundName && obsSceneItems.some((it) => it.sourceName === boundName));
        bindHtml = `
          <div class="obs-bind-row">
            <select data-bind-win="${win.id}" title="选择要自动对齐到此窗口的 OBS 采集源">${optionsHtml}</select>
            <button type="button" class="btn btn-primary btn-xs" data-align-win="${win.id}" ${hasMatch ? '' : 'disabled'}>对齐</button>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="obs-coord-header">
          <span class="obs-coord-title">#${index + 1} ${escapeHtml(win.name)}</span>
          <button type="button" class="btn btn-ghost btn-xs" data-copy-win="${win.id}">复制坐标</button>
        </div>
        <div class="coord-grid">
          <div><span>位置 X</span><strong>${metrics.screenX}</strong></div>
          <div><span>位置 Y</span><strong>${metrics.screenY}</strong></div>
          <div><span>宽度 W</span><strong>${metrics.screenW}</strong></div>
          <div><span>高度 H</span><strong>${metrics.screenH}</strong></div>
        </div>
        ${bindHtml}
      `;
      obsCoordsList.appendChild(card);
    });
  }

  function buildTemplateThumbHtml(tpl) {
    const snap = tpl.snapshot;
    const orient = normalizeOrientation(snap.orientation);
    const isPortrait = orient === 'portrait';
    const size = ORIENTATION_SIZES[orient];
    const tw = size.w;
    const th = size.h;
    const wins = Array.isArray(snap.windows) ? snap.windows : [];
    const barHtml = snap.showTopBar ? '<div class="template-thumb-bar"></div>' : '';
    const winHtml = wins
      .map((w) => {
        const left = ((w.x / tw) * 100).toFixed(1);
        const top = ((w.y / th) * 100).toFixed(1);
        const width = ((w.w / tw) * 100).toFixed(1);
        const height = ((w.h / th) * 100).toFixed(1);
        return `<div class="template-thumb-win" style="left:${left}%;top:${top}%;width:${width}%;height:${height}%"></div>`;
      })
      .join('');
    if (isPortrait) {
      return `<div class="template-thumb is-portrait"><div class="template-thumb-inner">${barHtml}${winHtml}</div></div>`;
    }
    return `<div class="template-thumb">${barHtml}${winHtml}</div>`;
  }

  function renderTemplateLists() {
    const activeTpl = getAllTemplates().find((t) => t.id === state.activeTemplateId);
    activeTemplateBadge.textContent = activeTpl ? activeTpl.name : '自定义配置';
    const isCustomActive = Boolean(activeTpl && !activeTpl.builtin);
    updateCurTplBtn.hidden = !isCustomActive;

    // 内置模板
    builtinTemplateList.innerHTML = '';
    BUILTIN_TEMPLATES.forEach((tpl) => {
      const card = document.createElement('div');
      card.className = `template-card${tpl.id === state.activeTemplateId ? ' is-active' : ''}`;
      card.dataset.tplId = tpl.id;
      card.innerHTML = `
        ${buildTemplateThumbHtml(tpl)}
        <div class="template-info">
          <div class="template-title-row">
            <span class="template-name">${escapeHtml(tpl.name)}</span>
            <span class="template-tag">${escapeHtml(tpl.category)}</span>
          </div>
          <div class="template-desc">${escapeHtml(tpl.description)}</div>
        </div>
        <div class="template-actions">
          <button type="button" class="btn btn-ghost btn-xs" data-tpl-action="copy-url" data-tpl-id="${tpl.id}" title="一键复制此模板的 OBS 场景链接">复制链接</button>
        </div>
      `;
      builtinTemplateList.appendChild(card);
    });

    // 自定义模板
    customTemplateList.innerHTML = '';
    if (!customTemplates.length) {
      customTemplateList.innerHTML = `
        <div class="template-empty">
          还没有保存的自定义模板。<br/>调整好布局与外观后，在顶部快捷栏输入名称点击「另存模板」即可随时复用。
        </div>
      `;
      return;
    }

    customTemplates.forEach((tpl) => {
      const winCount = (tpl.snapshot.windows || []).length;
      const card = document.createElement('div');
      card.className = `template-card${tpl.id === state.activeTemplateId ? ' is-active' : ''}`;
      card.dataset.tplId = tpl.id;
      card.innerHTML = `
        ${buildTemplateThumbHtml(tpl)}
        <div class="template-info">
          <div class="template-title-row">
            <span class="template-name">${escapeHtml(tpl.name)}</span>
            <span class="template-tag">${escapeHtml(tpl.category || '自定义')}</span>
          </div>
          <div class="template-desc">${winCount} 个窗口 · ${tpl.snapshot.theme === 'light' ? '亮色' : '深色'}</div>
        </div>
        <div class="template-actions">
          <button type="button" class="btn btn-ghost btn-xs" data-tpl-action="copy-url" data-tpl-id="${tpl.id}" title="一键复制此模板的 OBS 场景链接">复制链接</button>
          <button type="button" class="tiny-icon-btn" data-tpl-action="rename" data-tpl-id="${tpl.id}" title="重命名">✎</button>
          <button type="button" class="tiny-icon-btn" data-tpl-action="delete" data-tpl-id="${tpl.id}" title="删除模板">✕</button>
        </div>
      `;
      customTemplateList.appendChild(card);
    });
  }

  function syncFooterUI() {
    if (footerUndoBtn) {
      footerUndoBtn.disabled = undoStack.length === 0;
    }
    if (footerEditBtn) {
      footerEditBtn.classList.toggle('is-active', editMode);
    }
    if (footerGuidesBtn) {
      footerGuidesBtn.classList.toggle('is-active', Boolean(state.showSubtitleGuide || state.showEmptyHint));
    }
  }

  function syncAppearanceInputs() {
    const curOrientation = normalizeOrientation(state.orientation);
    orientationSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.orientation === curOrientation);
    });

    // 品牌强调色
    const accentHex = normalizeHexColor(state.accentColor);
    valAccentColor.textContent = accentHex ? accentHex.toUpperCase() : '默认紫';
    inputAccentColor.value = accentHex || '#8b6eff';
    if (document.activeElement !== inputAccentColorHex) {
      inputAccentColorHex.value = accentHex ? accentHex.toUpperCase() : '';
    }
    accentColorSwatches.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', (btn.dataset.color || '').toLowerCase() === accentHex.toLowerCase());
    });

    // 背景模式与纹理/暗角
    const bgMode = state.bgMode === 'gradient' || state.bgMode === 'solid' ? state.bgMode : 'preset';
    bgModeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bgMode === bgMode);
    });
    bgModePresetPanel.hidden = bgMode !== 'preset';
    bgModeGradientPanel.hidden = bgMode !== 'gradient';
    bgModeSolidPanel.hidden = bgMode !== 'solid';

    const gStart = normalizeHexColor(state.bgGradStart) || '#0f172a';
    const gEnd = normalizeHexColor(state.bgGradEnd) || '#312e81';
    const gAngle = Number.isFinite(Number(state.bgGradAngle)) ? clamp(Number(state.bgGradAngle), 0, 360) : 135;
    inputBgGradStart.value = gStart;
    if (document.activeElement !== inputBgGradStartHex) inputBgGradStartHex.value = gStart.toUpperCase();
    inputBgGradEnd.value = gEnd;
    if (document.activeElement !== inputBgGradEndHex) inputBgGradEndHex.value = gEnd.toUpperCase();
    inputBgGradAngle.value = String(gAngle);
    valBgGradAngle.textContent = `${gAngle}°`;

    const solidHex = normalizeHexColor(state.bgSolidColor) || '#121524';
    inputBgSolidColor.value = solidHex;
    if (document.activeElement !== inputBgSolidColorHex) inputBgSolidColorHex.value = solidHex.toUpperCase();

    const pat = state.bgPattern === 'grid' || state.bgPattern === 'dots' || state.bgPattern === 'diagonal' ? state.bgPattern : 'none';
    bgPatternSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.pattern === pat);
    });
    const patOp = Number.isFinite(Number(state.bgPatternOpacity)) ? clamp(Number(state.bgPatternOpacity), 4, 50) : 14;
    inputBgPatternOpacity.value = String(patOp);
    valBgPatternOpacity.textContent = `${patOp}%`;
    fieldBgPatternOpacity.hidden = pat === 'none';
    const patColor = normalizeHexColor(state.bgPatternColor);
    fieldBgPatternColor.hidden = pat === 'none';
    inputBgPatternColor.value = patColor || (state.theme === 'light' ? '#0f172a' : '#ffffff');
    if (document.activeElement !== inputBgPatternColorHex) {
      inputBgPatternColorHex.value = patColor ? patColor.toUpperCase() : '';
    }
    resetBgPatternColorBtn.hidden = !patColor || pat === 'none';

    const vig = Number.isFinite(Number(state.bgVignette)) ? clamp(Number(state.bgVignette), 0, 80) : 0;
    inputBgVignette.value = String(vig);
    valBgVignette.textContent = `${vig}%`;

    toggleTopBar.checked = state.showTopBar;
    topBarFields.hidden = !state.showTopBar;
    topbarAlignSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.align === state.topBarAlign);
    });
    const tbStyle = state.topBarStyle === 'solid' || state.topBarStyle === 'minimal' ? state.topBarStyle : 'glass';
    topbarStyleSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.topbarStyle === tbStyle);
    });
    const tbSize = state.topBarSize === 'sm' || state.topBarSize === 'lg' ? state.topBarSize : 'md';
    topbarSizeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.topbarSize === tbSize);
    });

    inputTopic.value = state.topic;
    inputBrand.value = state.brand;
    inputVersion.value = state.version;
    inputSubBadge.value = state.subBadge;
    inputBgUrl.value = state.bgUrl;
    const hasBgImage = Boolean(normalizeBgUrl(state.bgUrl) || customBgObjectUrl);
    fieldBgBlur.hidden = !hasBgImage;
    clearBgBtn.hidden = !hasBgImage;
    inputBgBlur.value = String(state.bgBlur);
    valBgBlur.textContent = `${state.bgBlur}px`;
    inputBgDim.value = String(state.bgDim);
    valBgDim.textContent = `${state.bgDim}%`;
    inputSubtitleHeight.value = String(state.subtitleHeight);
    valSubtitleHeight.textContent = `${state.subtitleHeight}px`;
    fieldSubtitleScrim.hidden = state.subtitleHeight <= 0;
    toggleSubtitleScrim.checked = state.showSubtitleScrim;
    toggleSubtitleGuide.checked = state.showSubtitleGuide;
    toggleEmptyHint.checked = state.showEmptyHint;
    toggleEditMode.checked = editMode;

    themeModeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.theme === state.theme);
    });
    const curSurface = state.surfaceStyle === 'sticker' ? 'sticker' : 'glass';
    surfaceStyleSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.surfaceStyle === curSurface);
    });
    document.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === state.preset);
    });
    syncFooterUI();
  }

  function syncAllUI() {
    ensureValidSelection();
    renderWindowList();
    syncSelectedWindowInputs();
    renderTemplateLists();
    syncAppearanceInputs();
    if (window.CastFrameI18n) window.CastFrameI18n.apply();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 状态更新辅助 ====================
  function updateState(patch, skipUI = false) {
    state = { ...state, ...patch };
    saveState();
    render();
    if (!skipUI) syncAllUI();
  }

  function updateSelectedWindow(patch, syncList = true) {
    const win = getSelectedWindow();
    if (!win) return;
    Object.assign(win, patch);

    if (syncAllWindowStyle && state.windows.length > 1) {
      const stylePatch = {};
      let hasStyleChange = false;
      Object.keys(patch).forEach((k) => {
        if (WINDOW_STYLE_KEY_SET.has(k)) {
          stylePatch[k] = patch[k];
          hasStyleChange = true;
        }
      });
      if (hasStyleChange) {
        state.windows.forEach((w) => {
          if (w.id === win.id) return;
          Object.assign(w, stylePatch);
          if (stylePatch.chromeStyle === 'floating' && !String(w.windowTitle || '').trim()) {
            w.windowTitle = w.name || 'MAIN';
          }
        });
      }
    }

    saveState();
    render();
    if (syncList) renderWindowList();
    syncSelectedWindowInputs();
  }

  function setDrawerOpen(open) {
    controlDrawer.classList.toggle('is-open', open);
    updateCanvasScale();
  }

  function setEditMode(enabled, silent = false) {
    if (!enabled) finishDragSession();
    editMode = enabled;
    toggleEditMode.checked = editMode;
    render();
    if (!silent) {
      showToast(editMode ? '已开启画布拖拽布局（拖动窗口移动/缩放，按 E 退出）' : '已退出布局编辑模式');
    }
  }

  function switchTab(tabName) {
    drawerTabs.querySelectorAll('.drawer-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.tabPanel === tabName);
    });
  }

  // ==================== 窗口增删改操作 ====================
  function addWindowByPreset(kind) {
    pushUndoSnapshot();
    const idx = state.windows.length + 1;
    // 添加新窗口时，如果现有窗口处于 autoFit，先固化其当前坐标以免跳变
    state.windows.forEach((w) => {
      if (w.autoFit) {
        const m = resolveWindowMetrics(w);
        w.x = m.screenX;
        w.y = m.screenY;
        w.w = m.screenW;
        w.h = m.screenH;
        w.autoFit = false;
      }
    });

    const offset = ((idx - 1) % 5) * 32;
    const safeMaxW = CANVAS_W - 72;
    let newWin;
    if (kind === '16:9') {
      const w = Math.min(960, Math.floor(safeMaxW / 16) * 16);
      const h = Math.round((w * 9) / 16);
      newWin = {
        id: generateId('win'),
        name: `屏幕 ${idx}`,
        x: clamp(Math.round((CANVAS_W - w) / 2) + offset, 36, Math.max(36, CANVAS_W - w - 36)),
        y: clamp(160 + offset, CHROME_BAR_H + 20, Math.max(CHROME_BAR_H + 20, CANVAS_H - h - 36)),
        w,
        h,
        aspectRatio: '16:9',
        chromeStyle: 'macos',
        windowTitle: `演示窗口 ${idx}`,
        radius: 14,
        autoFit: false,
      };
    } else if (kind === '4:3') {
      const w = Math.min(400, safeMaxW);
      const h = Math.round((w * 3) / 4);
      newWin = {
        id: generateId('win'),
        name: `摄像头 ${idx}`,
        x: clamp(CANVAS_W - w - 48 - offset, 36, Math.max(36, CANVAS_W - w - 36)),
        y: clamp(140 + offset, 36, Math.max(36, CANVAS_H - h - 36)),
        w,
        h,
        aspectRatio: '4:3',
        chromeStyle: 'frameless',
        windowTitle: '摄像头',
        radius: 16,
        autoFit: false,
      };
    } else if (kind === '9:16') {
      const w = Math.min(360, safeMaxW);
      const h = Math.round((w * 16) / 9);
      newWin = {
        id: generateId('win'),
        name: `竖屏/弹幕 ${idx}`,
        x: clamp(CANVAS_W - w - 48 - offset, 36, Math.max(36, CANVAS_W - w - 36)),
        y: clamp(140 + offset, 36, Math.max(36, CANVAS_H - h - 36)),
        w,
        h,
        aspectRatio: '9:16',
        chromeStyle: 'frameless',
        windowTitle: '竖屏区域',
        radius: 14,
        autoFit: false,
      };
    } else {
      const w = Math.min(640, safeMaxW);
      const h = Math.min(480, CANVAS_H - 180);
      newWin = {
        id: generateId('win'),
        name: `自定义框 ${idx}`,
        x: clamp(Math.round((CANVAS_W - w) / 2) + offset, 36, Math.max(36, CANVAS_W - w - 36)),
        y: clamp(180 + offset, 36, Math.max(36, CANVAS_H - h - 36)),
        w,
        h,
        aspectRatio: 'free',
        chromeStyle: 'frameless',
        windowTitle: `窗口 ${idx}`,
        radius: 14,
        autoFit: false,
      };
    }

    state.windows.push(newWin);
    selectSingleWindow(newWin.id);
    if (!editMode) editMode = true;
    saveState();
    syncAllUI();
    render();
    showToast(`已添加窗口：${newWin.name}`);
  }

  function duplicateSelectedWindow() {
    const win = getSelectedWindow();
    if (!win) return;
    pushUndoSnapshot();
    const m = resolveWindowMetrics(win);
    const copy = {
      ...cloneData(win),
      id: generateId('win'),
      name: `${win.name} 副本`,
      x: clamp(m.screenX + 40, 0, CANVAS_W - m.screenW),
      y: clamp(m.screenY + 40, m.chromeH, CANVAS_H - m.screenH),
      w: m.screenW,
      h: m.screenH,
      autoFit: false,
    };
    state.windows.push(copy);
    selectSingleWindow(copy.id);
    saveState();
    syncAllUI();
    render();
    showToast(`已复制窗口：${copy.name}`);
  }

  function deleteSelectedWindow() {
    if (state.windows.length <= 1) {
      showToast('至少需要保留 1 个演示窗口');
      return;
    }
    const idx = state.windows.findIndex((w) => w.id === selectedWindowId);
    if (idx < 0) return;
    pushUndoSnapshot();
    const removed = state.windows[idx];
    clearWindowPreviewMedia(removed.id, true);
    state.windows.splice(idx, 1);
    selectSingleWindow(state.windows[Math.max(0, idx - 1)].id);
    saveState();
    syncAllUI();
    render();
    showToast(`已删除窗口：${removed.name}`);
  }

  // ==================== 多选批量对齐与等距分布 ====================
  function solidifyWindows(list) {
    list.forEach((w) => {
      const m = resolveWindowMetrics(w);
      if (w.autoFit) {
        w.x = m.screenX;
        w.y = m.screenY;
        w.w = m.screenW;
        w.h = m.screenH;
        w.autoFit = false;
      }
    });
  }

  function applyMultiAlign(action) {
    const targets = state.windows.filter((w) => selectedWindowIds.has(w.id));
    if (targets.length < 2) return;
    if ((action === 'dist-x' || action === 'dist-y') && targets.length < 3) {
      showToast('等距分布需要至少选中 3 个窗口');
      return;
    }

    pushUndoSnapshot();
    solidifyWindows(targets);
    const items = targets.map((w) => ({ w, m: resolveWindowMetrics(w) }));
    const primary = getSelectedWindow();
    const primaryMetrics = primary ? resolveWindowMetrics(primary) : items[0].m;

    if (action === 'left') {
      const minX = Math.min(...items.map((i) => i.m.frameX));
      items.forEach(({ w }) => { w.x = minX; });
    } else if (action === 'right') {
      const maxR = Math.max(...items.map((i) => i.m.frameX + i.m.frameW));
      items.forEach(({ w, m }) => { w.x = clamp(maxR - m.screenW, 0, CANVAS_W - m.screenW); });
    } else if (action === 'center-x') {
      const minX = Math.min(...items.map((i) => i.m.frameX));
      const maxR = Math.max(...items.map((i) => i.m.frameX + i.m.frameW));
      const cx = (minX + maxR) / 2;
      items.forEach(({ w, m }) => { w.x = clamp(Math.round(cx - m.screenW / 2), 0, CANVAS_W - m.screenW); });
    } else if (action === 'top') {
      const minTop = Math.min(...items.map((i) => i.m.frameY));
      items.forEach(({ w, m }) => { w.y = clamp(minTop + m.chromeH, m.chromeH, CANVAS_H - m.screenH); });
    } else if (action === 'bottom') {
      const maxB = Math.max(...items.map((i) => i.m.frameY + i.m.frameH));
      items.forEach(({ w, m }) => { w.y = clamp(maxB - m.screenH, m.chromeH, CANVAS_H - m.screenH); });
    } else if (action === 'center-y') {
      const minTop = Math.min(...items.map((i) => i.m.frameY));
      const maxB = Math.max(...items.map((i) => i.m.frameY + i.m.frameH));
      const cy = (minTop + maxB) / 2;
      items.forEach(({ w, m }) => {
        const frameTop = Math.round(cy - m.frameH / 2);
        w.y = clamp(frameTop + m.chromeH, m.chromeH, CANVAS_H - m.screenH);
      });
    } else if (action === 'same-w') {
      const targetW = primaryMetrics.screenW;
      items.forEach(({ w, m }) => {
        const ratio = getWindowAspectRatio(w);
        const nw = clamp(targetW, MIN_WIN_W, CANVAS_W - m.screenX);
        const nh = ratio ? clamp(Math.round(nw / ratio), MIN_WIN_H, CANVAS_H - m.screenY) : m.screenH;
        w.w = ratio ? Math.round(nh * ratio) : nw;
        w.h = nh;
      });
    } else if (action === 'same-h') {
      const targetH = primaryMetrics.screenH;
      items.forEach(({ w, m }) => {
        const ratio = getWindowAspectRatio(w);
        const nh = clamp(targetH, MIN_WIN_H, CANVAS_H - m.screenY);
        const nw = ratio ? clamp(Math.round(nh * ratio), MIN_WIN_W, CANVAS_W - m.screenX) : m.screenW;
        w.w = nw;
        w.h = ratio ? Math.round(nw / ratio) : nh;
      });
    } else if (action === 'dist-x') {
      const sorted = [...items].sort((a, b) => a.m.frameX - b.m.frameX);
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const totalSpan = last.m.frameX + last.m.frameW - first.m.frameX;
      const totalWinW = sorted.reduce((acc, it) => acc + it.m.frameW, 0);
      const gap = (totalSpan - totalWinW) / (sorted.length - 1);
      let cursor = first.m.frameX;
      sorted.forEach((it) => {
        it.w.x = clamp(Math.round(cursor), 0, CANVAS_W - it.m.screenW);
        cursor += it.m.frameW + gap;
      });
    } else if (action === 'dist-y') {
      const sorted = [...items].sort((a, b) => a.m.frameY - b.m.frameY);
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const totalSpan = last.m.frameY + last.m.frameH - first.m.frameY;
      const totalWinH = sorted.reduce((acc, it) => acc + it.m.frameH, 0);
      const gap = (totalSpan - totalWinH) / (sorted.length - 1);
      let cursor = first.m.frameY;
      sorted.forEach((it) => {
        it.w.y = clamp(Math.round(cursor + it.m.chromeH), it.m.chromeH, CANVAS_H - it.m.screenH);
        cursor += it.m.frameH + gap;
      });
    }

    saveState();
    syncAllUI();
    render();
    if (obsConnected && obsLiveSync && obsBindingConfirmed) void alignAllBoundWindowsToObs(true);
    showToast('已完成批量对齐（按 Ctrl+Z 可撤销）');
  }

  // ==================== 画布拖拽移动与缩放（含磁吸对齐） ====================
  function clearSnapGuides() {
    snapGuidesLayer.innerHTML = '';
  }

  function renderSnapGuides(vLines, hLines) {
    snapGuidesLayer.innerHTML = '';
    vLines.forEach((x) => {
      const el = document.createElement('div');
      el.className = 'snap-guide-v';
      el.style.left = `${x}px`;
      snapGuidesLayer.appendChild(el);
    });
    hLines.forEach((y) => {
      const el = document.createElement('div');
      el.className = 'snap-guide-h';
      el.style.top = `${y}px`;
      snapGuidesLayer.appendChild(el);
    });
  }

  function collectSnapTargets(excludeWinIds) {
    const excluded = excludeWinIds instanceof Set ? excludeWinIds : new Set([excludeWinIds]);
    const xTargets = [0, 36, 40, 48, CANVAS_W / 2, CANVAS_W - 48, CANVAS_W - 40, CANVAS_W - 36, CANVAS_W];
    const yTargets = [0, 36, CANVAS_H / 2, CANVAS_H - 36, CANVAS_H];
    if (state.showTopBar) {
      yTargets.push(TOP_BAR_TOP + TOP_BAR_H + GAP_TOP_TO_MOCKUP);
    }
    if (state.subtitleHeight > 0) {
      yTargets.push(CANVAS_H - state.subtitleHeight - GAP_MOCKUP_TO_SUBTITLE);
    }

    state.windows.forEach((w) => {
      if (excluded.has(w.id)) return;
      const m = resolveWindowMetrics(w);
      xTargets.push(m.frameX, m.frameX + m.frameW / 2, m.frameX + m.frameW);
      yTargets.push(m.frameY, m.frameY + m.frameH / 2, m.frameY + m.frameH, m.screenY);
    });
    return { xTargets, yTargets };
  }

  function findClosestSnap(value, targets) {
    let bestDiff = SNAP_THRESHOLD + 1;
    let bestTarget = null;
    for (const t of targets) {
      const diff = t - value;
      if (Math.abs(diff) < Math.abs(bestDiff)) {
        bestDiff = diff;
        bestTarget = t;
      }
    }
    if (Math.abs(bestDiff) <= SNAP_THRESHOLD) {
      return { diff: bestDiff, target: bestTarget };
    }
    return null;
  }

  let dragSession = null;

  windowsContainer.addEventListener('pointerdown', (e) => {
    if (!editMode || e.button !== 0) return;
    const frameEl = e.target.closest('.mockup-frame');
    if (!frameEl) return;

    const winId = frameEl.dataset.winId;
    const win = state.windows.find((w) => w.id === winId);
    if (!win) return;

    e.preventDefault();
    const handleEl = e.target.closest('.resize-handle');

    // Ctrl / Shift 点击切换多选（点击缩放手柄时不切换）
    if (!handleEl && (e.ctrlKey || e.metaKey || e.shiftKey)) {
      toggleWindowSelection(winId);
      syncAllUI();
      render();
      return;
    }

    // 若点击的窗口不在当前多选集合内，则切为单选
    if (handleEl || !selectedWindowIds.has(winId)) {
      selectSingleWindow(winId);
    } else {
      selectedWindowId = winId;
    }

    pushUndoSnapshot();

    const mode = handleEl ? 'resize' : 'move';
    const dir = handleEl ? handleEl.dataset.dir : '';
    const movingWins =
      mode === 'move' && selectedWindowIds.size > 1
        ? state.windows.filter((w) => selectedWindowIds.has(w.id))
        : [win];
    solidifyWindows(movingWins);

    const m = resolveWindowMetrics(win);
    const groupItems = movingWins.map((w) => {
      const wm = resolveWindowMetrics(w);
      return { win: w, startX: wm.screenX, startY: wm.screenY, w: wm.screenW, h: wm.screenH, chromeH: wm.chromeH };
    });
    const excludeIds = new Set(movingWins.map((w) => w.id));

    dragSession = {
      win,
      frameEl,
      pointerId: e.pointerId,
      mode,
      dir,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: m.screenX,
      startY: m.screenY,
      startW: m.screenW,
      startH: m.screenH,
      chromeH: m.chromeH,
      groupItems,
      snapTargets: collectSnapTargets(excludeIds),
    };

    try {
      frameEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    syncAllUI();
    render({ skipObsList: true });
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragSession) return;
    if (e.pointerId !== dragSession.pointerId) return;
    // 若鼠标左键已松开（例如在窗口外松开未触发 pointerup），立即结束拖拽
    if ((e.buttons & 1) === 0) {
      finishDragSession();
      return;
    }
    const {
      win,
      mode,
      dir,
      startClientX,
      startClientY,
      startX,
      startY,
      startW,
      startH,
      chromeH,
      groupItems,
      snapTargets,
    } = dragSession;
    const dx = (e.clientX - startClientX) / (currentCanvasScale || 1);
    const dy = (e.clientY - startClientY) / (currentCanvasScale || 1);

    const vGuides = [];
    const hGuides = [];

    if (mode === 'move') {
      if (groupItems.length > 1) {
        // 多选成组平移 + 整体外框磁吸
        const minDx = Math.max(...groupItems.map((it) => -it.startX));
        const maxDx = Math.min(...groupItems.map((it) => CANVAS_W - it.w - it.startX));
        const minDy = Math.max(...groupItems.map((it) => it.chromeH - it.startY));
        const maxDy = Math.min(...groupItems.map((it) => CANVAS_H - it.h - it.startY));

        let moveX = clamp(Math.round(dx), minDx, maxDx);
        let moveY = clamp(Math.round(dy), minDy, maxDy);

        if (!e.altKey) {
          const gLeft = Math.min(...groupItems.map((it) => it.startX + moveX));
          const gRight = Math.max(...groupItems.map((it) => it.startX + it.w + moveX));
          const gTop = Math.min(...groupItems.map((it) => it.startY - it.chromeH + moveY));
          const gBottom = Math.max(...groupItems.map((it) => it.startY + it.h + moveY));

          let bestDx = SNAP_THRESHOLD + 1;
          let snapXLine = null;
          for (const anchor of [gLeft, (gLeft + gRight) / 2, gRight]) {
            const hit = findClosestSnap(anchor, snapTargets.xTargets);
            if (hit && Math.abs(hit.diff) < Math.abs(bestDx)) {
              bestDx = hit.diff;
              snapXLine = hit.target;
            }
          }
          if (Math.abs(bestDx) <= SNAP_THRESHOLD) {
            moveX = clamp(Math.round(moveX + bestDx), minDx, maxDx);
            vGuides.push(snapXLine);
          }

          let bestDy = SNAP_THRESHOLD + 1;
          let snapYLine = null;
          for (const anchor of [gTop, (gTop + gBottom) / 2, gBottom]) {
            const hit = findClosestSnap(anchor, snapTargets.yTargets);
            if (hit && Math.abs(hit.diff) < Math.abs(bestDy)) {
              bestDy = hit.diff;
              snapYLine = hit.target;
            }
          }
          if (Math.abs(bestDy) <= SNAP_THRESHOLD) {
            moveY = clamp(Math.round(moveY + bestDy), minDy, maxDy);
            hGuides.push(snapYLine);
          }
        }

        groupItems.forEach((it) => {
          it.win.x = it.startX + moveX;
          it.win.y = it.startY + moveY;
        });
      } else {
        let nx = Math.round(startX + dx);
        let ny = Math.round(startY + dy);
        nx = clamp(nx, 0, CANVAS_W - startW);
        ny = clamp(ny, chromeH, CANVAS_H - startH);

        // 按住 Alt 暂时关闭磁吸
        if (!e.altKey) {
          const frameTop = ny - chromeH;
          const frameH = startH + chromeH;

          let bestDx = SNAP_THRESHOLD + 1;
          let snapXLine = null;
          for (const anchor of [nx, nx + startW / 2, nx + startW]) {
            const hit = findClosestSnap(anchor, snapTargets.xTargets);
            if (hit && Math.abs(hit.diff) < Math.abs(bestDx)) {
              bestDx = hit.diff;
              snapXLine = hit.target;
            }
          }
          if (Math.abs(bestDx) <= SNAP_THRESHOLD) {
            nx = clamp(Math.round(nx + bestDx), 0, CANVAS_W - startW);
            vGuides.push(snapXLine);
          }

          let bestDy = SNAP_THRESHOLD + 1;
          let snapYLine = null;
          for (const anchor of [frameTop, ny, frameTop + frameH / 2, ny + startH]) {
            const hit = findClosestSnap(anchor, snapTargets.yTargets);
            if (hit && Math.abs(hit.diff) < Math.abs(bestDy)) {
              bestDy = hit.diff;
              snapYLine = hit.target;
            }
          }
          if (Math.abs(bestDy) <= SNAP_THRESHOLD) {
            ny = clamp(Math.round(ny + bestDy), chromeH, CANVAS_H - startH);
            hGuides.push(snapYLine);
          }
        }

        win.x = nx;
        win.y = ny;
      }
    } else if (mode === 'resize') {
      const ratio = !e.shiftKey ? getWindowAspectRatio(win) : null;
      let nx = startX;
      let ny = startY;
      let nw = startW;
      let nh = startH;

      const hasE = dir.includes('e');
      const hasW = dir.includes('w');
      const hasS = dir.includes('s');
      const hasN = dir.includes('n');

      if (hasE) nw = startW + dx;
      if (hasW) {
        nw = startW - dx;
        nx = startX + dx;
      }
      if (hasS) nh = startH + dy;
      if (hasN) {
        nh = startH - dy;
        ny = startY + dy;
      }

      if (ratio) {
        if ((hasE || hasW) && !(hasN || hasS)) {
          nh = nw / ratio;
        } else if ((hasN || hasS) && !(hasE || hasW)) {
          nw = nh * ratio;
        } else {
          if (Math.abs(dx) >= Math.abs(dy)) {
            nh = nw / ratio;
          } else {
            nw = nh * ratio;
          }
        }

        if (hasW) nx = startX + (startW - nw);
        if (hasN) ny = startY + (startH - nh);
      }

      // 缩放时磁吸对齐到其他窗口或画布参考线（按住 Alt 临时关闭）
      if (!e.altKey) {
        let snappedX = false;
        let snappedY = false;

        if (hasE) {
          const hit = findClosestSnap(nx + nw, snapTargets.xTargets);
          if (hit) {
            nw = hit.target - nx;
            vGuides.push(hit.target);
            snappedX = true;
          }
        } else if (hasW) {
          const hit = findClosestSnap(nx, snapTargets.xTargets);
          if (hit) {
            const rightEdge = startX + startW;
            nx = hit.target;
            nw = rightEdge - nx;
            vGuides.push(hit.target);
            snappedX = true;
          }
        }

        if (hasS) {
          const hit = findClosestSnap(ny + nh, snapTargets.yTargets);
          if (hit) {
            nh = hit.target - ny;
            hGuides.push(hit.target);
            snappedY = true;
          }
        } else if (hasN) {
          const hitFrame = findClosestSnap(ny - chromeH, snapTargets.yTargets);
          const hitScreen = findClosestSnap(ny, snapTargets.yTargets);
          const chosen =
            hitFrame && (!hitScreen || Math.abs(hitFrame.diff) <= Math.abs(hitScreen.diff))
              ? { target: hitFrame.target, nextY: hitFrame.target + chromeH }
              : hitScreen
                ? { target: hitScreen.target, nextY: hitScreen.target }
                : null;
          if (chosen) {
            const bottomEdge = startY + startH;
            ny = chosen.nextY;
            nh = bottomEdge - ny;
            hGuides.push(chosen.target);
            snappedY = true;
          }
        }

        // 若锁定比例，按命中的磁吸边同步推算另一边
        if (ratio) {
          if (snappedX && !snappedY) {
            nh = nw / ratio;
            if (hasN) ny = startY + (startH - nh);
          } else if (snappedY && !snappedX) {
            nw = nh * ratio;
            if (hasW) nx = startX + (startW - nw);
          }
        }
      }

      // 最小尺寸限制
      if (nw < MIN_WIN_W) {
        if (hasW) nx -= MIN_WIN_W - nw;
        nw = MIN_WIN_W;
        if (ratio) nh = nw / ratio;
      }
      if (nh < MIN_WIN_H) {
        if (hasN) ny -= MIN_WIN_H - nh;
        nh = MIN_WIN_H;
        if (ratio) nw = nh * ratio;
      }

      // 画布边界约束
      nx = Math.round(clamp(nx, 0, CANVAS_W - MIN_WIN_W));
      ny = Math.round(clamp(ny, chromeH, CANVAS_H - MIN_WIN_H));
      nw = Math.round(clamp(nw, MIN_WIN_W, CANVAS_W - nx));
      nh = Math.round(clamp(nh, MIN_WIN_H, CANVAS_H - ny));

      if (ratio) {
        if (nw / nh > ratio) {
          nw = Math.round(nh * ratio);
        } else {
          nh = Math.round(nw / ratio);
        }
      }

      win.x = nx;
      win.y = ny;
      win.w = nw;
      win.h = nh;
    }

    renderSnapGuides(vGuides, hGuides);
    render({ skipObsList: true });
    syncSelectedWindowInputs();
  });

  function finishDragSession() {
    if (!dragSession) return;
    const { frameEl, pointerId } = dragSession;
    dragSession = null;
    try {
      if (frameEl && frameEl.hasPointerCapture && frameEl.hasPointerCapture(pointerId)) {
        frameEl.releasePointerCapture(pointerId);
      }
    } catch {
      // ignore
    }
    clearSnapGuides();
    saveState();
    render();
    renderWindowList();
    syncSelectedWindowInputs();
    if (obsConnected && obsLiveSync && obsBindingConfirmed) void alignAllBoundWindowsToObs(true);
  }

  window.addEventListener('pointerup', finishDragSession);
  window.addEventListener('pointercancel', finishDragSession);
  window.addEventListener('blur', finishDragSession);

  // ==================== 本地预览素材（按窗口独立） ====================
  function applyPreviewMediaFile(file, targetWinId) {
    const winId = targetWinId || selectedWindowId || (state.windows[0] && state.windows[0].id);
    if (!file || !winId) return;
    clearWindowPreviewMedia(winId, true);

    const url = URL.createObjectURL(file);
    if (file.type.startsWith('video/')) {
      previewMediaMap.set(winId, { type: 'video', url, muted: true });
      showToast(`已载入预览视频：${file.name}`);
    } else if (file.type.startsWith('image/')) {
      previewMediaMap.set(winId, { type: 'image', url, muted: true });
      showToast(`已载入预览截图：${file.name}`);
    } else {
      URL.revokeObjectURL(url);
      return;
    }
    render();
    syncSelectedWindowInputs();
  }

  function clearWindowPreviewMedia(winId, silent = false) {
    const existing = previewMediaMap.get(winId);
    if (existing && existing.url) {
      URL.revokeObjectURL(existing.url);
    }
    previewMediaMap.delete(winId);
    render();
    syncSelectedWindowInputs();
    if (!silent) showToast('已清空当前窗口预览，恢复 OBS 透明镂空');
  }

  function clearAllPreviewMedia(silent = false) {
    for (const [, media] of previewMediaMap) {
      if (media && media.url) URL.revokeObjectURL(media.url);
    }
    previewMediaMap.clear();
    render();
    syncSelectedWindowInputs();
    if (!silent) showToast('已清空全部窗口预览素材');
  }

  // ==================== 自定义背景图 ====================
  function applyBackgroundFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    if (customBgObjectUrl) URL.revokeObjectURL(customBgObjectUrl);
    customBgObjectUrl = URL.createObjectURL(file);
    state.bgUrl = '';
    inputBgUrl.value = '';
    saveState();
    void saveBlobByKey(IDB_BG_KEY, file);
    syncAppearanceInputs();
    render();
    showToast(`已应用背景图：${file.name}`);
  }

  // ==================== 模板管理操作 ====================
  async function saveAsNewTemplate() {
    const name = inputTplName.value.trim();
    if (!name) {
      showToast('请先输入模板名称');
      inputTplName.focus();
      return;
    }
    if (obsConnected) {
      state.obsSceneName = inputObsScene.value || obsCurrentScene || state.obsSceneName || '';
      state.obsBrowserSourceName = inputObsBrowserSource.value || obsBrowserSourceName || state.obsBrowserSourceName || '';
    }
    const category = inputTplCategory.value || '自定义';
    const id = generateId('tpl');
    const newTpl = {
      id,
      name,
      category,
      builtin: false,
      createdAt: Date.now(),
      snapshot: extractSnapshotFromState(),
    };

    // 若当前使用本地上传的背景图，也为该模板单独备份一份
    if (!state.bgUrl && customBgObjectUrl) {
      const currentBlob = await loadBlobByKey(IDB_BG_KEY);
      if (currentBlob) {
        await saveBlobByKey(`tpl-bg-${id}`, currentBlob);
      }
    }

    customTemplates.unshift(newTpl);
    saveCustomTemplates();
    saveTemplateObsBinding(id, state.obsSceneName, state.obsBrowserSourceName);
    state.activeTemplateId = id;
    saveState();
    inputTplName.value = '';
    renderTemplateLists();
    showToast(`已保存新模板：${name}`);
  }

  async function overwriteCurrentTemplate() {
    const tpl = customTemplates.find((t) => t.id === state.activeTemplateId);
    if (!tpl) return;
    if (obsConnected) {
      state.obsSceneName = inputObsScene.value || obsCurrentScene || state.obsSceneName || '';
      state.obsBrowserSourceName = inputObsBrowserSource.value || obsBrowserSourceName || state.obsBrowserSourceName || '';
    }
    tpl.snapshot = extractSnapshotFromState();
    if (inputTplName.value.trim()) tpl.name = inputTplName.value.trim();
    tpl.category = inputTplCategory.value || tpl.category;
    tpl.updatedAt = Date.now();

    if (!state.bgUrl && customBgObjectUrl) {
      const currentBlob = await loadBlobByKey(IDB_BG_KEY);
      if (currentBlob) {
        await saveBlobByKey(`tpl-bg-${tpl.id}`, currentBlob);
      }
    }

    saveCustomTemplates();
    saveTemplateObsBinding(tpl.id, state.obsSceneName, state.obsBrowserSourceName);
    renderTemplateLists();
    scheduleObsAutoSync();
    showToast(`已覆盖保存模板：${tpl.name}`);
  }

  function exportCustomTemplatesJson() {
    if (!customTemplates.length) {
      showToast('当前没有自定义模板可导出');
      return;
    }
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      templates: customTemplates,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cast-frame-templates-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出 ${customTemplates.length} 个自定义模板`);
  }

  async function importTemplatesFromFile(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed.templates;
      if (!Array.isArray(list)) {
        showToast('导入失败：JSON 格式不正确');
        return;
      }
      let added = 0;
      list.forEach((item) => {
        if (!item || !item.name || !item.snapshot || !Array.isArray(item.snapshot.windows)) return;
        customTemplates.unshift({
          id: generateId('tpl'),
          name: String(item.name),
          category: String(item.category || '自定义'),
          builtin: false,
          createdAt: Date.now(),
          snapshot: item.snapshot,
        });
        added += 1;
      });
      if (added > 0) {
        saveCustomTemplates();
        renderTemplateLists();
        showToast(`成功导入 ${added} 个模板`);
      } else {
        showToast('未在文件中找到有效模板');
      }
    } catch {
      showToast('导入失败：无法解析 JSON 文件');
    }
  }

  // ==================== 事件绑定 ====================
  openControlsBtn.addEventListener('click', () => setDrawerOpen(true));
  closeControlsBtn.addEventListener('click', () => setDrawerOpen(false));
  langToggleBtn.addEventListener('click', () => {
    if (window.CastFrameI18n) {
      window.CastFrameI18n.toggleLang();
      syncAllUI();
      render();
    }
  });
  toggleEditBtn.addEventListener('click', () => setEditMode(!editMode));
  toggleEditMode.addEventListener('change', (e) => setEditMode(e.target.checked));

  drawerTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.drawer-tab');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  // 键盘快捷键：C 开关面板，E 开关拖拽布局，方向键微调选中窗口
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      if (controlDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        return;
      }
      if (editMode) {
        setEditMode(false);
        return;
      }
    }

    if (isTyping) return;

    // Ctrl+Z 撤销
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) {
      e.preventDefault();
      performUndo();
      return;
    }

    // Ctrl+D 复制当前选中窗口
    if (editMode && (e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      duplicateSelectedWindow();
      return;
    }

    // Delete 删除当前选中窗口
    if (editMode && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      deleteSelectedWindow();
      return;
    }

    if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      setDrawerOpen(!controlDrawer.classList.contains('is-open'));
      return;
    }

    if ((e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      setEditMode(!editMode);
      return;
    }

    if (editMode && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      const targets = state.windows.filter((w) => selectedWindowIds.has(w.id));
      if (!targets.length) return;
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      solidifyWindows(targets);
      targets.forEach((win) => {
        const m = resolveWindowMetrics(win);
        if (e.key === 'ArrowLeft') win.x = clamp(win.x - step, 0, CANVAS_W - win.w);
        if (e.key === 'ArrowRight') win.x = clamp(win.x + step, 0, CANVAS_W - win.w);
        if (e.key === 'ArrowUp') win.y = clamp(win.y - step, m.chromeH, CANVAS_H - win.h);
        if (e.key === 'ArrowDown') win.y = clamp(win.y + step, m.chromeH, CANVAS_H - win.h);
      });
      saveState();
      render();
      syncSelectedWindowInputs();
      renderWindowList();
    }
  });

  // 全选 / 取消多选 / 批量对齐按钮
  selectAllWinsBtn.addEventListener('click', () => {
    if (state.windows.length < 2) return;
    selectedWindowIds = new Set(state.windows.map((w) => w.id));
    if (!editMode) editMode = true;
    syncAllUI();
    render();
    showToast(`已全选 ${selectedWindowIds.size} 个窗口，可直接对齐或一起拖动`);
  });

  clearMultiSelectBtn.addEventListener('click', () => {
    if (selectedWindowId) selectSingleWindow(selectedWindowId);
    syncAllUI();
    render();
  });

  multiAlignBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-multi-align]');
    if (!btn) return;
    applyMultiAlign(btn.dataset.multiAlign);
  });

  // 添加窗口按钮组
  document.querySelectorAll('[data-add-window]').forEach((btn) => {
    btn.addEventListener('click', () => addWindowByPreset(btn.dataset.addWindow));
  });

  // 窗口列表点击（单选 / Ctrl或Shift多选 / 上下调整层级）
  windowListEl.addEventListener('click', (e) => {
    const item = e.target.closest('.window-item');
    if (!item) return;
    const winId = item.dataset.winId;
    const actionBtn = e.target.closest('[data-action]');

    if (actionBtn) {
      const idx = state.windows.findIndex((w) => w.id === winId);
      if (idx < 0) return;
      pushUndoSnapshot();
      const action = actionBtn.dataset.action;
      if (action === 'up' && idx > 0) {
        [state.windows[idx - 1], state.windows[idx]] = [state.windows[idx], state.windows[idx - 1]];
      } else if (action === 'down' && idx < state.windows.length - 1) {
        [state.windows[idx + 1], state.windows[idx]] = [state.windows[idx], state.windows[idx + 1]];
      }
      saveState();
      syncAllUI();
      render();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      toggleWindowSelection(winId);
    } else {
      selectSingleWindow(winId);
    }
    syncAllUI();
    render();
  });

  winDuplicateBtn.addEventListener('click', duplicateSelectedWindow);
  winDeleteBtn.addEventListener('click', deleteSelectedWindow);

  winCopyStyleBtn.addEventListener('click', () => {
    const win = getSelectedWindow();
    if (!win) return;
    copiedWindowStyle = extractWindowStyle(win);
    syncSelectedWindowInputs();
    showToast(`已复制「${win.name}」的样式（不含大小位置）`);
  });

  winPasteStyleBtn.addEventListener('click', () => {
    const win = getSelectedWindow();
    if (!win || !copiedWindowStyle) return;
    pushUndoSnapshot();
    const patch = { ...copiedWindowStyle };
    if (patch.chromeStyle === 'floating' && !String(win.windowTitle || '').trim()) {
      patch.windowTitle = win.name || 'MAIN';
    }
    Object.assign(win, patch);
    saveState();
    render();
    renderWindowList();
    syncSelectedWindowInputs();
    showToast(`已将样式粘贴到「${win.name}」`);
  });

  winApplyStyleAllBtn.addEventListener('click', () => {
    const win = getSelectedWindow();
    if (!win || state.windows.length <= 1) return;
    pushUndoSnapshot();
    const style = extractWindowStyle(win);
    state.windows.forEach((w) => {
      if (w.id === win.id) return;
      Object.assign(w, style);
      if (style.chromeStyle === 'floating' && !String(w.windowTitle || '').trim()) {
        w.windowTitle = w.name || 'MAIN';
      }
    });
    saveState();
    render();
    renderWindowList();
    syncSelectedWindowInputs();
    showToast(`已将「${win.name}」的样式同步应用到全部 ${state.windows.length} 个窗口`);
  });

  toggleSyncAllStyle.addEventListener('change', (e) => {
    syncAllWindowStyle = e.target.checked;
    syncSelectedWindowInputs();
    showToast(
      syncAllWindowStyle
        ? '已开启「统一设置全部」：修改标题、字体、边框、圆角、阴影将实时同步到所有窗口'
        : '已关闭「统一设置全部」：仅修改当前选中窗口'
    );
  });

  // 当前选中窗口属性编辑
  inputWinName.addEventListener('input', (e) => {
    updateSelectedWindow({ name: e.target.value }, true);
  });

  inputWinAspect.addEventListener('change', (e) => {
    const nextAspect = e.target.value;
    const win = getSelectedWindow();
    if (!win) return;
    const m = resolveWindowMetrics(win);
    const patch = { aspectRatio: nextAspect, autoFit: false, x: m.screenX, y: m.screenY, w: m.screenW, h: m.screenH };
    if (nextAspect === 'custom') {
      const curRatio = m.screenH > 0 ? m.screenW / m.screenH : 1;
      patch.customRatio = Number(curRatio.toFixed(6));
      updateSelectedWindow(patch, true);
      showToast(`已锁定当前比例（${m.screenW}×${m.screenH} ≈ ${curRatio.toFixed(2)}:1）`);
      return;
    }
    const ratio = ASPECT_RATIOS[nextAspect];
    if (ratio) {
      patch.h = clamp(Math.round(m.screenW / ratio), MIN_WIN_H, CANVAS_H - m.screenY);
      patch.w = Math.round(patch.h * ratio);
    }
    updateSelectedWindow(patch, true);
  });

  chromeStyleSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const chromeStyle = btn.dataset.chrome;
    if (VALID_CHROME_STYLES.has(chromeStyle)) {
      const win = getSelectedWindow();
      const patch = { chromeStyle };
      if (chromeStyle === 'floating' && win && !win.windowTitle.trim()) {
        patch.windowTitle = win.name || 'MAIN';
      }
      updateSelectedWindow(patch, true);
    }
  });

  inputWindowTitle.addEventListener('input', (e) => {
    updateSelectedWindow({ windowTitle: e.target.value }, false);
  });

  // 外置标题样式事件
  toggleTitleBold.addEventListener('change', (e) => {
    updateSelectedWindow({ titleBold: e.target.checked }, false);
  });
  toggleTitleItalic.addEventListener('change', (e) => {
    updateSelectedWindow({ titleItalic: e.target.checked }, false);
  });
  inputTitlePos.addEventListener('change', (e) => {
    updateSelectedWindow({ titlePos: e.target.value }, false);
  });
  inputTitleBackdrop.addEventListener('change', (e) => {
    updateSelectedWindow({ titleBackdrop: e.target.value }, false);
  });

  // 描边细节事件
  inputTitleStrokeColor.addEventListener('input', (e) => {
    updateSelectedWindow({ titleStrokeColor: e.target.value }, false);
  });
  bindHexColorInput(inputTitleStrokeColorHex, (hex) => updateSelectedWindow({ titleStrokeColor: hex }, false), true);
  resetTitleStrokeColorBtn.addEventListener('click', () => {
    updateSelectedWindow({ titleStrokeColor: '' }, false);
  });
  inputTitleStrokeWidth.addEventListener('input', (e) => {
    updateSelectedWindow({ titleStrokeWidth: Number(e.target.value) }, false);
  });

  // 胶囊底色细节事件
  inputTitlePillBg.addEventListener('input', (e) => {
    updateSelectedWindow({ titlePillBg: e.target.value }, false);
  });
  bindHexColorInput(inputTitlePillBgHex, (hex) => updateSelectedWindow({ titlePillBg: hex }, false), true);
  resetTitlePillBgBtn.addEventListener('click', () => {
    updateSelectedWindow({ titlePillBg: '', titlePillOpacity: null }, false);
  });
  inputTitlePillOpacity.addEventListener('input', (e) => {
    updateSelectedWindow({ titlePillOpacity: Number(e.target.value) }, false);
  });
  inputTitlePillBorder.addEventListener('input', (e) => {
    updateSelectedWindow({ titlePillBorder: e.target.value }, false);
  });
  bindHexColorInput(inputTitlePillBorderHex, (hex) => updateSelectedWindow({ titlePillBorder: hex }, false), true);
  resetTitlePillBorderBtn.addEventListener('click', () => {
    updateSelectedWindow({ titlePillBorder: '' }, false);
  });
  inputTitlePillBw.addEventListener('input', (e) => {
    updateSelectedWindow({ titlePillBorderWidth: Number(e.target.value) }, false);
  });
  inputTitlePillRadius.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    updateSelectedWindow({ titlePillRadius: val >= 32 ? null : val }, false);
  });
  resetTitleOffsetBtn.addEventListener('click', () => {
    updateSelectedWindow({ titleOffsetX: 0, titleOffsetY: 0 }, false);
  });
  // ==================== 本机字体读取（Local Font Access API + Canvas 自动检测回退） ====================
  const COMMON_SYSTEM_FONTS = [
    // 常见中文系统与设计字体
    'Microsoft YaHei', 'Microsoft YaHei UI', 'SimHei', 'SimSun', 'NSimSun', 'KaiTi', 'FangSong',
    'YouYuan', 'LiSu', 'DengXian', 'STXihei', 'STKaiti', 'STSong', 'STFangsong', 'STZhongsong',
    'PingFang SC', 'Hiragino Sans GB', 'Source Han Sans CN', 'Source Han Serif CN',
    'Noto Sans SC', 'Noto Serif SC', 'MiSans', 'HarmonyOS Sans SC', 'Alibaba PuHuiTi',
    'Alibaba PuHuiTi 2.0', 'Alibaba PuHuiTi 3.0', 'OPPOSans', 'Vivo Sans',
    'Smiley Sans', '得意黑', 'LXGW WenKai', '霞鹜文楷', 'ZCOOL XiaoWei', 'ZCOOL QingKe HuangYou',
    '站酷快乐体', '站酷高端黑', '站酷文艺体', '方正兰亭黑简体', '方正书宋简体', '汉仪旗黑',
    // 常见英文标题、无衬线、衬线与等宽字体
    'Bahnschrift', 'Impact', 'Segoe UI', 'Segoe UI Variable', 'Arial', 'Arial Black',
    'Calibri', 'Cambria', 'Candara', 'Century Gothic', 'Comic Sans MS', 'Consolas',
    'Cascadia Code', 'Cascadia Mono', 'JetBrains Mono', 'Fira Code', 'Courier New',
    'Franklin Gothic Medium', 'Futura', 'Georgia', 'Gill Sans', 'Helvetica', 'Helvetica Neue',
    'Inter', 'Lato', 'Montserrat', 'Open Sans', 'Oswald', 'Bebas Neue', 'Poppins', 'Roboto',
    'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'DIN Alternate', 'SF Pro Display',
  ];

  function detectInstalledCommonFonts() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];
    const testStr = 'mmmmmmmmmmlli1234567890中文标题测试';
    const baseFamilies = ['monospace', 'sans-serif', 'serif'];
    const baseWidths = baseFamilies.map((base) => {
      ctx.font = `72px ${base}`;
      return ctx.measureText(testStr).width;
    });

    const installed = [];
    for (const fontName of COMMON_SYSTEM_FONTS) {
      let detected = false;
      for (let i = 0; i < baseFamilies.length; i += 1) {
        ctx.font = `72px "${fontName.replace(/"/g, '')}", ${baseFamilies[i]}`;
        if (ctx.measureText(testStr).width !== baseWidths[i]) {
          detected = true;
          break;
        }
      }
      if (detected) installed.push(fontName);
    }
    return installed;
  }

  function populateLocalFontOptions(families, labelText) {
    const unique = Array.from(new Set(families.filter(Boolean)));
    localFontsOptgroup.label = `${labelText} (${unique.length})`;
    localFontsOptgroup.innerHTML = unique
      .map((name) => `<option value="local:${escapeHtml(name)}">${escapeHtml(name)}</option>`)
      .join('');
    localFontsDatalist.innerHTML = unique
      .map((name) => `<option value="${escapeHtml(name)}"></option>`)
      .join('');
    syncSelectedWindowInputs();
  }

  async function loadSystemFonts(userInitiated = false) {
    // 1. 优先尝试 Chrome/Edge 原生 Local Font Access API（需安全上下文如 localhost / https）
    if (userInitiated && typeof window.queryLocalFonts === 'function' && window.isSecureContext) {
      try {
        const list = await window.queryLocalFonts();
        const families = Array.from(new Set(list.map((f) => f.family).filter(Boolean))).sort((a, b) =>
          a.localeCompare(b, 'zh-CN')
        );
        if (families.length > 0) {
          populateLocalFontOptions(families, '本机全部已安装字体');
          showToast(`已读取本机全部 ${families.length} 款字体`);
          return;
        }
      } catch {
        // 用户拒绝授权或浏览器限制，回退至 Canvas 检测
      }
    }

    // 2. 零权限 Canvas 自动检测（在 file:/// 本地打开也能直接工作）
    const detected = detectInstalledCommonFonts();
    populateLocalFontOptions(detected, '检测到本机常用字体');
    if (userInitiated) {
      if (!window.isSecureContext) {
        showToast(`已检测 ${detected.length} 款本机常用字体（file:// 协议下浏览器限制读取完整列表，也可直接输入字体名）`);
      } else {
        showToast(`已检测 ${detected.length} 款本机常用字体`);
      }
    }
  }

  loadLocalFontsBtn.addEventListener('click', () => void loadSystemFonts(true));

  inputTitleFontPreset.addEventListener('change', (e) => {
    const val = e.target.value || '';
    if (val.startsWith('local:')) {
      const fontName = val.slice(6);
      updateSelectedWindow({ titleFont: '', titleCustomFont: fontName }, false);
    } else {
      updateSelectedWindow({ titleFont: val, titleCustomFont: '' }, false);
    }
  });
  inputTitleFontCustom.addEventListener('input', (e) => {
    updateSelectedWindow({ titleCustomFont: e.target.value }, false);
  });
  inputTitleSize.addEventListener('input', (e) => {
    updateSelectedWindow({ titleFontSize: Number(e.target.value) }, false);
  });
  inputTitleSpacing.addEventListener('input', (e) => {
    updateSelectedWindow({ titleLetterSpacing: Number(e.target.value) }, false);
  });
  inputTitleOx.addEventListener('input', (e) => {
    updateSelectedWindow({ titleOffsetX: Number(e.target.value) }, false);
  });
  inputTitleOy.addEventListener('input', (e) => {
    updateSelectedWindow({ titleOffsetY: Number(e.target.value) }, false);
  });
  function bindHexColorInput(inputEl, onApply, allowEmpty = false) {
    inputEl.addEventListener('input', (e) => {
      const raw = e.target.value.trim();
      if (!raw && allowEmpty) {
        onApply('');
        return;
      }
      if (/^#?[0-9a-fA-F]{6}$/.test(raw)) {
        const hex = normalizeHexColor(raw);
        if (hex) onApply(hex);
      }
    });
    inputEl.addEventListener('change', (e) => {
      const raw = e.target.value.trim();
      if (!raw && allowEmpty) {
        onApply('');
        return;
      }
      const hex = normalizeHexColor(raw);
      if (hex) {
        e.target.value = hex.toUpperCase();
        onApply(hex);
      } else {
        syncAllUI();
      }
    });
  }

  titleColorSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    updateSelectedWindow({ titleColor: btn.dataset.color || '' }, false);
  });
  inputTitleColor.addEventListener('input', (e) => {
    updateSelectedWindow({ titleColor: e.target.value }, false);
  });
  bindHexColorInput(
    inputTitleColorHex,
    (hex) => updateSelectedWindow({ titleColor: hex }, false),
    true
  );
  inputTitleOpacity.addEventListener('input', (e) => {
    updateSelectedWindow({ titleOpacity: Number(e.target.value) }, false);
  });
  resetTitleColorBtn.addEventListener('click', () => {
    updateSelectedWindow({ titleColor: '' }, false);
  });

  function applyNumericInput(field, rawValue) {
    const win = getSelectedWindow();
    if (!win) return;
    const val = Number(rawValue);
    if (!Number.isFinite(val)) return;
    const m = resolveWindowMetrics(win);
    const patch = {
      autoFit: false,
      x: m.screenX,
      y: m.screenY,
      w: m.screenW,
      h: m.screenH,
    };
    patch[field] = Math.round(val);

    const ratio = getWindowAspectRatio(win);
    if (ratio && field === 'w') {
      patch.h = Math.round(patch.w / ratio);
    } else if (ratio && field === 'h') {
      patch.w = Math.round(patch.h * ratio);
    }
    updateSelectedWindow(patch, true);
  }

  inputWinX.addEventListener('change', (e) => applyNumericInput('x', e.target.value));
  inputWinY.addEventListener('change', (e) => applyNumericInput('y', e.target.value));
  inputWinW.addEventListener('change', (e) => applyNumericInput('w', e.target.value));
  inputWinH.addEventListener('change', (e) => applyNumericInput('h', e.target.value));

  winCenterXBtn.addEventListener('click', () => {
    const win = getSelectedWindow();
    if (!win) return;
    const m = resolveWindowMetrics(win);
    updateSelectedWindow({
      autoFit: false,
      x: Math.round((CANVAS_W - m.screenW) / 2),
      y: m.screenY,
      w: m.screenW,
      h: m.screenH,
    });
  });

  winCenterYBtn.addEventListener('click', () => {
    const win = getSelectedWindow();
    if (!win) return;
    const m = resolveWindowMetrics(win);
    const topSafe = state.showTopBar ? TOP_BAR_TOP + getActiveTopBarHeight() + GAP_TOP_TO_MOCKUP : 0;
    const bottomSafe = CANVAS_H - state.subtitleHeight;
    const frameY = Math.round(topSafe + (bottomSafe - topSafe - m.frameH) / 2);
    updateSelectedWindow({
      autoFit: false,
      x: m.screenX,
      y: clamp(frameY + m.chromeH, m.chromeH, CANVAS_H - m.screenH),
      w: m.screenW,
      h: m.screenH,
    });
  });

  winAutofitBtn.addEventListener('click', () => {
    updateSelectedWindow({ autoFit: true, aspectRatio: '16:9' });
    showToast('已启用单屏自动适配（16:9 居中）');
  });

  inputWinRadius.addEventListener('input', (e) => {
    updateSelectedWindow({ radius: Number(e.target.value) }, false);
  });

  // 窗口边框与阴影事件
  winShadowSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const mode = btn.dataset.shadowMode;
    if (mode === 'none') {
      updateSelectedWindow({ shadowEnabled: false }, false);
    } else {
      updateSelectedWindow({ shadowEnabled: true, shadowStyle: mode === 'hard' ? 'hard' : 'soft' }, false);
    }
  });

  inputWinShadowColor.addEventListener('input', (e) => {
    updateSelectedWindow({ shadowColor: e.target.value }, false);
  });
  bindHexColorInput(inputWinShadowColorHex, (hex) => updateSelectedWindow({ shadowColor: hex }, false), true);
  resetWinShadowColorBtn.addEventListener('click', () => {
    updateSelectedWindow({ shadowColor: '' }, false);
  });

  inputWinDecor.addEventListener('change', (e) => {
    const d = VALID_WINDOW_DECORS.has(e.target.value) ? e.target.value : 'none';
    updateSelectedWindow({ windowDecor: d }, false);
  });

  inputWinDecorColor.addEventListener('input', (e) => {
    updateSelectedWindow({ windowDecorColor: e.target.value }, false);
  });
  bindHexColorInput(inputWinDecorColorHex, (hex) => updateSelectedWindow({ windowDecorColor: hex }, false), true);
  resetWinDecorColorBtn.addEventListener('click', () => {
    updateSelectedWindow({ windowDecorColor: '' }, false);
  });

  inputWinBorderWidth.addEventListener('input', (e) => {
    updateSelectedWindow({ borderWidth: Number(e.target.value) }, false);
  });

  inputWinBorderStyle.addEventListener('change', (e) => {
    updateSelectedWindow({ borderStyle: e.target.value }, false);
  });

  winBorderSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    const color = btn.dataset.color || '';
    const win = getSelectedWindow();
    const patch = { borderColor: color };
    // 选择自定义彩色边框时，若当前边框粗细为 0，自动设为 2px 方便立即看到效果
    if (color && win && Number(win.borderWidth) === 0) {
      patch.borderWidth = 2;
    }
    updateSelectedWindow(patch, false);
  });

  inputWinBorderColor.addEventListener('input', (e) => {
    const color = e.target.value;
    const win = getSelectedWindow();
    const patch = { borderColor: color };
    if (win && Number(win.borderWidth) === 0) {
      patch.borderWidth = 2;
    }
    updateSelectedWindow(patch, false);
  });

  bindHexColorInput(
    inputWinBorderColorHex,
    (hex) => {
      const win = getSelectedWindow();
      const patch = { borderColor: hex };
      if (hex && win && Number(win.borderWidth) === 0) {
        patch.borderWidth = 2;
      }
      updateSelectedWindow(patch, false);
    },
    true
  );

  // 渐变边框与跑马灯事件
  winBorderModeSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const mode = btn.dataset.borderMode === 'gradient' ? 'gradient' : 'solid';
    const win = getSelectedWindow();
    const patch = { borderColorMode: mode };
    if (mode === 'gradient' && win && Number(win.borderWidth) < 2) {
      patch.borderWidth = 3;
    }
    updateSelectedWindow(patch, false);
  });

  winBorderGradPresets.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    const win = getSelectedWindow();
    const patch = { borderColorMode: 'gradient' };
    if (btn.dataset.rainbow === '1') {
      patch.borderMarqueeRainbow = true;
      patch.borderMarquee = true;
    } else {
      patch.borderMarqueeRainbow = false;
      patch.borderGradStart = btn.dataset.g1 || '#a855f7';
      patch.borderGradEnd = btn.dataset.g2 || '#38bdf8';
    }
    if (win && Number(win.borderWidth) < 2) patch.borderWidth = 3;
    updateSelectedWindow(patch, false);
  });

  inputWinBorderG1.addEventListener('input', (e) => {
    updateSelectedWindow({ borderColorMode: 'gradient', borderMarqueeRainbow: false, borderGradStart: e.target.value }, false);
  });
  bindHexColorInput(
    inputWinBorderG1Hex,
    (hex) => updateSelectedWindow({ borderColorMode: 'gradient', borderMarqueeRainbow: false, borderGradStart: hex }, false),
    false
  );
  inputWinBorderG2.addEventListener('input', (e) => {
    updateSelectedWindow({ borderColorMode: 'gradient', borderMarqueeRainbow: false, borderGradEnd: e.target.value }, false);
  });
  bindHexColorInput(
    inputWinBorderG2Hex,
    (hex) => updateSelectedWindow({ borderColorMode: 'gradient', borderMarqueeRainbow: false, borderGradEnd: hex }, false),
    false
  );
  inputWinBorderGradAngle.addEventListener('input', (e) => {
    updateSelectedWindow({ borderGradAngle: Number(e.target.value) }, false);
  });
  toggleWinBorderMarquee.addEventListener('change', (e) => {
    const win = getSelectedWindow();
    const patch = { borderColorMode: 'gradient', borderMarquee: e.target.checked };
    if (e.target.checked && win && Number(win.borderWidth) < 2) patch.borderWidth = 3;
    updateSelectedWindow(patch, false);
  });
  toggleWinBorderRainbow.addEventListener('change', (e) => {
    const win = getSelectedWindow();
    const patch = { borderColorMode: 'gradient', borderMarqueeRainbow: e.target.checked };
    if (e.target.checked && win && Number(win.borderWidth) < 2) patch.borderWidth = 3;
    updateSelectedWindow(patch, false);
  });
  inputWinBorderMarqueeSpeed.addEventListener('input', (e) => {
    updateSelectedWindow({ borderMarqueeSpeed: Number(e.target.value) }, false);
  });

  inputWinBorderOpacity.addEventListener('input', (e) => {
    updateSelectedWindow({ borderOpacity: Number(e.target.value) }, false);
  });

  inputWinBorderGlow.addEventListener('input', (e) => {
    updateSelectedWindow({ borderGlow: Number(e.target.value) }, false);
  });

  // 预览素材
  inputMediaFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) applyPreviewMediaFile(file, selectedWindowId);
    e.target.value = '';
  });
  clearMediaBtn.addEventListener('click', () => clearWindowPreviewMedia(selectedWindowId, false));
  clearAllMediaBtn.addEventListener('click', () => clearAllPreviewMedia(false));

  togglePlayBtn.addEventListener('click', () => {
    const layer = previewMediaContainer.querySelector(`.preview-media-layer[data-win-id="${selectedWindowId}"]`);
    const vid = layer && layer.querySelector('.preview-video');
    if (!vid) return;
    if (vid.paused) void vid.play();
    else vid.pause();
  });

  toggleMuteBtn.addEventListener('click', () => {
    const media = previewMediaMap.get(selectedWindowId);
    const layer = previewMediaContainer.querySelector(`.preview-media-layer[data-win-id="${selectedWindowId}"]`);
    const vid = layer && layer.querySelector('.preview-video');
    if (!media || !vid) return;
    media.muted = !media.muted;
    vid.muted = media.muted;
    toggleMuteBtn.textContent = media.muted ? '取消静音' : '静音';
  });

  // 模板操作事件
  saveNewTplBtn.addEventListener('click', () => void saveAsNewTemplate());
  inputTplName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void saveAsNewTemplate();
    }
  });
  updateCurTplBtn.addEventListener('click', () => void overwriteCurrentTemplate());
  exportTplsBtn.addEventListener('click', exportCustomTemplatesJson);
  importTplsFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) void importTemplatesFromFile(file);
    e.target.value = '';
  });

  builtinTemplateList.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-tpl-action="copy-url"]');
    if (actionBtn) {
      e.stopPropagation();
      const tpl = BUILTIN_TEMPLATES.find((t) => t.id === actionBtn.dataset.tplId);
      if (tpl) void copyObsSceneUrl(tpl.snapshot, tpl.name, false);
      return;
    }
    const card = e.target.closest('.template-card');
    if (!card) return;
    const tpl = BUILTIN_TEMPLATES.find((t) => t.id === card.dataset.tplId);
    if (tpl) void applyTemplate(tpl);
  });

  customTemplateList.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-tpl-action]');
    if (actionBtn) {
      e.stopPropagation();
      const id = actionBtn.dataset.tplId;
      const action = actionBtn.dataset.tplAction;
      const idx = customTemplates.findIndex((t) => t.id === id);
      if (idx < 0) return;

      if (action === 'copy-url') {
        const tpl = customTemplates[idx];
        void (async () => {
          const hasLocalBg = !normalizeBgUrl(tpl.snapshot.bgUrl) && Boolean(await loadBlobByKey(`tpl-bg-${tpl.id}`));
          await copyObsSceneUrl(tpl.snapshot, tpl.name, hasLocalBg);
        })();
        return;
      }

      if (action === 'delete') {
        const removed = customTemplates[idx];
        customTemplates.splice(idx, 1);
        saveCustomTemplates();
        void deleteBlobByKey(`tpl-bg-${id}`);
        if (state.activeTemplateId === id) {
          state.activeTemplateId = '';
          saveState();
        }
        renderTemplateLists();
        showToast(`已删除模板：${removed.name}`);
      } else if (action === 'rename') {
        const current = customTemplates[idx];
        const nextName = window.prompt('输入新的模板名称：', current.name);
        if (nextName && nextName.trim()) {
          current.name = nextName.trim();
          saveCustomTemplates();
          renderTemplateLists();
          showToast(`已重命名为：${current.name}`);
        }
      }
      return;
    }

    const card = e.target.closest('.template-card');
    if (!card) return;
    const tpl = customTemplates.find((t) => t.id === card.dataset.tplId);
    if (tpl) void applyTemplate(tpl);
  });

  // 外观与标题栏事件
  orientationSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const next = normalizeOrientation(btn.dataset.orientation);
    const prev = normalizeOrientation(state.orientation);
    if (next === prev) return;

    pushUndoSnapshot();
    const prevSize = ORIENTATION_SIZES[prev];
    const nextSize = ORIENTATION_SIZES[next];
    // 横屏 1080P <-> 横屏 2K 之间切换时，自动按 4/3 或 3/4 等比换算所有窗口坐标与尺寸
    if (prev !== 'portrait' && next !== 'portrait') {
      const scale = nextSize.w / prevSize.w;
      state.windows.forEach((w) => {
        if (w.autoFit) return;
        const m = resolveWindowMetrics(w);
        w.x = Math.round(m.screenX * scale);
        w.y = Math.round(m.screenY * scale);
        w.w = Math.round(m.screenW * scale);
        w.h = Math.round(m.screenH * scale);
      });
    }

    state.orientation = next;
    // 切换画布分辨率/横竖屏时暂停自动推送，等待用户确认对应浏览器源后点「应用」
    obsBindingConfirmed = false;
    clearTimeout(obsAutoSyncTimer);
    syncCanvasDimensions();
    saveState();
    syncAllUI();
    render();
    updateObsBindingHint();
    showToast(`已切换为${nextSize.label}${obsConnected ? '（请在 OBS 页确认浏览器源后点「应用」）' : ''}`);
  });

  bgCustomImage.addEventListener('error', () => {
    if (state.bgUrl && state.bgUrl.trim()) {
      showToast('背景图片加载失败，请检查路径或文件名是否正确');
    }
  });

  toggleTopBar.addEventListener('change', (e) => updateState({ showTopBar: e.target.checked }));
  topbarAlignSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    updateState({ topBarAlign: btn.dataset.align === 'full' ? 'full' : 'auto' });
  });
  topbarStyleSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const s = btn.dataset.topbarStyle;
    updateState({ topBarStyle: s === 'solid' || s === 'minimal' ? s : 'glass' });
  });
  topbarSizeSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const sz = btn.dataset.topbarSize;
    updateState({ topBarSize: sz === 'sm' || sz === 'lg' ? sz : 'md' });
  });

  // 品牌强调色
  accentColorSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    updateState({ accentColor: btn.dataset.color || '' });
  });
  inputAccentColor.addEventListener('input', (e) => {
    updateState({ accentColor: e.target.value });
  });
  bindHexColorInput(inputAccentColorHex, (hex) => updateState({ accentColor: hex }), true);

  // 背景模式（预设 / 自定义渐变 / 纯色）与纹理/暗角
  bgModeSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const m = btn.dataset.bgMode;
    updateState({ bgMode: m === 'gradient' || m === 'solid' ? m : 'preset' });
  });
  inputBgGradStart.addEventListener('input', (e) => updateState({ bgMode: 'gradient', bgGradStart: e.target.value }));
  bindHexColorInput(inputBgGradStartHex, (hex) => updateState({ bgMode: 'gradient', bgGradStart: hex }), false);
  inputBgGradEnd.addEventListener('input', (e) => updateState({ bgMode: 'gradient', bgGradEnd: e.target.value }));
  bindHexColorInput(inputBgGradEndHex, (hex) => updateState({ bgMode: 'gradient', bgGradEnd: hex }), false);
  inputBgGradAngle.addEventListener('input', (e) => updateState({ bgMode: 'gradient', bgGradAngle: Number(e.target.value) }));
  inputBgSolidColor.addEventListener('input', (e) => updateState({ bgMode: 'solid', bgSolidColor: e.target.value }));
  bindHexColorInput(inputBgSolidColorHex, (hex) => updateState({ bgMode: 'solid', bgSolidColor: hex }), false);

  bgPatternSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const p = btn.dataset.pattern;
    updateState({ bgPattern: p === 'grid' || p === 'dots' || p === 'diagonal' ? p : 'none' });
  });
  inputBgPatternOpacity.addEventListener('input', (e) => updateState({ bgPatternOpacity: Number(e.target.value) }));
  inputBgPatternColor.addEventListener('input', (e) => updateState({ bgPatternColor: e.target.value }));
  bindHexColorInput(inputBgPatternColorHex, (hex) => updateState({ bgPatternColor: hex }), true);
  resetBgPatternColorBtn.addEventListener('click', () => updateState({ bgPatternColor: '' }));
  inputBgVignette.addEventListener('input', (e) => updateState({ bgVignette: Number(e.target.value) }));

  // 全部窗口一键风格预设
  globalWindowStylePresets.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-win-preset]');
    if (!btn || !state.windows.length) return;
    const kind = btn.dataset.winPreset;
    const isLight = state.theme === 'light';
    const accent = normalizeHexColor(state.accentColor) || '#a78bfa';
    const presetMeta = state.bgMode === 'preset' ? PRESET_META[state.preset] || null : null;
    pushUndoSnapshot();
    const styleMap = {
      'classic-macos': {
        chromeStyle: 'macos',
        radius: 14,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColorMode: 'solid',
        borderColor: '',
        borderMarquee: false,
        borderMarqueeRainbow: false,
        borderOpacity: 100,
        borderGlow: 0,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
      },
      'clean-frameless': {
        chromeStyle: 'frameless',
        radius: 16,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColorMode: 'solid',
        borderColor: '',
        borderMarquee: false,
        borderMarqueeRainbow: false,
        borderOpacity: 75,
        borderGlow: 0,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
      },
      'neon-glow': {
        chromeStyle: 'frameless',
        radius: 16,
        borderWidth: 2,
        borderStyle: 'solid',
        borderColorMode: 'solid',
        borderColor: accent,
        borderMarquee: false,
        borderMarqueeRainbow: false,
        borderOpacity: 90,
        borderGlow: 18,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
      },
      'marquee-flow': {
        chromeStyle: 'frameless',
        radius: 16,
        borderWidth: 3,
        borderStyle: 'solid',
        borderColorMode: 'gradient',
        borderGradStart: accent,
        borderGradEnd: '#38bdf8',
        borderGradAngle: 135,
        borderMarquee: true,
        borderMarqueeRainbow: false,
        borderMarqueeSpeed: 4,
        borderOpacity: 95,
        borderGlow: 14,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
      },
      'floating-tag': {
        chromeStyle: 'floating',
        radius: 12,
        borderWidth: 2,
        borderStyle: 'solid',
        borderColorMode: 'solid',
        borderColor: accent,
        borderMarquee: false,
        borderMarqueeRainbow: false,
        borderOpacity: 85,
        borderGlow: 0,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
        titlePos: 'top-left',
        titleBackdrop: 'none',
        titleBold: true,
        titleColor: '',
        titleOpacity: 100,
      },
      'rgb-marquee': {
        chromeStyle: 'frameless',
        radius: 16,
        borderWidth: 3,
        borderStyle: 'solid',
        borderColorMode: 'gradient',
        borderMarquee: true,
        borderMarqueeRainbow: true,
        borderMarqueeSpeed: 3.5,
        borderOpacity: 100,
        borderGlow: 14,
        shadowEnabled: true,
        shadowStyle: 'soft',
        windowDecor: 'none',
      },
      'sticker-journal': {
        chromeStyle: 'floating',
        radius: 18,
        borderWidth: 4,
        borderStyle: 'solid',
        borderColorMode: 'solid',
        borderColor: (presetMeta && presetMeta.sticker && presetMeta.sticker.ink) || (isLight ? '#334155' : '#64748b'),
        borderMarquee: false,
        borderMarqueeRainbow: false,
        borderOpacity: 100,
        borderGlow: 0,
        shadowEnabled: true,
        shadowStyle: 'hard',
        windowDecor: 'tape',
        titlePos: 'top-left',
        titleBackdrop: 'pill',
        titleFont: '"YouYuan", "PingFang SC", "Microsoft YaHei UI", sans-serif',
        titleFontSize: 26,
        titleLetterSpacing: 2,
        titleBold: true,
        titleColor:
          normalizeHexColor(state.accentColor) ||
          (presetMeta && presetMeta.sticker && presetMeta.sticker.accent) ||
          (isLight ? '#7c5cff' : '#f8fafc'),
        titleOpacity: 100,
      },
    };
    const patch = styleMap[kind];
    if (!patch) return;
    const clearOverrides = {
      titleStrokeColor: '',
      titleStrokeWidth: null,
      titlePillBg: '',
      titlePillOpacity: null,
      titlePillBorder: '',
      titlePillBorderWidth: null,
      titlePillRadius: null,
      shadowColor: '',
      windowDecorColor: '',
    };
    state.surfaceStyle = kind === 'sticker-journal' ? 'sticker' : 'glass';
    state.windows.forEach((w) => {
      Object.assign(w, clearOverrides, patch);
      if (patch.chromeStyle === 'floating' && !String(w.windowTitle || '').trim()) {
        w.windowTitle = w.name || 'MAIN';
      }
    });
    saveState();
    syncAllUI();
    render();
    showToast('已将所选风格一键应用到全部窗口（按 Ctrl+Z 可撤销）');
  });

  inputTopic.addEventListener('input', (e) => updateState({ topic: e.target.value }, true));
  inputBrand.addEventListener('input', (e) => updateState({ brand: e.target.value }, true));
  inputVersion.addEventListener('input', (e) => updateState({ version: e.target.value }, true));
  inputSubBadge.addEventListener('input', (e) => updateState({ subBadge: e.target.value }, true));

  function handlePresetClick(e) {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const nextTheme = btn.dataset.theme === 'light' ? 'light' : 'dark';
    const patch = { bgMode: 'preset', preset, theme: nextTheme };
    if (!state.bgUrl.trim() && !customBgObjectUrl && nextTheme !== state.theme) {
      patch.bgDim = nextTheme === 'light' ? 0 : 22;
    }
    updateState(patch);
  }

  presetGrid.addEventListener('click', handlePresetClick);
  presetGridLight.addEventListener('click', handlePresetClick);

  themeModeSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    updateState({ theme: btn.dataset.theme === 'light' ? 'light' : 'dark' });
  });

  surfaceStyleSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    updateState({ surfaceStyle: btn.dataset.surfaceStyle === 'sticker' ? 'sticker' : 'glass' });
  });

  inputBgFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) applyBackgroundFile(file);
    e.target.value = '';
  });

  function applyBgUrlInput() {
    const normalized = normalizeBgUrl(inputBgUrl.value);
    inputBgUrl.value = normalized;
    updateState({ bgUrl: normalized });
    showToast(normalized ? '已应用图片路径（可直接随链接同步到 OBS）' : '已清除路径');
  }

  applyBgUrlBtn.addEventListener('click', applyBgUrlInput);
  inputBgUrl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyBgUrlInput();
    }
  });

  clearBgBtn.addEventListener('click', () => {
    if (customBgObjectUrl) {
      URL.revokeObjectURL(customBgObjectUrl);
      customBgObjectUrl = '';
    }
    inputBgUrl.value = '';
    void deleteBlobByKey(IDB_BG_KEY);
    updateState({ bgUrl: '' });
    showToast('已清除自定义背景图');
  });

  inputBgBlur.addEventListener('input', (e) => updateState({ bgBlur: Number(e.target.value) }, true));
  inputBgDim.addEventListener('input', (e) => updateState({ bgDim: Number(e.target.value) }, true));
  inputSubtitleHeight.addEventListener('input', (e) => {
    updateState({ subtitleHeight: Number(e.target.value) }, true);
    renderWindowList();
    syncSelectedWindowInputs();
  });
  toggleSubtitleScrim.addEventListener('change', (e) => updateState({ showSubtitleScrim: e.target.checked }, true));
  toggleSubtitleGuide.addEventListener('change', (e) => updateState({ showSubtitleGuide: e.target.checked }, true));
  toggleEmptyHint.addEventListener('change', (e) => updateState({ showEmptyHint: e.target.checked }, true));

  // ==================== OBS WebSocket v5 客户端（纯前端零依赖） ====================
  function loadObsWsConfig() {
    try {
      const rawBindings = localStorage.getItem(TEMPLATE_OBS_BINDINGS_KEY);
      if (rawBindings) {
        const parsed = JSON.parse(rawBindings);
        if (parsed && typeof parsed === 'object') templateObsBindings = parsed;
      }
    } catch {
      templateObsBindings = {};
    }
    try {
      const raw = localStorage.getItem(OBS_WS_CONFIG_KEY);
      if (!raw) return;
      const cfg = JSON.parse(raw);
      if (cfg.url) inputObsWsUrl.value = cfg.url;
      if (cfg.boundsType) {
        obsBoundsType = cfg.boundsType;
        inputObsBoundsType.value = cfg.boundsType;
      }
      if (cfg.browserSourceName) {
        obsBrowserSourceName = cfg.browserSourceName;
      }
      if (cfg.liveSync !== undefined) {
        obsLiveSync = Boolean(cfg.liveSync);
        toggleObsLiveSync.checked = obsLiveSync;
      }
    } catch {
      // ignore
    }
  }

  function saveObsWsConfig() {
    try {
      localStorage.setItem(
        OBS_WS_CONFIG_KEY,
        JSON.stringify({
          url: inputObsWsUrl.value.trim() || 'ws://127.0.0.1:4455',
          boundsType: obsBoundsType,
          browserSourceName: obsBrowserSourceName,
          liveSync: obsLiveSync,
        })
      );
    } catch {
      // ignore
    }
  }

  // SHA-256 -> Base64（优先使用 Web Crypto，低权限环境自动回退纯 JS 实现）
  function sha256FallbackBytes(str) {
    const bytes = new TextEncoder().encode(str);
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
    let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(padLen - 4, bitLen >>> 0, false);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    const W = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i += 1) W[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H0 = (H0 + a) >>> 0; H1 = (H1 + b) >>> 0; H2 = (H2 + c) >>> 0; H3 = (H3 + d) >>> 0;
      H4 = (H4 + e) >>> 0; H5 = (H5 + f) >>> 0; H6 = (H6 + g) >>> 0; H7 = (H7 + h) >>> 0;
    }
    const out = new Uint8Array(32);
    const ov = new DataView(out.buffer);
    [H0, H1, H2, H3, H4, H5, H6, H7].forEach((val, idx) => ov.setUint32(idx * 4, val, false));
    return out;
  }

  async function sha256Base64(text) {
    let bytes;
    if (window.crypto && window.crypto.subtle) {
      const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      bytes = new Uint8Array(digest);
    } else {
      bytes = sha256FallbackBytes(text);
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function updateObsBindingHint() {
    if (!obsConnected) return;
    if (obsSceneItemsUnsupported) {
      obsBindingHint.textContent =
        '提示：该垂直插件场景未向 OBS WebSocket 开放内部采集源列表（浏览器源仍可正常自动刷新；采集源请复制下方坐标按 Ctrl+E 对齐）';
      obsBindingHint.style.color = '#fca5a5';
      return;
    }
    if (obsBindingConfirmed && obsBrowserSourceName) {
      obsBindingHint.textContent = `已确认同步：${obsCurrentScene || '全局'} →「${obsBrowserSourceName}」`;
      obsBindingHint.style.color = '#86efac';
    } else if (obsBindingConfirmed) {
      obsBindingHint.textContent = `已确认场景「${obsCurrentScene}」（未绑定自动刷新浏览器源）`;
      obsBindingHint.style.color = '#c4b5fd';
    } else {
      obsBindingHint.textContent = '待确认：请核对上方场景与浏览器源后点击「应用」，避免误覆盖其他画布';
      obsBindingHint.style.color = '#fde68a';
    }
  }

  function updateObsWsUI() {
    obsWsStatus.classList.toggle('is-connected', obsConnected);
    obsWsStatus.classList.toggle('is-connecting', obsConnecting);
    obsWsStatus.textContent = obsConnected ? '已连接' : obsConnecting ? '连接中...' : '未连接';
    obsWsConnectBtn.textContent = obsConnected ? '断开 OBS' : obsConnecting ? '连接中...' : '连接 OBS';
    obsWsConnectBtn.disabled = obsConnecting;
    obsWsRefreshBtn.hidden = !obsConnected;
    obsAlignAllBtn.hidden = !obsConnected;
    obsWsConnectedPanel.hidden = !obsConnected;
    updateObsBindingHint();
    render();
  }

  function obsRequest(requestType, requestData = {}) {
    return new Promise((resolve, reject) => {
      if (!obsSocket || !obsConnected || obsSocket.readyState !== WebSocket.OPEN) {
        reject(new Error('OBS 未连接'));
        return;
      }
      const requestId = `req-${++obsReqSeq}`;
      const timer = setTimeout(() => {
        obsPendingReqs.delete(requestId);
        reject(new Error(`OBS 请求超时: ${requestType}`));
      }, 6000);
      obsPendingReqs.set(requestId, { resolve, reject, timer });
      obsSocket.send(
        JSON.stringify({
          op: 6,
          d: { requestType, requestId, requestData },
        })
      );
    });
  }

  function disconnectObsWs(silent = false) {
    clearTimeout(obsAutoSyncTimer);
    for (const [, p] of obsPendingReqs) {
      clearTimeout(p.timer);
      p.reject(new Error('连接已断开'));
    }
    obsPendingReqs.clear();
    if (obsSocket) {
      const sock = obsSocket;
      obsSocket = null;
      try {
        sock.close();
      } catch {
        // ignore
      }
    }
    obsConnected = false;
    obsConnecting = false;
    obsBindingConfirmed = false;
    obsScenes = [];
    obsSceneMetaMap.clear();
    obsSceneItems = [];
    obsSceneItemsUnsupported = false;
    updateObsWsUI();
    if (!silent) showToast('已断开 OBS WebSocket 连接');
  }

  async function refreshObsScenesAndItems(keepSelectedScene = false) {
    obsSceneMetaMap.clear();
    const allScenes = [];

    function registerScene(meta) {
      if (!meta || !meta.sceneName) return;
      if (!obsSceneMetaMap.has(meta.sceneName)) {
        obsSceneMetaMap.set(meta.sceneName, meta);
        allScenes.push(meta.sceneName);
      }
    }

    // 1. 主画布场景
    const sceneData = await obsRequest('GetSceneList');
    (sceneData.scenes || []).forEach((s) => {
      registerScene({
        sceneName: s.sceneName,
        sceneUuid: s.sceneUuid || '',
        canvasUuid: '',
        canvasName: '',
      });
    });

    // 2. OBS WebSocket v5.7+ 原生多画布支持（GetCanvasList -> 含竖屏画布等所有画布）
    try {
      const canvasData = await obsRequest('GetCanvasList');
      const canvases = (canvasData && canvasData.canvases) || [];
      for (const c of canvases) {
        const cUuid = c.canvasUuid || c.uuid || '';
        const cName = c.canvasName || c.name || '';
        if (!cUuid) continue;
        try {
          const cScenesData = await obsRequest('GetSceneList', { canvasUuid: cUuid });
          (cScenesData.scenes || []).forEach((s) => {
            registerScene({
              sceneName: s.sceneName,
              sceneUuid: s.sceneUuid || '',
              canvasUuid: cUuid,
              canvasName: cName,
            });
          });
        } catch {
          // ignore
        }
      }
    } catch {
      // OBS WebSocket 版本低于 5.7，无 GetCanvasList，跳过
    }

    // 3. 尝试兼容 Aitum Vertical / Aitum Stream Suite 插件的竖屏场景列表
    for (const vendorName of ['aitum-vertical-canvas', 'aitum-stream-suite']) {
      try {
        const verticalData = await obsRequest('CallVendorRequest', {
          vendorName,
          requestType: 'get_scenes',
          requestData: {},
        });
        const vList =
          (verticalData && verticalData.responseData && (verticalData.responseData.scenes || verticalData.responseData)) ||
          [];
        if (Array.isArray(vList)) {
          vList.forEach((s) => {
            const name = typeof s === 'string' ? s : s && (s.sceneName || s.name);
            const uuid = typeof s === 'object' && s ? s.sceneUuid || s.uuid || '' : '';
            if (name) {
              registerScene({
                sceneName: name,
                sceneUuid: uuid,
                canvasUuid: '',
                canvasName: '竖屏插件',
              });
            }
          });
        }
      } catch {
        // 未安装该插件或版本不支持，静默跳过
      }
    }

    obsScenes = allScenes;
    const activeTpl = getAllTemplates().find((t) => t.id === state.activeTemplateId);
    const tplBinding = activeTpl ? getTemplateObsBinding(activeTpl) : { obsSceneName: state.obsSceneName || '', obsBrowserSourceName: state.obsBrowserSourceName || '' };
    const preferredScene = state.obsSceneName || tplBinding.obsSceneName;

    if (!keepSelectedScene || !obsScenes.includes(obsCurrentScene)) {
      if (preferredScene && obsScenes.includes(preferredScene)) {
        obsCurrentScene = preferredScene;
      } else {
        obsCurrentScene = sceneData.currentProgramSceneName || obsScenes[0] || '';
      }
    }
    inputObsScene.innerHTML = obsScenes
      .map((name) => {
        const meta = obsSceneMetaMap.get(name);
        const label = meta && meta.canvasName ? `[${meta.canvasName}] ${name}` : name;
        return `<option value="${escapeHtml(name)}"${name === obsCurrentScene ? ' selected' : ''}>${escapeHtml(label)}</option>`;
      })
      .join('');

    await refreshObsSceneItems(false);

    // 若当前模板已记录过有效 OBS 绑定，连接后自动恢复确认状态，免重复点「应用」
    const savedBrowser = state.obsBrowserSourceName || tplBinding.obsBrowserSourceName;
    if (savedBrowser && obsBrowserNames.includes(savedBrowser)) {
      obsBrowserSourceName = savedBrowser;
      inputObsBrowserSource.value = savedBrowser;
      obsBindingConfirmed = true;
      updateObsBindingHint();
    }
  }

  async function refreshObsSceneItems(strictTemplateBinding = false) {
    // 1. 拉取当前场景（及内部分组）下的所有可对齐来源
    const flattened = [];
    obsSceneItemsUnsupported = false;
    if (obsCurrentScene) {
      const meta = obsSceneMetaMap.get(obsCurrentScene) || { sceneName: obsCurrentScene };
      const reqPayload = { sceneName: obsCurrentScene };
      if (meta.sceneUuid) reqPayload.sceneUuid = meta.sceneUuid;
      if (meta.canvasUuid) reqPayload.canvasUuid = meta.canvasUuid;

      try {
        const itemData = await obsRequest('GetSceneItemList', reqPayload);
        const topItems = (itemData.sceneItems || []).slice().reverse();
        for (const it of topItems) {
          flattened.push({
            ...it,
            parentSceneName: obsCurrentScene,
            parentSceneUuid: meta.sceneUuid || '',
            parentCanvasUuid: meta.canvasUuid || '',
            displayLabel: it.sourceName,
          });
          if (it.isGroup) {
            try {
              const grpPayload = { sceneName: it.sourceName };
              if (meta.canvasUuid) grpPayload.canvasUuid = meta.canvasUuid;
              const grpData = await obsRequest('GetGroupSceneItemList', grpPayload);
              const grpItems = (grpData.sceneItems || []).slice().reverse();
              for (const git of grpItems) {
                flattened.push({
                  ...git,
                  parentSceneName: it.sourceName,
                  parentSceneUuid: '',
                  parentCanvasUuid: meta.canvasUuid || '',
                  displayLabel: `[${it.sourceName}] ${git.sourceName}`,
                });
              }
            } catch {
              // ignore
            }
          }
        }
      } catch {
        obsSceneItemsUnsupported = true;
      }
    }
    obsSceneItems = flattened;

    // 2. 全局拉取整个 OBS 配置下的所有浏览器源（涵盖主画布、竖屏多画布插件与分组内的浏览器源）
    let browserNames = [];
    try {
      const inputData = await obsRequest('GetInputList', { inputKind: 'browser_source' });
      browserNames = (inputData.inputs || []).map((inp) => inp.inputName).filter(Boolean);
    } catch {
      browserNames = obsSceneItems
        .filter((it) => it.inputKind === 'browser_source')
        .map((it) => it.sourceName);
    }
    obsBrowserNames = browserNames;

    // 优先使用当前模板记录的浏览器源；严格模式下若该模板未绑定，则保持空项避免串到上一个模板的源
    const preferredBrowser = strictTemplateBinding
      ? state.obsBrowserSourceName || ''
      : state.obsBrowserSourceName || obsBrowserSourceName;
    if (preferredBrowser && browserNames.includes(preferredBrowser)) {
      obsBrowserSourceName = preferredBrowser;
    } else if (strictTemplateBinding) {
      obsBrowserSourceName = '';
    } else if (!obsBrowserSourceName || !browserNames.includes(obsBrowserSourceName)) {
      const inCurScene = browserNames.find((n) => obsSceneItems.some((it) => it.sourceName === n));
      obsBrowserSourceName = inCurScene || browserNames[0] || '';
    }
    inputObsBrowserSource.innerHTML = [
      '<option value="">-- 不自动刷新浏览器源 --</option>',
      ...browserNames.map((name) => {
        const sel = name === obsBrowserSourceName ? ' selected' : '';
        return `<option value="${escapeHtml(name)}"${sel}>${escapeHtml(name)}</option>`;
      }),
    ].join('');

    updateObsBindingHint();
    render();
  }

  async function pushBrowserSourceToObs(silent = true) {
    if (!obsConnected || !obsBrowserSourceName) return false;
    const url = buildObsSceneUrl(extractSnapshotFromState());
    try {
      await obsRequest('SetInputSettings', {
        inputName: obsBrowserSourceName,
        inputSettings: {
          is_local_file: false,
          url,
          width: CANVAS_W,
          height: CANVAS_H,
        },
        overlay: true,
      });
      if (!silent) showToast(`已无缝刷新 OBS 浏览器源「${obsBrowserSourceName}」`);
      return true;
    } catch (err) {
      if (!silent) showToast(`刷新 OBS 浏览器源失败：${err.message}`);
      return false;
    }
  }

  function scheduleObsAutoSync() {
    if (!obsConnected || !obsLiveSync || !obsBindingConfirmed) return;
    clearTimeout(obsAutoSyncTimer);
    obsAutoSyncTimer = setTimeout(() => {
      if (!obsConnected || !obsLiveSync || !obsBindingConfirmed) return;
      void pushBrowserSourceToObs(true);
      void alignAllBoundWindowsToObs(true);
    }, 320);
  }

  async function connectObsWs() {
    if (obsConnected || obsConnecting) {
      disconnectObsWs(false);
      return;
    }
    const url = inputObsWsUrl.value.trim() || 'ws://127.0.0.1:4455';
    const password = inputObsWsPass.value || '';
    saveObsWsConfig();

    obsConnecting = true;
    updateObsWsUI();

    try {
      const ws = new WebSocket(url);
      obsSocket = ws;

      ws.onmessage = async (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        const { op, d } = msg;

        // OpCode 0: Hello -> 发送 Identify
        if (op === 0) {
          const identifyData = { rpcVersion: 1, eventSubscriptions: 0 };
          if (d && d.authentication) {
            if (!password) {
              showToast('OBS WebSocket 已开启密码验证，请输入密码后再连接');
              disconnectObsWs(true);
              return;
            }
            const secret = await sha256Base64(password + d.authentication.salt);
            identifyData.authentication = await sha256Base64(secret + d.authentication.challenge);
          }
          ws.send(JSON.stringify({ op: 1, d: identifyData }));
          return;
        }

        // OpCode 2: Identified -> 连接成功
        if (op === 2) {
          obsConnecting = false;
          obsConnected = true;
          updateObsWsUI();
          try {
            await refreshObsScenesAndItems(false);
            showToast(`已连接 OBS（当前场景：${obsCurrentScene || '无'}）`);
          } catch (err) {
            showToast(`已连接 OBS，但读取场景失败：${err.message}`);
          }
          return;
        }

        // OpCode 7: RequestResponse
        if (op === 7 && d && d.requestId) {
          const pending = obsPendingReqs.get(d.requestId);
          if (!pending) return;
          obsPendingReqs.delete(d.requestId);
          clearTimeout(pending.timer);
          if (d.requestStatus && d.requestStatus.result) {
            pending.resolve(d.responseData || {});
          } else {
            const comment = (d.requestStatus && d.requestStatus.comment) || '请求被 OBS 拒绝';
            pending.reject(new Error(comment));
          }
        }
      };

      ws.onerror = () => {
        if (obsSocket !== ws) return;
        showToast('连接 OBS 失败：请确认 OBS 已启动并开启 WebSocket 服务器（端口 4455）');
      };

      ws.onclose = (ev) => {
        if (obsSocket !== ws) return;
        const wasConnected = obsConnected;
        const code = ev.code;
        obsSocket = null;
        obsConnected = false;
        obsConnecting = false;
        for (const [, p] of obsPendingReqs) {
          clearTimeout(p.timer);
          p.reject(new Error('连接已关闭'));
        }
        obsPendingReqs.clear();
        updateObsWsUI();
        if (code === 4009) {
          showToast('OBS WebSocket 密码错误，请检查密码');
        } else if (wasConnected) {
          showToast('与 OBS 的连接已断开');
        }
      };
    } catch {
      obsConnecting = false;
      updateObsWsUI();
      showToast('WebSocket 地址格式无效，请检查（如 ws://127.0.0.1:4455）');
    }
  }

  async function alignWindowToObs(win, silent = false) {
    if (!obsConnected || !obsCurrentScene || !win || !win.obsSourceName) return false;
    const item = obsSceneItems.find((it) => it.sourceName === win.obsSourceName);
    if (!item) {
      if (!silent) showToast(`当前场景中未找到来源「${win.obsSourceName}」`);
      return false;
    }
    const m = resolveWindowMetrics(win);
    try {
      const transformReq = {
        sceneName: item.parentSceneName || obsCurrentScene,
        sceneItemId: item.sceneItemId,
        sceneItemTransform: {
          positionX: m.screenX,
          positionY: m.screenY,
          alignment: 5, // 左上角对齐
          boundsType: obsBoundsType,
          boundsAlignment: 0, // 居中适配
          boundsWidth: m.screenW,
          boundsHeight: m.screenH,
        },
      };
      if (item.parentSceneUuid) transformReq.sceneUuid = item.parentSceneUuid;
      if (item.parentCanvasUuid) transformReq.canvasUuid = item.parentCanvasUuid;
      await obsRequest('SetSceneItemTransform', transformReq);
      if (!silent) showToast(`已将 OBS 来源「${win.obsSourceName}」对齐到「${win.name}」`);
      return true;
    } catch (err) {
      if (!silent) showToast(`对齐失败：${err.message}`);
      return false;
    }
  }

  async function alignAllBoundWindowsToObs(silent = false) {
    if (!obsConnected || !obsCurrentScene) return;
    let count = 0;
    for (const win of state.windows) {
      if (!win.obsSourceName) continue;
      const ok = await alignWindowToObs(win, true);
      if (ok) count += 1;
    }
    if (!silent) {
      if (count > 0) showToast(`已一键对齐 ${count} 个已绑定的 OBS 采集源`);
      else showToast('请先在下方窗口卡片中选择要绑定的 OBS 采集源');
    }
  }

  // OBS WebSocket 面板事件
  obsWsConnectBtn.addEventListener('click', () => void connectObsWs());
  obsWsRefreshBtn.addEventListener('click', () => {
    void refreshObsScenesAndItems(true)
      .then(() => showToast('已刷新 OBS 场景与来源列表'))
      .catch((err) => showToast(`刷新失败：${err.message}`));
  });
  obsAlignAllBtn.addEventListener('click', () => void alignAllBoundWindowsToObs(false));
  inputObsScene.addEventListener('change', (e) => {
    obsCurrentScene = e.target.value;
    obsBindingConfirmed = false;
    clearTimeout(obsAutoSyncTimer);
    updateObsBindingHint();
    void refreshObsSceneItems();
  });
  inputObsBoundsType.addEventListener('change', (e) => {
    obsBoundsType = e.target.value;
    saveObsWsConfig();
  });
  inputObsBrowserSource.addEventListener('change', (e) => {
    obsBrowserSourceName = e.target.value || '';
    obsBindingConfirmed = false;
    clearTimeout(obsAutoSyncTimer);
    updateObsBindingHint();
  });
  obsApplyBindingBtn.addEventListener('click', async () => {
    if (!obsConnected) return;
    obsCurrentScene = inputObsScene.value || '';
    obsBrowserSourceName = inputObsBrowserSource.value || '';
    state.obsSceneName = obsCurrentScene;
    state.obsBrowserSourceName = obsBrowserSourceName;
    obsBindingConfirmed = true;
    saveObsWsConfig();
    saveTemplateObsBinding(state.activeTemplateId, obsCurrentScene, obsBrowserSourceName);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    updateObsBindingHint();
    await refreshObsSceneItems(true);
    const pushed = obsBrowserSourceName ? await pushBrowserSourceToObs(true) : false;
    await alignAllBoundWindowsToObs(true);
    if (pushed) {
      showToast(`已绑定当前模板并刷新 OBS 浏览器源「${obsBrowserSourceName}」`);
    } else {
      showToast(`已确认场景「${obsCurrentScene}」对应关系`);
    }
  });
  toggleObsLiveSync.addEventListener('change', (e) => {
    obsLiveSync = e.target.checked;
    saveObsWsConfig();
  });

  // OBS 坐标卡片事件（复制坐标 / 绑定来源 / 一键对齐）
  obsCoordsList.addEventListener('change', (e) => {
    const sel = e.target.closest('[data-bind-win]');
    if (!sel) return;
    const win = state.windows.find((w) => w.id === sel.dataset.bindWin);
    if (!win) return;
    win.obsSourceName = sel.value || '';
    saveState();
    render();
  });

  obsCoordsList.addEventListener('click', async (e) => {
    const alignBtn = e.target.closest('[data-align-win]');
    if (alignBtn) {
      const win = state.windows.find((w) => w.id === alignBtn.dataset.alignWin);
      if (win) await alignWindowToObs(win, false);
      return;
    }
    const btn = e.target.closest('[data-copy-win]');
    if (!btn) return;
    const win = state.windows.find((w) => w.id === btn.dataset.copyWin);
    if (!win) return;
    const m = resolveWindowMetrics(win);
    const text = `${win.name} -> X: ${m.screenX}, Y: ${m.screenY}, W: ${m.screenW}, H: ${m.screenH}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制：${text}`);
    } catch {
      showToast(text);
    }
  });

  copyAllCoordsBtn.addEventListener('click', async () => {
    const lines = state.windows.map((win, i) => {
      const m = resolveWindowMetrics(win);
      return `#${i + 1} ${win.name}: X=${m.screenX}, Y=${m.screenY}, W=${m.screenW}, H=${m.screenH}`;
    });
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制全部 ${lines.length} 个窗口的 OBS 坐标`);
    } catch {
      showToast(lines[0] || '复制失败');
    }
  });

  copyUrlBtn.addEventListener('click', async () => {
    const warnLocalBg = !state.bgUrl.trim() && Boolean(customBgObjectUrl);
    await copyObsSceneUrl(extractSnapshotFromState(), '当前配置', warnLocalBg);
  });

  // 统一底栏事件
  footerUndoBtn.addEventListener('click', performUndo);
  footerEditBtn.addEventListener('click', () => setEditMode(!editMode));
  footerGuidesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    footerGuidesPopover.hidden = !footerGuidesPopover.hidden;
  });
  footerGuidesPopover.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => {
    if (!footerGuidesPopover.hidden) footerGuidesPopover.hidden = true;
  });
  footerCopyUrlBtn.addEventListener('click', async () => {
    const warnLocalBg = !state.bgUrl.trim() && Boolean(customBgObjectUrl);
    await copyObsSceneUrl(extractSnapshotFromState(), '当前配置', warnLocalBg);
  });

  resetAllBtn.addEventListener('click', () => {
    const confirmMsg = window.CastFrameI18n
      ? window.CastFrameI18n.t('确定重置为默认单屏模板吗？当前未保存为模板的布局与背景图将被清空。')
      : '确定重置为默认单屏模板吗？当前未保存为模板的布局与背景图将被清空。';
    if (!window.confirm(confirmMsg)) return;
    if (customBgObjectUrl) {
      URL.revokeObjectURL(customBgObjectUrl);
      customBgObjectUrl = '';
    }
    void deleteBlobByKey(IDB_BG_KEY);
    clearAllPreviewMedia(true);
    state = makeDefaultState();
    selectedWindowId = state.windows[0].id;
    editMode = false;
    syncCanvasDimensions();
    saveState();
    syncAllUI();
    render();
    showToast('已重置为默认单屏模板');
  });

  // 拖拽文件支持：视频放进当前选中窗口预览，图片设为背景图（按住 Shift 拖图片放进当前窗口预览）
  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth += 1;
    document.body.classList.add('is-drag-over');
  });
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) document.body.classList.remove('is-drag-over');
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    document.body.classList.remove('is-drag-over');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file) return;
    if (file.type.startsWith('video/')) {
      applyPreviewMediaFile(file, selectedWindowId);
    } else if (file.type.startsWith('image/')) {
      if (e.shiftKey) {
        applyPreviewMediaFile(file, selectedWindowId);
      } else {
        applyBackgroundFile(file);
      }
    }
  });

  window.addEventListener('resize', updateCanvasScale);

  // ==================== 初始化 ====================
  async function init() {
    loadObsWsConfig();
    loadInitialState();
    void loadSystemFonts(false);
    // 浏览器本地编辑时默认常驻展开设置栏；在 OBS 浏览器源或 ?cfg= 推送链接中默认隐藏
    if (!isObsRuntime()) {
      controlDrawer.classList.add('is-open');
    }
    syncCanvasDimensions();
    syncAllUI();
    render();

    if (!isEmbeddedUrlConfig) {
      const savedBg = await loadBlobByKey(IDB_BG_KEY);
      if (savedBg && !state.bgUrl) {
        customBgObjectUrl = URL.createObjectURL(savedBg);
        syncAppearanceInputs();
        render();
      }
    }
  }

  void init();
})();
