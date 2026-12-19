import React, { useState } from 'react';
import {
  FREE_VPS_DEPLOY_STEPS,
  FREE_VPS_GUIDE,
  GITHUB_UPLOAD_STEPS,
  type RecipeDeployId,
  type WizardStepItem,
} from '../utils/siteRecipe';

function CopyCmdBox({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-2 rounded bg-[#0B111A] border border-dark-outline-variant/60 p-2.5 flex items-start justify-between gap-2">
      <pre className="font-mono text-[11px] leading-relaxed text-dark-primary overflow-x-auto whitespace-pre-wrap break-all flex-1">
        {cmd}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-label text-[11px] whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
          {copied ? 'check' : 'content_copy'}
        </span>
        <span>{copied ? '已复制' : '复制'}</span>
      </button>
    </div>
  );
}

function InteractiveStepList({
  steps,
  completedIds,
  onToggleStep,
}: {
  steps: WizardStepItem[];
  completedIds: string[];
  onToggleStep: (stepId: string) => void;
}) {
  const doneCount = steps.filter((s) => completedIds.includes(s.id)).length;
  const pct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          傻瓜进度（点击勾选你做完的步骤）
        </span>
        <span className="font-mono text-[11px] text-light-primary tabular-nums">
          {doneCount} / {steps.length} · {pct}%
        </span>
      </div>
      <div className="w-full h-1.5 rounded-sm bg-light-surface-container-low overflow-hidden">
        <div
          className="h-full bg-light-primary transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-col gap-2.5">
        {steps.map((step) => {
          const done = completedIds.includes(step.id);
          return (
            <div
              key={step.id}
              className={`rounded-md border p-3 transition-colors ${
                done
                  ? 'border-light-secondary/50 bg-light-secondary-container/20'
                  : 'border-light-outline-variant bg-light-surface-container-lowest'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  aria-pressed={done}
                  aria-label={`标记完成：${step.title}`}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-light-secondary border-light-secondary text-white'
                      : 'border-light-outline-variant bg-white text-transparent hover:border-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-title text-title-sm ${
                      done ? 'line-through text-light-on-surface-variant' : 'text-light-on-surface'
                    }`}
                  >
                    {step.title}
                  </div>
                  <p className="font-body text-label-md text-light-on-surface-variant mt-0.5 leading-relaxed">
                    {step.desc}
                  </p>
                  {step.cmd && <CopyCmdBox cmd={step.cmd} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PublishWizardPanel({
  deployId,
  completedSteps,
  onToggleStep,
}: {
  deployId: RecipeDeployId;
  completedSteps: string[];
  onToggleStep: (stepId: string) => void;
}) {
  const [wizardTab, setWizardTab] = useState<'github' | 'free-vps'>(
    deployId === 'free-vps' || deployId === 'vps-caddy' ? 'free-vps' : 'github'
  );

  return (
    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low/50 p-4 flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/80">
        <div>
          <div className="font-title text-title-sm text-light-on-surface">
            交互式傻瓜上线向导（附一键复制命令）
          </div>
          <div className="font-body text-[12px] text-light-on-surface-variant">
            不会敲命令也没关系，照着顺序复制粘贴就能把网站变成人人可打开的网址。
          </div>
        </div>
        <div
          role="tablist"
          aria-label="切换上线教程向导"
          className="flex items-center gap-1 p-0.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
        >
          <button
            type="button"
            role="tab"
            aria-selected={wizardTab === 'github'}
            onClick={() => setWizardTab('github')}
            className={`px-2.5 py-1 rounded text-label-sm font-label whitespace-nowrap shrink-0 transition-colors ${
              wizardTab === 'github'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            GitHub 上传发布静态站
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={wizardTab === 'free-vps'}
            onClick={() => setWizardTab('free-vps')}
            className={`px-2.5 py-1 rounded text-label-sm font-label whitespace-nowrap shrink-0 transition-colors ${
              wizardTab === 'free-vps'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            找真正免费 VPS & 部署
          </button>
        </div>
      </div>

      {wizardTab === 'github' ? (
        <InteractiveStepList
          steps={GITHUB_UPLOAD_STEPS}
          completedIds={completedSteps}
          onToggleStep={onToggleStep}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {/* Honest 2026 Free VPS Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {FREE_VPS_GUIDE.map((item) => {
              const forever = item.tierType === '永久免费';
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-sm text-light-on-surface truncate">
                        {item.name}
                      </span>
                      <span
                        className={`font-mono text-[11px] shrink-0 whitespace-nowrap ${
                          forever ? 'text-light-secondary font-semibold' : 'text-light-error'
                        }`}
                      >
                        {item.tierType}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-light-primary">{item.specs}</div>
                    <div className="font-body text-[12px] text-light-on-surface-variant">
                      <strong className="text-light-on-surface">优势：</strong>
                      {item.pros}
                    </div>
                    <div className="font-body text-[12px] text-light-on-surface-variant">
                      <strong className="text-light-error">避坑：</strong>
                      {item.pitfalls}
                    </div>
                  </div>
                  <div className="pt-1.5 border-t border-light-outline-variant/60 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-body text-light-on-surface-variant truncate">
                      {item.cardReq}
                    </span>
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-light-primary hover:underline whitespace-nowrap shrink-0"
                    >
                      官网 ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <InteractiveStepList
            steps={FREE_VPS_DEPLOY_STEPS}
            completedIds={completedSteps}
            onToggleStep={onToggleStep}
          />
        </div>
      )}
    </div>
  );
}
