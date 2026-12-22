import imgCoverGeminiSeries from '../../assets/images/cover_gemini_series_1797399016932.jpg';
import imgCoverModelBench from '../../assets/images/cover_model_bench_1797399017215.jpg';

export interface SjRadarModel {
  id: string;
  label: string;
  shortLabel: string;
  camp: 'flagship' | 'open' | 'free';
  campLabel: string;
  color: string;
  values: [number, number, number, number, number];
  arenaElo: string;
  liveCodeBench: string;
  sweBench: string;
  speed: string;
}

export const SJ_RADAR_MODELS: SjRadarModel[] = [
  {
    id: 'gpt5',
    label: 'OpenAI GPT-5 / o3',
    shortLabel: 'ChatGPT (GPT-5 / o3)',
    camp: 'flagship',
    campLabel: '闭源旗舰',
    color: '#0037B0',
    values: [97, 98, 42, 48, 92],
    arenaElo: '1412',
    liveCodeBench: '78.6%',
    sweBench: '68.4%',
    speed: '96 tok/s',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek-V3.2 / V4.1',
    shortLabel: 'DeepSeek (开源)',
    camp: 'open',
    campLabel: '开源免费',
    color: '#006A63',
    values: [92, 91, 96, 94, 84],
    arenaElo: '1368',
    liveCodeBench: '71.4%',
    sweBench: '54.2%',
    speed: '62 tok/s',
  },
  {
    id: 'gemini',
    label: 'Gemini 2.5 / 3.8 Flash',
    shortLabel: 'Gemini Flash',
    camp: 'free',
    campLabel: 'API 限额免费',
    color: '#1D4ED8',
    values: [89, 86, 90, 62, 99],
    arenaElo: '1359',
    liveCodeBench: '68.9%',
    sweBench: '51.5%',
    speed: '195 tok/s',
  },
  {
    id: 'qwen',
    label: 'Qwen3-Coder-Plus',
    shortLabel: 'Qwen3-Coder (开源)',
    camp: 'open',
    campLabel: '开源多平台免费',
    color: '#7F2500',
    values: [94, 84, 92, 96, 86],
    arenaElo: '1352',
    liveCodeBench: '73.8%',
    sweBench: '56.8%',
    speed: '78 tok/s',
  },
  {
    id: 'claude',
    label: 'Claude Sonnet 4.5',
    shortLabel: 'Claude Sonnet 4.5',
    camp: 'flagship',
    campLabel: '闭源旗舰',
    color: '#434655',
    values: [96, 95, 38, 44, 90],
    arenaElo: '1395',
    liveCodeBench: '76.5%',
    sweBench: '64.0%',
    speed: '82 tok/s',
  },
];

export interface SjModelVoice {
  id: string;
  author: string;
  handle: string;
  topic: string;
  quote: string;
  cover: string;
}

export const SJ_MODEL_VOICES: SjModelVoice[] = [
  {
    id: 'v-gemini',
    author: '前端实战观察',
    handle: '长上下文与免费层',
    topic: 'Gemini Flash 整仓重构',
    quote: '1M 上下文免费层用来读完整个中小仓库再改样式非常省心，先用它出骨架，再微调细节效率翻倍。',
    cover: imgCoverGeminiSeries,
  },
  {
    id: 'v-deepseek',
    author: '国内免梯实测',
    handle: '开源与零绑卡',
    topic: 'DeepSeek + 硅基流动 ¥0 池',
    quote: '不想折腾信用卡和代理，国内直连端点配合 Qwen3-Coder 与 GLM-4.7-Flash 足够把静态站做得漂亮干净。',
    cover: imgCoverModelBench,
  },
];

export interface SjTutorialTool {
  id: string;
  category: 'ide' | 'cn' | 'global';
  name: string;
  badge: string;
  badgeTone: 'primary' | 'secondary' | 'dark' | 'neutral';
  img: string;
  desc: string;
  steps: string[];
}

export const SJ_TUTORIAL_TOOLS: SjTutorialTool[] = [
  {
    id: 'trae',
    category: 'ide',
    name: 'Trae 国际版 / 国内版',
    badge: '国内免费 IDE',
    badgeTone: 'secondary',
    img: 'https://lf-static.traecdn.us/obj/trae-ai-tx/trae_website/static/image/value-01.628378d474.png',
    desc: '拖入起飞包文件夹，内置免费模型自动改完并实时预览。',
    steps: [
      '新建空白文件夹，把从 FreeLLM 导出的 5 件套放进去。',
      '用 Trae 打开该文件夹，呼出右侧 Builder 对话框。',
      '粘贴固定接力首句指令，选择免费内置模型开始生成。',
      '生成完毕后点击右上角 Webview 预览，满意即可进入上线部署。',
    ],
  },
  {
    id: 'deepseek',
    category: 'cn',
    name: 'DeepSeek / Kimi 网页版',
    badge: '国内零安装',
    badgeTone: 'primary',
    img: 'https://www.deepseek.com/images/deepseek-social.jpg',
    desc: '不用装任何软件，上传起飞包直接输出完整单文件 HTML。',
    steps: [
      '打开 DeepSeek 或 Kimi 网页版，开启“深度思考/代码模式”。',
      '直接把 5 件套内容粘贴进去并附上固定首句指令。',
      '点击代码块右上角复制，新建文本文件改名为 index.html。',
      '双击 index.html 即可在浏览器直接看到成品效果。',
    ],
  },
  {
    id: 'chatgpt',
    category: 'global',
    name: 'ChatGPT (Canvas / 网页版)',
    badge: '分屏实时改',
    badgeTone: 'secondary',
    img: 'https://cdn.openai.com/chatgpt/share-og.png',
    desc: '开启 Canvas 分屏预览，一边对话一边局部点选修改网页。',
    steps: [
      '打开 ChatGPT 网页版，勾选 Canvas 模式或直接粘贴 5 件套。',
      '发送固定首句指令，让它在右侧画布直接渲染出可预览页面。',
      '哪里不满意就框选右侧对应段落，输入“只改这一块”。',
      '满意后点击右上角复制全部代码，保存为 index.html。',
    ],
  },
  {
    id: 'grok',
    category: 'global',
    name: 'Grok (xAI)',
    badge: '极速出码',
    badgeTone: 'dark',
    img: 'https://docs.grok.com/opengraph-image?v=8',
    desc: '依托实时热点与超快推理，适合创意落地与快速出页。',
    steps: [
      '打开 Grok 网页端，粘贴材料超市导出的提示词。',
      '附上固定接力指令，要求单文件输出。',
      '如需接入最新讨论文案，先整理要点再填词。',
      '复制生成代码保存为 index.html 即可预览。',
    ],
  },
  {
    id: 't3',
    category: 'global',
    name: 'T3 Chat',
    badge: '多模型极速切',
    badgeTone: 'primary',
    img: 'https://opengraph.githubassets.com/74b23f0cf1cf648c53660918e66dbc382d83890490289d94e85630b04121b0dd/pingdotgg/t3code',
    desc: '极简高速多模型工作台，同一套提示词秒切不同模型对比。',
    steps: [
      '在 T3 Chat 新建对话，先选擅长前端的模型。',
      '粘贴 FreeLLM 的 5 件套提示词与固定首句指令。',
      '若第一版布局不够满意，一键切换模型重跑同一指令。',
      '挑出最合眼缘的一版保存并上线。',
    ],
  },
  {
    id: 'orca',
    category: 'ide',
    name: 'Orca AI 桌面助手',
    badge: '桌面流接力',
    badgeTone: 'secondary',
    img: 'https://orca.dev/og-image.png',
    desc: '轻量桌面端协作，直接读取本地素材目录并接力生成网页。',
    steps: [
      '在 Orca 中关联本地建站工作目录（含 images 与 5 件套）。',
      '选中 PRD.md 与 DESIGN.md 作为上下文附件。',
      '发送固定接力首句指令，让它在目录写入页面。',
      '完成后本地检查图文路径是否正确。',
    ],
  },
  {
    id: 'cursor',
    category: 'ide',
    name: 'Cursor / Windsurf',
    badge: '精细微调',
    badgeTone: 'neutral',
    img: 'https://ptht05hbb1ssoooe.public.blob.vercel-storage.com/assets/og/opengraph-default.png',
    desc: '适合想把局部 Skill 特效和自定义接口接进项目里的开发者。',
    steps: [
      '在 Cursor 中打开项目目录，确保 DESIGN.md 在根目录。',
      '按 Cmd/Ctrl + L 打开 Agent/Composer。',
      '@DESIGN.md 与 @PRD.md，输入固定首句指令。',
      '需要加局部特效时，仅粘贴“风格与特效”页的锁定 Skill 提示词。',
    ],
  },
  {
    id: 'claude',
    category: 'ide',
    name: 'Claude Code / Gemini CLI',
    badge: '命令行直出',
    badgeTone: 'dark',
    img: 'https://assets.claude.com/d3d40f0a3076bfb9077e50f1caabe01103f2eb60.jpg?w=2400&h=1260&fit=crop',
    desc: '一行命令读取 PRD.md 与 DESIGN.md，全自动生成并自检页面。',
    steps: [
      '在项目目录打开终端，启动 claude 或 gemini。',
      '输入固定接力指令让它先读完 PRD.md 和 DESIGN.md。',
      '自动生成完整页面并校验响应式断点。',
      '完成后直接前往“上线部署”页免费发布。',
    ],
  },
];

export const SJ_RELAY_PROMPT = `请先完整阅读我附带的 PRD.md 与 DESIGN.md，严格遵循其中的色板、字体、留白与移动端响应式规范，帮我实现一个可直接双击打开或打包上线的网页应用。注意：先完成干净稳定的静态页面结构，不要擅自更改配色和主排版；后续我只会在指定部位追加局部 Skill 动效。`;

export const SJ_TUTORIAL_ARTICLES = [
  {
    id: 'tut-art-relay',
    badge: 'FreeLLM 原创 · 接力技巧',
    title: '为什么同一套提示词，在 Trae、ChatGPT 和 T3 里效果差很多？',
    desc: '拆解网页端、分屏 Canvas 与本地 IDE 三种工作流的差异，教你选对第一步。',
    paragraphs: [
      '网页端（DeepSeek / Kimi / Grok）：最适合单文件快速出原型，零安装门槛，注意单次输出长度限制。',
      '分屏画布（ChatGPT Canvas / T3 Chat）：适合边看边改，微调文案和局部样式时不用重新生成整页。',
      '本地 IDE（Trae / Cursor / Orca / Claude Code）：能直接读取本地 images 文件夹，做多页面网站和加局部 Skill 特效最稳。',
    ],
  },
  {
    id: 'tut-art-skill',
    badge: 'FreeLLM 原创 · 局部精修',
    title: '不翻车秘诀：如何让 AI 只改局部特效，不把整页配色改乱？',
    desc: '掌握“先锁结构、再插 Skill”两段式提问法，告别越改越丑的死循环。',
    paragraphs: [
      '第一轮只用起飞包的 5 件套把静态骨架与配色跑通。',
      '第二轮去“风格与特效”选好目标页面和具体插槽，只复制锁定的官方 Skill 提示词，明确要求其余代码原封不动。',
    ],
  },
  {
    id: 'tut-art-cn',
    badge: 'FreeLLM 原创 · 国内生态',
    title: '国内零门槛组合拳：语音/表格整理文案 + Trae/DeepSeek 出码',
    desc: '不用折腾海外账号，全流程国内直连工具也能 5 分钟做出高颜值独立站。',
    paragraphs: [
      '先整理清晰的栏目文案和目标用户，再填入 FreeLLM 生成结构化需求。',
      '交给国内版 Trae 或 DeepSeek 直接出码，最后传到 EdgeOne Pages 或 Cloudflare Pages 上线。',
    ],
  },
];
