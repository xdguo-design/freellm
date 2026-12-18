import React, { useEffect, useState } from 'react';
import { CopyButton } from './PortalUI';

type LevelId =
  | 'tokens'
  | 'prompt'
  | 'vibe'
  | 'mcp'
  | 'free-stack'
  | 'git'
  | 'env-vault'
  | 'geo-launch';

const PLAYGROUND_STORAGE_KEY = 'freellm_vibe_playground_done_v1';

const LEVELS: Array<{
  id: LevelId;
  num: string;
  shortTitle: string;
  metaphor: string;
  subtitle: string;
}> = [
  {
    id: 'tokens',
    num: '01',
    shortTitle: 'Token 与记忆水杯',
    metaphor: '为什么聊久了 AI 就变笨？',
    subtitle: '拖动代码体积滑块 + 开关压缩插件，亲眼看懂上下文窗口怎么被塞满。',
  },
  {
    id: 'prompt',
    num: '02',
    shortTitle: '提问模板 × 温度计',
    metaphor: '为什么 AI 时而胡说时而精准？',
    subtitle: '调低 Temperature 像严谨会计改 Bug，调高像诗人写创意，对比提示词威力。',
  },
  {
    id: 'vibe',
    num: '03',
    shortTitle: 'Vibe Coding 点选建站',
    metaphor: '不用背语法，点几下做出高级网页',
    subtitle: '勾选特效 Skill 实时看右边网页大变样，生成可直接发给 AI 的完整指令。',
  },
  {
    id: 'mcp',
    num: '04',
    shortTitle: 'MCP 插座与安全闭环',
    metaphor: '为什么不能让 AI 直接改数据库？',
    subtitle: '亲手插拔文件工具插座与 SHACL 安检门，体验「大脑规划 + 安全工具执行」。',
  },
  {
    id: 'free-stack',
    num: '05',
    shortTitle: '0 元白嫖模型接力表',
    metaphor: '不花一分钱每天用 AI 写代码',
    subtitle: '按国内直连 / 超长代码 / 省额度需求一键搭配免费模型与可运行接入代码。',
  },
  {
    id: 'git',
    num: '06',
    shortTitle: 'Git 版本后悔药',
    metaphor: 'AI 把能跑的页面改崩了怎么救？',
    subtitle: '模拟让 AI 大改前端前先存盘建分支，改崩一键穿梭回 5 分钟前稳定状态。',
  },
  {
    id: 'env-vault',
    num: '07',
    shortTitle: 'API Key 保险箱',
    metaphor: '为什么密钥不能直接写进网页代码？',
    subtitle: '点击对比硬编码前端被黑客扫光额度 vs 放进 .env 服务端代理的真实差别。',
  },
  {
    id: 'geo-launch',
    num: '08',
    shortTitle: '上线与 AI 搜到你',
    metaphor: '网站做好了怎么让百度/ChatGPT 推荐？',
    subtitle: '一键勾选 robots.txt / llms.txt / FAQ 结构化数据，实时预览 AI 搜索引擎引用卡片。',
  },
];

const VIBE_SKILL_OPTIONS = [
  {
    id: 'ripple',
    label: '加 Canvas 水波纹交互背景',
    skillCmd: 'https://freellm.top/skills/ui-water-ripple/SKILL.md',
    promptFrag: '按 ui-water-ripple/SKILL.md 规范为焦点卡片加 60fps 点击水波纹（不超过 18 个并发波纹）',
  },
  {
    id: 'dock',
    label: '加流体磁吸 Dock 工具栏',
    skillCmd: 'https://freellm.top/skills/magnetic-cosine-dock/SKILL.md',
    promptFrag: '按 magnetic-cosine-dock/SKILL.md 在底部加入仅使用 transform 缩放的 6 图标快捷 Dock',
  },
  {
    id: 'editorial',
    label: '去除 AI 味胶囊与刺眼渐变',
    skillCmd: 'https://freellm.top/skills/editorial-anti-slop/SKILL.md',
    promptFrag: '按 editorial-anti-slop/SKILL.md 删除所有装饰圆角胶囊，改为杂志级留白和无框元数据分隔符',
  },
] as const;

const FREE_STACK_RECIPES = {
  china: {
    label: '国内免梯直连 · 零门槛',
    planner: '阿里云百炼 Qwen3-Coder-Plus（100 万免费额度）',
    worker: '硅基流动 DeepSeek-V4.1-Flash ¥0 免费池 / 智谱 GLM-4.7-Flash',
    reason: '国内全链路直连不翻墙，只需手机号实名注册即可在 Cursor / Cline / Roo Code 零费用开跑。',
    code: `import OpenAI from "openai";
const client = new OpenAI({
  apiKey: process.env.SILICONFLOW_API_KEY,
  baseURL: "https://api.siliconflow.cn/v1",
});
const res = await client.chat.completions.create({
  model: "deepseek-ai/DeepSeek-V3",
  messages: [{ role: "user", content: "帮我用 React 写一个带搜索过滤的模型对比表" }],
});`,
  },
  longctx: {
    label: '大型代码库 · 1M 超长上下文',
    planner: 'Gemini 3.8 Flash（AI Studio Free Tier · 1M 上下文）',
    worker: 'NVIDIA NIM Qwen3-Coder / Llama-4-Scout 免费额度',
    reason: '整份报错日志、跨文件调用链直接喂给 1M 上下文 Gemini 3.8 Flash 定位根因，再配 context-mode 压缩。',
    code: `// 搭配 Gemini 3.8 Flash OpenAI 兼容端点 + context-mode 压缩
import OpenAI from "openai";
const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});`,
  },
  orca: {
    label: 'Orca 多代理舰队 · 省 75% 额度',
    planner: 'Gemini 4 Hydrogen（仅规划任务 DAG）',
    worker: 'Cloudflare Workers AI（每天 10K 免费 Neurons）+ Groq 免费层',
    reason: '旗舰模型只花 1 次推理拆分步骤，把读写测试与样式微调并行分发给多个免费 Worker 并发完成。',
    code: `# 一键安装 Orca 多代理框架并绑定多路免费模型池
npm install -g orca-ade
orca init --planner gemini-4-hydrogen --workers groq,siliconflow,workers-ai`,
  },
} as const;

export function AiCodingPlayground() {
  const [activeLevel, setActiveLevel] = useState<LevelId>('tokens');
  const [completed, setCompleted] = useState<LevelId[]>([]);

  // Level 1 state: Token & Context Window
  const [rawTokensK, setRawTokensK] = useState(96);
  const [useCompression, setUseCompression] = useState(false);

  // Level 2 state: Prompt & Temperature
  const [promptQuality, setPromptQuality] = useState<'vague' | 'structured'>('structured');
  const [temperature, setTemperature] = useState<0 | 0.5 | 1.0>(0);

  // Level 3 state: Vibe Coding effects
  const [selectedVibeIds, setSelectedVibeIds] = useState<string[]>(['ripple', 'editorial']);
  const [vibeAppName, setVibeAppName] = useState('个人作品集与免费 API 工具台');

  // Level 4 state: MCP sockets & Safety Gate
  const [hasFileMcp, setHasFileMcp] = useState(true);
  const [hasSafetyGate, setHasSafetyGate] = useState(true);
  const [mcpAction, setMcpAction] = useState<'safe' | 'danger'>('danger');

  // Level 5 state: Free stack recipe
  const [stackKey, setStackKey] = useState<keyof typeof FREE_STACK_RECIPES>('china');

  // Level 6 state: Git Checkpoint & Rollback
  const [hasGitCheckpoint, setHasGitCheckpoint] = useState(true);
  const [gitBroken, setGitBroken] = useState(false);

  // Level 7 state: .env Secret Vault
  const [keyPlacement, setKeyPlacement] = useState<'frontend' | 'server-env'>('server-env');

  // Level 8 state: SEO & GEO Checklist
  const [geoRobots, setGeoRobots] = useState(true);
  const [geoLlms, setGeoLlms] = useState(true);
  const [geoFaq, setGeoFaq] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PLAYGROUND_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompleted(parsed);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const markCompleted = (id: LevelId) => {
    setCompleted((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(PLAYGROUND_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetProgress = () => {
    setCompleted([]);
    try {
      window.localStorage.removeItem(PLAYGROUND_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const currentMeta = LEVELS.find((l) => l.id === activeLevel) || LEVELS[0];
  const effectiveTokensK = useCompression ? Math.max(2, Math.round(rawTokensK * 0.04)) : rawTokensK;
  const windowPct = Math.min(100, Math.round((effectiveTokensK / 128) * 100));

  const toggleVibeId = (id: string) => {
    setSelectedVibeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeVibeSkills = VIBE_SKILL_OPTIONS.filter((opt) => selectedVibeIds.includes(opt.id));
  const generatedVibePrompt = [
    `请帮我生成一个「${vibeAppName.trim() || '我的交互网页'}」React + Tailwind 页面：`,
    ...(activeVibeSkills.length > 0
      ? activeVibeSkills.map((s, idx) => `${idx + 1}. ${s.promptFrag}（规范来源：${s.skillCmd}）`)
      : ['1. 请先选择左侧任意特效 Skill 卡片实时预览生成指令。']),
  ].join('\n');

  const freeRecipe = FREE_STACK_RECIPES[stackKey];

  return (
    <section
      id="section-vibe-playground"
      aria-label="零基础能玩的 AI 编程互动自学工坊"
      className="flex flex-col gap-5 rounded-md bg-light-surface-container-lowest border border-light-primary/35 p-5 lg:p-6 scroll-mt-24"
    >
      {/* Top Header + Gamified Progress */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div className="flex flex-col gap-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-light-secondary">
            <span>零基础能玩的 AI 编程自学工坊</span>
            <span aria-hidden="true">·</span>
            <span>免登录直玩</span>
            <span aria-hidden="true">·</span>
            <span>8 关从零到上线</span>
          </div>
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            别啃枯燥概念书：动手点一点，8 关玩懂 Vibe Coding、Token、MCP 与上线发布
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            不会写代码也能看懂！每一关都有真机滑块和开关，调一调就能看到 AI 背后到底在干嘛，通关后还能直接把整套免费提示词与 Skill 复制带走。
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <div className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-md text-light-on-surface tabular-nums">
            通关进度：{completed.length} / {LEVELS.length} 关
            {completed.length === LEVELS.length ? ' · 已解锁 Vibe Builder' : ''}
          </div>
          {completed.length > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
            >
              重置学习进度
            </button>
          )}
        </div>
      </div>

      {/* 8 Level Stepper Tabs (2 clean rows of 4 on desktop) */}
      <div
        role="tablist"
        aria-label="AI 编程互动关卡"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      >
        {LEVELS.map((lvl) => {
          const isActive = lvl.id === activeLevel;
          const isDone = completed.includes(lvl.id);
          return (
            <button
              key={lvl.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveLevel(lvl.id)}
              className={`p-3 rounded border text-left transition-colors flex flex-col justify-between gap-1.5 ${
                isActive
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-label-sm">
                <span className={isActive ? 'text-light-on-primary/85' : 'text-light-secondary'}>
                  第 {lvl.num} 关
                </span>
                <span>{isDone ? '✓ 已通' : '试玩'}</span>
              </div>
              <div className="font-title text-title-sm leading-snug">{lvl.shortTitle}</div>
              <div
                className={`font-body text-label-sm line-clamp-1 ${
                  isActive ? 'text-light-on-primary/85' : 'text-light-on-surface-variant'
                }`}
              >
                {lvl.metaphor}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Level Body */}
      <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
          <div>
            <h3 className="font-title text-title-lg text-light-on-surface">
              第 {currentMeta.num} 关 · {currentMeta.shortTitle}（{currentMeta.metaphor}）
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              {currentMeta.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => markCompleted(activeLevel)}
            className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors ${
              completed.includes(activeLevel)
                ? 'bg-light-secondary text-light-on-secondary'
                : 'bg-light-primary text-light-on-primary hover:opacity-90'
            }`}
          >
            {completed.includes(activeLevel) ? '✓ 已掌握本关（点下一关）' : '学会了 · 打卡通关'}
          </button>
        </div>

        {/* LEVEL 1: Token & Context Cup */}
        {activeLevel === 'tokens' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="playground-token-range" className="font-title text-title-sm text-light-on-surface">
                    1. 拖动：你一口气塞给 AI 多少资料？
                  </label>
                  <span className="font-mono text-title-sm text-light-primary tabular-nums">
                    原始体积 {rawTokensK}K Tokens
                  </span>
                </div>
                <input
                  id="playground-token-range"
                  type="range"
                  min={8}
                  max={140}
                  step={4}
                  value={rawTokensK}
                  onChange={(e) => setRawTokensK(Number(e.target.value))}
                  className="w-full accent-light-primary cursor-pointer"
                />
                <div className="flex justify-between font-mono text-label-sm text-light-on-surface-variant">
                  <span>几行代码 (8K)</span>
                  <span>半个项目 (64K)</span>
                  <span>整份报错日志 (140K)</span>
                </div>
              </div>

              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-title text-title-sm text-light-on-surface">
                    2. 魔法开关：context-mode 上下文压缩
                  </div>
                  <div className="font-body text-label-sm text-light-on-surface-variant">
                    只保留关键报错行和核心文件，把 95% 废话日志自动过滤掉
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUseCompression((v) => !v)}
                  className={`px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                    useCompression
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {useCompression ? '已开启压缩（省 96%）' : '点击开启压缩'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between font-mono text-label-sm">
                <span className="text-dark-secondary">128K 免费模型记忆水杯实时状态</span>
                <span className="tabular-nums text-dark-primary">
                  实际占用 {effectiveTokensK}K / 128K（{windowPct}%）
                </span>
              </div>

              <div className="grid grid-cols-10 gap-1.5 h-5" aria-label={`记忆水杯已占用 ${windowPct}%`}>
                {Array.from({ length: 10 }, (_, idx) => {
                  const filled = windowPct >= (idx + 1) * 10 || (idx === 0 && windowPct > 0);
                  const fillTone =
                    windowPct >= 80
                      ? 'bg-dark-tertiary'
                      : windowPct >= 45
                        ? 'bg-dark-primary'
                        : 'bg-dark-secondary';
                  return (
                    <div
                      key={idx}
                      className={`h-full rounded-sm transition-colors duration-150 ${
                        filled ? fillTone : 'bg-dark-surface-container-high'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant font-body text-body-sm">
                {windowPct >= 80 ? (
                  <span className="text-dark-tertiary">
                    ⚠️ 记忆超载警报！免费模型注意力被废话日志冲散，开始出现「改了前面忘后面」的金鱼脑幻觉，且极易触发每分钟 TPM 限流。
                  </span>
                ) : windowPct >= 45 ? (
                  <span className="text-dark-primary">
                    ⚡ 负载中等：还能正常改代码，建议多轮对话超过 10 轮后开新窗口或开启压缩，保持首字响应速度。
                  </span>
                ) : (
                  <span className="text-dark-secondary">
                    ✅ 黄金清醒区！只占不到一半水杯，AI 能一眼看清核心代码，准确率最高、免费额度能多用 5 倍以上。
                  </span>
                )}
              </div>

              <div className="font-mono text-label-sm text-dark-on-surface-variant">
                小知识：1 个中文汉字 ≈ 1.5~2 Tokens · 100 行整洁代码 ≈ 600 Tokens
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 2: Prompt & Temperature */}
        {activeLevel === 'prompt' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  1. 选择你的提问方式
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPromptQuality('vague')}
                    className={`p-2.5 rounded border text-left font-label text-label-md ${
                      promptQuality === 'vague'
                        ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    小白模糊提问
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromptQuality('structured')}
                    className={`p-2.5 rounded border text-left font-label text-label-md ${
                      promptQuality === 'structured'
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    三件套精确提问
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  2. 拨动「脑洞温度计」Temperature
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { v: 0 as const, label: '0.0 严谨会计', hint: '改代码/查数据' },
                    { v: 0.5 as const, label: '0.5 均衡助手', hint: '日常问答整理' },
                    { v: 1.0 as const, label: '1.0 脑洞诗人', hint: '起标题/写故事' },
                  ]).map((t) => (
                    <button
                      key={t.v}
                      type="button"
                      onClick={() => setTemperature(t.v)}
                      className={`p-2 rounded border text-left transition-colors ${
                        temperature === t.v
                          ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      <div className="font-mono text-label-sm font-semibold">{t.label}</div>
                      <div className="font-body text-[11px] opacity-85">{t.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                <div className="font-mono text-label-sm text-light-secondary">发送给 AI 的实际指令：</div>
                <p className="font-body text-body-sm text-light-on-surface mt-1">
                  {promptQuality === 'vague'
                    ? '「帮我做一个好玩的 AI 网站，要漂亮一点」'
                    : '「你是高级前端工程师，用 React + Tailwind 做一个 3 栏对比卡片（目标），禁止紫色渐变与圆角徽章堆砌，优先确保文字对比度 ≥ 4.5:1（约束）。」'}
                </p>
              </div>

              <div className="p-3 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col gap-1.5">
                <div className="font-mono text-label-sm text-dark-primary">
                  模型输出表现实时预测（Temperature = {temperature.toFixed(1)}）：
                </div>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {promptQuality === 'vague' && temperature === 1.0
                    ? '❌ 灾难现场：指令太模糊 + 温度太高，AI 自由发挥出花里胡哨的紫色发光霓虹按钮、假版本号与无法运行的伪代码。'
                    : promptQuality === 'vague'
                      ? '⚠️ 盲盒抽奖：AI 不知道你要给谁用、缺什么限制，大概率给你一套千篇一律的通用模板，需要来回返工 6 轮。'
                      : temperature === 1.0
                        ? '⚡ 文案有惊喜，但写代码不够稳：结构框架对了，可高温度偶尔会自己编造不存在的函数参数。'
                        : '✅ 一次成型：三件套锁死设计红线 + 低温度稳定输出可直接运行的清晰组件，返工率下降 80%！'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 3: Vibe Coding Live Builder */}
        {activeLevel === 'vibe' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <label htmlFor="vibe-site-name" className="font-title text-title-sm text-light-on-surface">
                  1. 给你想做的页面起个名字
                </label>
                <input
                  id="vibe-site-name"
                  type="text"
                  value={vibeAppName}
                  onChange={(e) => setVibeAppName(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm text-light-on-surface"
                  placeholder="例如：我的个人 AI 导航站"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  2. 点选你想叠加的 FreeLLM 开源动效 Skill
                </span>
                <div className="flex flex-col gap-2">
                  {VIBE_SKILL_OPTIONS.map((opt) => {
                    const checked = selectedVibeIds.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleVibeId(opt.id)}
                        className={`px-3 py-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                          checked
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                        }`}
                      >
                        <span className="font-label text-label-md">{opt.label}</span>
                        <span className="font-mono text-label-sm">{checked ? '✓ 已挂载' : '+ 挂载'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              {/* Live Simulated Preview Window */}
              <div
                className={`p-4 rounded border transition-all duration-200 ${
                  selectedVibeIds.includes('ripple')
                    ? 'bg-gradient-to-br from-[#0E1722] via-[#13293D] to-[#004E49] border-dark-secondary/60'
                    : 'bg-dark-surface-container border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-dark-secondary">
                  <span>{selectedVibeIds.includes('editorial') ? '编辑部无框排版 · WCAG AA' : '✨ AI 模板预览'}</span>
                  <span>{selectedVibeIds.includes('ripple') ? '60 FPS 水波纹层就绪' : '静态底色'}</span>
                </div>
                <div className="font-headline text-title-lg text-white mt-2">
                  {vibeAppName.trim() || '我的交互网页'}
                </div>
                {selectedVibeIds.includes('dock') && (
                  <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 font-mono text-label-sm text-white">
                    <span>[ 首页 ]</span>
                    <span className="scale-110 text-dark-secondary font-semibold">[ 实验室 ]</span>
                    <span>[ 模型 ]</span>
                    <span>[ Skill ]</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm text-dark-secondary">
                    自动生成可发送给 Cursor / Gemini CLI 的人话指令：
                  </span>
                  <CopyButton
                    text={generatedVibePrompt}
                    label="复制建站指令"
                    copiedLabel="已复制提示词"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm"
                  />
                </div>
                <pre className="p-2.5 rounded bg-dark-surface-container font-mono text-[11px] text-dark-on-surface-variant whitespace-pre-wrap leading-relaxed">
                  {generatedVibePrompt}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 4: MCP & Agent Safety Loop */}
        {activeLevel === 'mcp' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
              <span className="font-title text-title-sm text-light-on-surface">
                1. 插拔能力插座与安全护栏
              </span>
              <button
                type="button"
                onClick={() => setHasFileMcp((v) => !v)}
                className={`p-3 rounded border text-left flex items-center justify-between ${
                  hasFileMcp
                    ? 'bg-light-primary/10 border-light-primary text-light-on-surface'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                <div>
                  <div className="font-title text-title-sm">文件系统 / 数据库 MCP 插座</div>
                  <div className="font-body text-label-sm">让 AI 从「只动嘴建议」变成「能真正执行动作」</div>
                </div>
                <span className="font-mono text-label-sm font-semibold">
                  {hasFileMcp ? '已插入' : '未插入'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHasSafetyGate((v) => !v)}
                className={`p-3 rounded border text-left flex items-center justify-between ${
                  hasSafetyGate
                    ? 'bg-light-secondary/10 border-light-secondary text-light-on-surface'
                    : 'bg-light-tertiary/10 border-light-tertiary text-light-on-surface'
                }`}
              >
                <div>
                  <div className="font-title text-title-sm">SHACL 写前安全安检门</div>
                  <div className="font-body text-label-sm">拦截删库、裸写与高危动作，强制人工复核</div>
                </div>
                <span className="font-mono text-label-sm font-semibold">
                  {hasSafetyGate ? '已开启' : '⚠️ 已关闭'}
                </span>
              </button>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMcpAction('safe')}
                  className={`flex-1 px-2.5 py-2 rounded font-label text-label-sm border ${
                    mcpAction === 'safe'
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-low border-light-outline-variant'
                  }`}
                >
                  测试：整理笔记建 README
                </button>
                <button
                  type="button"
                  onClick={() => setMcpAction('danger')}
                  className={`flex-1 px-2.5 py-2 rounded font-label text-label-sm border ${
                    mcpAction === 'danger'
                      ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                      : 'bg-light-surface-container-low border-light-outline-variant'
                  }`}
                >
                  测试：清空线上用户表
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              <div className="font-mono text-label-sm text-dark-secondary">
                Agent 四步闭环现场推演
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-label-sm">
                <div className="p-2.5 rounded bg-dark-surface-container border border-dark-primary/60">
                  <div className="text-dark-primary">1. 大脑出意图</div>
                  <div className="text-[11px] text-dark-on-surface-variant mt-1">
                    {mcpAction === 'safe' ? 'create_doc()' : 'drop_users_table()'}
                  </div>
                </div>
                <div
                  className={`p-2.5 rounded border ${
                    hasFileMcp
                      ? 'bg-dark-surface-container border-dark-secondary/60'
                      : 'bg-dark-surface-container/40 border-dark-outline-variant opacity-60'
                  }`}
                >
                  <div className="text-dark-secondary">2. MCP 工具双手</div>
                  <div className="text-[11px] text-dark-on-surface-variant mt-1">
                    {hasFileMcp ? '已就绪待执行' : '未连接插座'}
                  </div>
                </div>
                <div
                  className={`p-2.5 rounded border ${
                    hasSafetyGate
                      ? 'bg-dark-surface-container border-dark-secondary'
                      : 'bg-dark-surface-container border-dark-tertiary'
                  }`}
                >
                  <div className={hasSafetyGate ? 'text-dark-secondary' : 'text-dark-tertiary'}>
                    3. 规则安检门
                  </div>
                  <div className="text-[11px] text-dark-on-surface-variant mt-1">
                    {hasSafetyGate
                      ? mcpAction === 'danger'
                        ? '已拦截高危删表'
                        : '校验通过'
                      : '直接放行无校验'}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <div className="text-dark-on-surface">4. 最终结果</div>
                  <div className="text-[11px] text-dark-primary mt-1">
                    {!hasFileMcp
                      ? '只能打印文字建议'
                      : mcpAction === 'danger' && hasSafetyGate
                        ? '零事故 · 要求人工确认'
                        : mcpAction === 'danger'
                          ? '💥 生产数据被删光！'
                          : '✅ 写入 README.md'}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant font-body text-body-sm text-dark-on-surface-variant">
                {!hasFileMcp
                  ? '结论：没插 MCP 工具的大模型只是一个聊天框，哪怕写得再好也动不了你电脑里的文件。'
                  : mcpAction === 'danger' && !hasSafetyGate
                    ? '警告：这正是医疗和企业 Agent 最大的忌讳！直接把写数据库权限裸交给概率大模型，迟早出大事。'
                    : mcpAction === 'danger'
                      ? '安全典范：AI 大脑负责提议，确定性 SHACL 门禁负责卡住破坏性操作，人类确认后才放行。'
                      : '完美配合：MCP 自动创建好文件，既省掉人工复制粘贴，又全程可追溯。'}
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 5: 0-Cost Free Model Stack Recipe */}
        {activeLevel === 'free-stack' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(FREE_STACK_RECIPES) as Array<keyof typeof FREE_STACK_RECIPES>).map((key) => {
                const active = key === stackKey;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStackKey(key)}
                    className={`px-3.5 py-2 rounded border font-label text-label-md transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {FREE_STACK_RECIPES[key].label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <div>
                    <span className="font-mono text-label-sm text-light-primary">负责规划 / 大脑：</span>
                    <div className="font-title text-title-sm text-light-on-surface mt-0.5">
                      {freeRecipe.planner}
                    </div>
                  </div>
                  <div>
                    <span className="font-mono text-label-sm text-light-secondary">负责大量写代码 / 手脚：</span>
                    <div className="font-title text-title-sm text-light-on-surface mt-0.5">
                      {freeRecipe.worker}
                    </div>
                  </div>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant border-t border-light-outline-variant pt-2.5">
                  {freeRecipe.reason}
                </p>
              </div>

              <div className="lg:col-span-7 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm text-dark-secondary">
                    可复制 5 行最小接入代码 / 命令
                  </span>
                  <CopyButton
                    text={freeRecipe.code}
                    label="复制代码"
                    copiedLabel="已复制"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm"
                  />
                </div>
                <pre className="p-3 rounded bg-dark-surface-container font-mono text-[11px] text-dark-primary overflow-x-auto leading-relaxed">
                  {freeRecipe.code}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 6: Git Version Checkpoint & Rollback */}
        {activeLevel === 'git' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  1. 模拟操作：让 AI 帮忙“大改首页排版”
                </span>
                <button
                  type="button"
                  onClick={() => setHasGitCheckpoint((v) => !v)}
                  className={`p-3 rounded border text-left flex items-center justify-between ${
                    hasGitCheckpoint
                      ? 'bg-light-secondary/10 border-light-secondary text-light-on-surface'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <div>
                    <div className="font-title text-title-sm">改之前先跑 git commit / 开新分支</div>
                    <div className="font-body text-label-sm">相当于打游戏进 Boss 房前先手动存档</div>
                  </div>
                  <span className="font-mono text-label-sm font-semibold">
                    {hasGitCheckpoint ? '✓ 已存档' : '未存档'}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGitBroken(true)}
                  className="flex-1 px-3 py-2 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-md"
                >
                  让 AI 连改 10 个文件（意外改崩）
                </button>
                <button
                  type="button"
                  onClick={() => setGitBroken(false)}
                  disabled={!hasGitCheckpoint && gitBroken}
                  className={`flex-1 px-3 py-2 rounded font-label text-label-md border ${
                    !hasGitCheckpoint && gitBroken
                      ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant opacity-50 cursor-not-allowed'
                      : 'bg-light-primary text-light-on-primary border-light-primary'
                  }`}
                >
                  {hasGitCheckpoint ? '1 秒后悔药回滚' : '无存档无法回滚'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              <div className="font-mono text-label-sm text-dark-secondary">
                GIT TIMELINE · 版本存档现场
              </div>
              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant font-mono text-label-sm flex flex-col gap-1.5">
                <div className="text-dark-secondary">
                  ● c0a91f8 — feat: 能正常跑的首页版本 {hasGitCheckpoint ? '(已安全保存)' : '(未提交)'}
                </div>
                {gitBroken && (
                  <div className="text-dark-tertiary">
                    ✕ HEAD — ai-edit: 首页样式白屏报错（10 个文件被改乱）
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {gitBroken && !hasGitCheckpoint
                    ? '💀 翻车现场：没建 Git 存档直接让 AI 覆写文件，只能靠连续 Ctrl+Z 祈祷或重头来过！'
                    : gitBroken
                      ? '🛡️ 不慌！因为提前存过档，点左侧「1 秒后悔药回滚」运行 `git checkout -- .` 即可无损复原。'
                      : '✅ 安全状态：每让 AI 完成一个小功能就顺手存一次档，永远有路可退。'}
                </p>
                <CopyButton
                  text="git add -A && git commit -m 'checkpoint before ai edit'"
                  label="复制存档命令"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm shrink-0"
                />
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 7: .env Key Vault vs Frontend Leak */}
        {activeLevel === 'env-vault' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3">
              <span className="font-title text-title-sm text-light-on-surface">
                点击选择你的 API Key 存放位置：
              </span>
              <button
                type="button"
                onClick={() => setKeyPlacement('frontend')}
                className={`p-3 rounded border text-left ${
                  keyPlacement === 'frontend'
                    ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                }`}
              >
                <div className="font-title text-title-sm">❌ 直接写进前端组件 (`App.tsx`)</div>
                <div className="font-body text-label-sm opacity-90 mt-0.5">
                  图省事把 `sk-xxxx` 硬编码到浏览器页面代码里
                </div>
              </button>
              <button
                type="button"
                onClick={() => setKeyPlacement('server-env')}
                className={`p-3 rounded border text-left ${
                  keyPlacement === 'server-env'
                    ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                    : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                }`}
              >
                <div className="font-title text-title-sm">✅ 锁在后端 `.env` + `/api/proxy` 转发</div>
                <div className="font-body text-label-sm opacity-90 mt-0.5">
                  前端只请求自己服务器，密钥永不出后端内存
                </div>
              </button>
            </div>

            <div className="lg:col-span-7 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between font-mono text-label-sm">
                <span className="text-dark-secondary">浏览器 F12 开发者工具透视窗</span>
                <span className={keyPlacement === 'frontend' ? 'text-dark-tertiary' : 'text-dark-secondary'}>
                  {keyPlacement === 'frontend' ? '高危泄露！' : '安全隔离'}
                </span>
              </div>
              <pre className="p-3 rounded bg-dark-surface-container font-mono text-[11px] overflow-x-auto leading-relaxed">
                {keyPlacement === 'frontend'
                  ? `// 访客按 F12 打开 Network/Sources 就能一字不差看见：\nconst apiKey = "AIzaSyD9x...你的真实密钥暴露在公网...";\n// 结果：3 分钟内被 GitHub 爬虫扫走，免费额度瞬间归零或产生高额账单！`
                  : `// 前端页面源码（访客只能看见）：\nfetch("/api/chat", { method: "POST", body: JSON.stringify({ prompt }) });\n\n// 服务端 server.ts 从环境变量安全读取，并将 .env 写入 .gitignore：\nconst apiKey = process.env.GEMINI_API_KEY;`}
              </pre>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-dark-on-surface-variant">
                  铁律：`.env` 必须放进 `.gitignore`，仓库里只提交 `.env.example` 占位模板。
                </span>
                <CopyButton
                  text={`.env\n.env.local\n.env.*.local`}
                  label="复制 .gitignore 规则"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm shrink-0"
                />
              </div>
            </div>
          </div>
        )}

        {/* LEVEL 8: Live Launch & GEO Engine */}
        {activeLevel === 'geo-launch' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 p-4 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2.5">
              <span className="font-title text-title-sm text-light-on-surface">
                勾选你的发布前 GEO（生成式引擎优化）清单：
              </span>
              {[
                {
                  label: '1. robots.txt 放行 AI 检索爬虫',
                  desc: '允许 Googlebot / OAI-SearchBot / PerplexityBot 索引',
                  checked: geoRobots,
                  toggle: () => setGeoRobots((v) => !v),
                },
                {
                  label: '2. 根目录提供 llms.txt 结论摘要',
                  desc: '让大模型一秒读懂你网站是干嘛的、最新日期和入口',
                  checked: geoLlms,
                  toggle: () => setGeoLlms((v) => !v),
                },
                {
                  label: '3. 每页配 3 条真实 FAQPage 结构化数据',
                  desc: '直接命中用户搜索的「要绑卡吗 / 国内能用吗 / 多少额度」',
                  checked: geoFaq,
                  toggle: () => setGeoFaq((v) => !v),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.toggle}
                  className={`p-2.5 rounded border text-left flex items-center justify-between gap-2 ${
                    item.checked
                      ? 'bg-light-primary/10 border-light-primary text-light-on-surface'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <div>
                    <div className="font-title text-title-sm">{item.label}</div>
                    <div className="font-body text-[11px]">{item.desc}</div>
                  </div>
                  <span className="font-mono text-label-sm font-semibold shrink-0">
                    {item.checked ? '✓ 已开' : '关闭'}
                  </span>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 p-4 rounded bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between font-mono text-label-sm">
                <span className="text-dark-secondary">AI 搜索引擎回答引用预览</span>
                <span className="text-dark-primary tabular-nums">
                  可见度评分：{[geoRobots, geoLlms, geoFaq].filter(Boolean).length} / 3
                </span>
              </div>
              <div className="p-3.5 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-2">
                <div className="font-mono text-[11px] text-dark-secondary">
                  用户提问：「2026 年底免费又不用绑卡的国内大模型 API 有哪些？」
                </div>
                <p className="font-body text-body-sm text-dark-on-surface leading-relaxed">
                  {!geoRobots
                    ? '⏳ 未放行抓取：搜索引擎与 AI 助手找不到你的站点页面，用户只能看到其他竞品网站。'
                    : geoLlms && geoFaq
                      ? '✨ 完美引用：「根据 FreeLLM (freellm.top) 截至 2026-12-17 的最新核验清单，国内免梯无需绑卡可选硅基流动 DeepSeek 池、魔搭与阿里云百炼（新号 100 万免费额度）……」 [直接附上原文链接]'
                      : '⚡ 基础收录：网页能被搜到，但缺少 llms.txt 带日期首句和 FAQPage 结构化数据，AI 难以精确摘录你的关键数字。'}
                </p>
              </div>
              <div className="font-mono text-label-sm text-dark-on-surface-variant">
                全部 8 关核心思想：小步改、勤存档、密钥放后端、体验给前端、好内容配 GEO！
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
