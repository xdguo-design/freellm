import React from 'react';
import {
  Bot,
  Cloud,
  Code2,
  Cpu,
  Globe,
  Layers,
  Search,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';

export interface ProviderBrandMeta {
  id: string;
  label: string;
  bg: string;
  fg: string;
  border: string;
}

type MatchRule = {
  id: string;
  label: string;
  keywords: string[];
  bg: string;
  fg: string;
  border: string;
};

const BRAND_RULES: MatchRule[] = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    keywords: ['gemini', 'google ai studio', 'antigravity', 'google'],
    bg: 'bg-[#EEF4FF]',
    fg: 'text-[#1A73E8]',
    border: 'border-[#C8DCFF]',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    keywords: ['deepseek'],
    bg: 'bg-[#EDF3FF]',
    fg: 'text-[#2554D7]',
    border: 'border-[#C9D8FF]',
  },
  {
    id: 'qwen',
    label: 'Qwen / 阿里云百炼',
    keywords: ['qwen', 'aliyun', 'dashscope', 'bailian', '百炼', '通义', 'alibaba'],
    bg: 'bg-[#F3F0FF]',
    fg: 'text-[#5B41E5]',
    border: 'border-[#D8D0FF]',
  },
  {
    id: 'zhipu',
    label: '智谱 GLM',
    keywords: ['zhipu', 'glm', 'bigmodel', 'autoclaw', 'z.ai', '智谱'],
    bg: 'bg-[#ECF7F6]',
    fg: 'text-[#006A63]',
    border: 'border-[#BCE5E0]',
  },
  {
    id: 'claude',
    label: 'Anthropic Claude',
    keywords: ['claude', 'anthropic'],
    bg: 'bg-[#FDF1EB]',
    fg: 'text-[#B54E2A]',
    border: 'border-[#F2CEBD]',
  },
  {
    id: 'siliconflow',
    label: '硅基流动',
    keywords: ['siliconflow', '硅基流动'],
    bg: 'bg-[#F1EEFF]',
    fg: 'text-[#6D28D9]',
    border: 'border-[#D6CCFF]',
  },
  {
    id: 'intern',
    label: '书生 InternLM',
    keywords: ['intern', 'inkstone', '书生', '端砚', 'shanghai ai'],
    bg: 'bg-[#EBF4FA]',
    fg: 'text-[#0E5E8A]',
    border: 'border-[#C2DDF0]',
  },
  {
    id: 'groq',
    label: 'Groq LPU',
    keywords: ['groq'],
    bg: 'bg-[#FFF1EC]',
    fg: 'text-[#D94A1F]',
    border: 'border-[#FAD0C2]',
  },
  {
    id: 'llama',
    label: 'Meta Llama',
    keywords: ['llama', 'meta'],
    bg: 'bg-[#ECF3FF]',
    fg: 'text-[#0668E1]',
    border: 'border-[#C2DAFF]',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    keywords: ['openrouter'],
    bg: 'bg-[#F1F5F9]',
    fg: 'text-[#1E293B]',
    border: 'border-[#CBD5E1]',
  },
  {
    id: 'cloudflare',
    label: 'Cloudflare',
    keywords: ['cloudflare', 'workers ai'],
    bg: 'bg-[#FFF4EB]',
    fg: 'text-[#D95D00]',
    border: 'border-[#FBD3B3]',
  },
  {
    id: 'nvidia',
    label: 'NVIDIA NIM',
    keywords: ['nvidia', 'nim'],
    bg: 'bg-[#EFF8E9]',
    fg: 'text-[#4D8B00]',
    border: 'border-[#CBE6B8]',
  },
  {
    id: 'github',
    label: 'GitHub Copilot',
    keywords: ['github', 'copilot'],
    bg: 'bg-[#F1F5F9]',
    fg: 'text-[#0F172A]',
    border: 'border-[#CBD5E1]',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    keywords: ['cursor'],
    bg: 'bg-[#F3F4F6]',
    fg: 'text-[#111827]',
    border: 'border-[#D1D5DB]',
  },
  {
    id: 'trae',
    label: 'Trae IDE',
    keywords: ['trae'],
    bg: 'bg-[#E9F9F5]',
    fg: 'text-[#007D68]',
    border: 'border-[#B4EADF]',
  },
  {
    id: 'mistral',
    label: 'Mistral AI',
    keywords: ['mistral'],
    bg: 'bg-[#FFF5EB]',
    fg: 'text-[#C2410C]',
    border: 'border-[#FED7AA]',
  },
  {
    id: 'huggingface',
    label: 'Hugging Face',
    keywords: ['hugging face', 'huggingface', 'hf-inference'],
    bg: 'bg-[#FEF8E6]',
    fg: 'text-[#A16207]',
    border: 'border-[#FDE68A]',
  },
  {
    id: 'modelscope',
    label: '魔搭 ModelScope',
    keywords: ['modelscope', '魔搭'],
    bg: 'bg-[#F3F0FF]',
    fg: 'text-[#624CF5]',
    border: 'border-[#D8D0FF]',
  },
  {
    id: 'aws',
    label: 'Amazon Q / AWS',
    keywords: ['amazon', 'aws'],
    bg: 'bg-[#FFF7EB]',
    fg: 'text-[#B45309]',
    border: 'border-[#FDE68A]',
  },
  {
    id: 'huawei',
    label: '华为云 CodeArts',
    keywords: ['huawei', 'codearts', '华为'],
    bg: 'bg-[#FEEFEF]',
    fg: 'text-[#C01E26]',
    border: 'border-[#F8C6C8]',
  },
  {
    id: 'baidu',
    label: '百度 Comate',
    keywords: ['baidu', 'comate', '百度'],
    bg: 'bg-[#EEF2FF]',
    fg: 'text-[#2932E1]',
    border: 'border-[#C7D2FE]',
  },
  {
    id: 'tencent',
    label: '腾讯 CodeBuddy',
    keywords: ['codebuddy', 'workbuddy', 'tencent', '腾讯'],
    bg: 'bg-[#ECF6FF]',
    fg: 'text-[#0052D9]',
    border: 'border-[#BDD8FF]',
  },
  {
    id: 'jd',
    label: '京东 JoyCode',
    keywords: ['joycode', 'jd', '京东'],
    bg: 'bg-[#FEEFEF]',
    fg: 'text-[#C81623]',
    border: 'border-[#F6C8CB]',
  },
  {
    id: 'amd',
    label: 'AMD Radeon',
    keywords: ['amd', 'radeon'],
    bg: 'bg-[#FDEFEF]',
    fg: 'text-[#B91C1C]',
    border: 'border-[#F8C6C6]',
  },
  {
    id: 'baichuan',
    label: '百川智能',
    keywords: ['baichuan', '百川'],
    bg: 'bg-[#FFF3EC]',
    fg: 'text-[#C2410C]',
    border: 'border-[#FBD0B6]',
  },
  {
    id: 'iflytek',
    label: '科大讯飞',
    keywords: ['iflytek', 'astudio', 'xfyun', '讯飞'],
    bg: 'bg-[#ECF4FF]',
    fg: 'text-[#1E40AF]',
    border: 'border-[#C3D8FF]',
  },
  {
    id: 'search',
    label: 'Search / Web API',
    keywords: ['tavily', 'exa', 'firecrawl', 'keenable', 'you.com', 'search'],
    bg: 'bg-[#ECFEFF]',
    fg: 'text-[#0E7490]',
    border: 'border-[#A5F3FC]',
  },
  {
    id: 'opencode',
    label: 'OpenCode / Agent',
    keywords: ['opencode', 'cnb', 'manus', 'stepfun', 'unisound', 'agnes', 'requesty', 'orca'],
    bg: 'bg-[#F4F3FF]',
    fg: 'text-[#4338CA]',
    border: 'border-[#C7D2FE]',
  },
];

const DEFAULT_RULE: MatchRule = {
  id: 'generic',
  label: 'AI 模型',
  keywords: [],
  bg: 'bg-[#F2F4F6]',
  fg: 'text-[#334155]',
  border: 'border-[#D5D8E0]',
};

export function resolveProviderBrand(nameOrHint: string): ProviderBrandMeta {
  const hay = (nameOrHint || '').toLowerCase();
  const matched = BRAND_RULES.find((r) => r.keywords.some((kw) => hay.includes(kw))) || DEFAULT_RULE;
  return {
    id: matched.id,
    label: matched.label,
    bg: matched.bg,
    fg: matched.fg,
    border: matched.border,
  };
}

function BrandGlyph({ id, className }: { id: string; className: string }) {
  switch (id) {
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2c.6 5.1 4.9 9.4 10 10-5.1.6-9.4 4.9-10 10-.6-5.1-4.9-9.4-10-10 5.1-.6 9.4-4.9 10-10Z" />
        </svg>
      );
    case 'deepseek':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 14.5c2.2-5.2 6.8-7.5 11.4-6.3 2.7.7 4.9 2.3 6.6 4.8-1.9 4.5-6.1 6.5-10.7 5.5-2.6-.6-4.7-2-6.1-3.9Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M16.5 9.2c1.2-1.8 2.8-2.9 4.5-3.2" />
          <circle cx="9.2" cy="12" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'qwen':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" fill="currentColor" fillOpacity="0.14" />
          <polygon points="12,6.8 16.5,9.4 16.5,14.6 12,17.2 7.5,14.6 7.5,9.4" />
        </svg>
      );
    case 'zhipu':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 6h14L5 18h14" />
          <circle cx="19" cy="6" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
          <path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2" />
        </svg>
      );
    case 'siliconflow':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M3 9c2.5-3.2 5.5-3.2 8 0s5.5 3.2 10 0" />
          <path d="M3 15c2.5-3.2 5.5-3.2 8 0s5.5 3.2 10 0" />
        </svg>
      );
    case 'intern':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12l8-6 8 6-8 6-8-6Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 16l8 5 8-5" />
        </svg>
      );
    case 'groq':
      return <Zap className={className} strokeWidth={2.2} aria-hidden="true" />;
    case 'llama':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8.5 16.5c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5c2.7 0 4.3 9 7 9 2.5 0 4.5-2 4.5-4.5s-2-4.5-4.5-4.5c-2.7 0-4.3 9-7 9Z" />
        </svg>
      );
    case 'openrouter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12h6l5-6h5M10 12l5 6h5M17.5 4l2.5 2-2.5 2M17.5 16l2.5 2-2.5 2" />
        </svg>
      );
    case 'cloudflare':
      return <Cloud className={className} strokeWidth={2} aria-hidden="true" />;
    case 'nvidia':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12s3.8-6 9-6 9 6 9 6-3.8 6-9 6-9-6-9-6Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'github':
    case 'cursor':
    case 'trae':
    case 'huawei':
    case 'baidu':
    case 'tencent':
    case 'jd':
    case 'aws':
      return <Code2 className={className} strokeWidth={2} aria-hidden="true" />;
    case 'search':
      return <Search className={className} strokeWidth={2} aria-hidden="true" />;
    case 'modelscope':
      return <Layers className={className} strokeWidth={2} aria-hidden="true" />;
    case 'opencode':
      return <Terminal className={className} strokeWidth={2} aria-hidden="true" />;
    case 'mistral':
    case 'huggingface':
      return <Sparkles className={className} strokeWidth={2} aria-hidden="true" />;
    case 'amd':
    case 'baichuan':
    case 'iflytek':
      return <Cpu className={className} strokeWidth={2} aria-hidden="true" />;
    case 'generic':
      return <Bot className={className} strokeWidth={2} aria-hidden="true" />;
    default:
      return <Globe className={className} strokeWidth={2} aria-hidden="true" />;
  }
}

export function ModelProviderIcon({
  name,
  size = 'md',
  className = '',
  title,
}: {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}) {
  const brand = resolveProviderBrand(name);
  const boxCls =
    size === 'xs'
      ? 'w-5 h-5 rounded-md'
      : size === 'sm'
      ? 'w-7 h-7 rounded-md'
      : size === 'lg'
      ? 'w-11 h-11 rounded-xl'
      : 'w-9 h-9 rounded-lg';
  const iconCls =
    size === 'xs'
      ? 'w-3 h-3'
      : size === 'sm'
      ? 'w-4 h-4'
      : size === 'lg'
      ? 'w-5.5 h-5.5'
      : 'w-4.5 h-4.5';

  return (
    <span
      title={title || brand.label}
      className={`inline-flex items-center justify-center shrink-0 border ${brand.bg} ${brand.fg} ${brand.border} ${boxCls} ${className}`}
    >
      <BrandGlyph id={brand.id} className={iconCls} />
    </span>
  );
}
