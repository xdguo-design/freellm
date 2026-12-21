import React from 'react';
import type { OwnProductIconKind } from './OwnProductCover';

/**
 * 自研产品真实页面复刻封面：按 2026-12-21 实地打开的真实界面
 * （菜单、标题、表格列、按钮原文）等比缩小复刻，患者姓名已脱敏。
 * 不是 AI 插画，点开详情的大图同理。
 */

function LyraReal({ large }: { large: boolean }) {
  const t = large ? 'text-[13px]' : 'text-[9px]';
  const s = large ? 'text-[11px]' : 'text-[7.5px]';
  return (
    <div className="flex w-full h-full bg-[#F7F8FA] text-slate-800">
      <aside className="w-[24%] shrink-0 bg-white border-r border-slate-200 px-[3%] py-[4%] flex flex-col gap-[6%]">
        <div className={`font-bold tracking-wide ${t}`}>LYRA <span className="text-slate-400 font-medium">私有云工作台</span></div>
        <div className={`rounded-lg bg-slate-900 text-white text-center py-[6%] ${s}`}>＋ 新建任务</div>
        {['Agent', '资料库', '创作', '自动化', '••• 更多'].map((m) => (
          <div key={m} className={`px-[6%] py-[3%] rounded-md text-slate-600 ${s}`}>{m}</div>
        ))}
        <div className={`mt-auto text-slate-400 ${s}`}>项目 · freellm / ehr</div>
      </aside>
      <main className="flex-1 px-[5%] py-[4%] flex flex-col">
        <div className={`flex items-center gap-2 text-slate-500 ${s}`}>
          <span>LYRA SPACE &gt; 工作台</span>
          <span className="ml-auto inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />主 Agent 已连接 · 私有云</span>
        </div>
        <div className={`mt-[9%] text-center font-semibold text-slate-900 ${large ? 'text-[22px]' : 'text-[13px]'}`}>
          让 PD-交付团队 帮你推进一件事
        </div>
        <div className={`mt-[2%] text-center text-slate-500 ${s}`}>描述目标、贴代码或丢链接都行，复杂任务会被拆成步骤</div>
        <div className="mt-[5%] flex flex-wrap justify-center gap-1.5">
          {['梳理项目待办', '整理成一份报告', '读代码并解释', '总结进展与风险'].map((c) => (
            <span key={c} className={`rounded-full border border-slate-200 bg-white px-2 py-1 text-slate-600 ${s}`}>{c}</span>
          ))}
        </div>
        <div className="mt-auto rounded-2xl border border-slate-200 bg-white p-[3%] shadow-sm">
          <div className={`text-slate-400 ${s}`}>给主 Agent 一个任务，或者聊聊你的想法…</div>
          <div className={`mt-[3%] flex items-center gap-2 text-slate-500 ${s}`}>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5">PD-交付团队</span>
            <span className="rounded-md bg-teal-50 text-teal-700 px-1.5 py-0.5">ModelScope / Qwen3.5-27B</span>
            <span className="ml-auto rounded-full bg-slate-900 text-white px-2 py-0.5">发送</span>
          </div>
        </div>
      </main>
    </div>
  );
}

function EhrReal({ large }: { large: boolean }) {
  const t = large ? 'text-[13px]' : 'text-[9px]';
  const s = large ? 'text-[11px]' : 'text-[7.5px]';
  return (
    <div className="flex w-full h-full text-white" style={{ background: 'linear-gradient(120deg,#0B4F6C 0%,#0E7C86 55%,#12A594 100%)' }}>
      <section className="w-[58%] px-[5%] py-[5%] flex flex-col">
        <div className={`font-bold ${large ? 'text-[24px]' : 'text-[14px]'}`}>HIS 医院信息系统</div>
        <div className={`mt-[1%] text-white/80 ${t}`}>全院业务一体化工作台</div>
        <div className="mt-[7%] grid grid-cols-1 gap-[6%]">
          {[
            ['门诊与临床', '挂号分诊 · 门诊输液 · 医生站 · 临床工作台 · 患者主索引'],
            ['住院与药事', '住院登记 · 床位预约 · 医嘱闭环 · 药房审方发药'],
            ['权限与治理', '组织机构 · 角色 · 数据权限 · 留痕'],
          ].map(([h, b]) => (
            <div key={h} className="rounded-xl bg-white/12 border border-white/20 px-[4%] py-[3.5%] backdrop-blur-sm">
              <div className={`font-semibold ${t}`}>{h}</div>
              <div className={`text-white/75 mt-[1%] ${s}`}>{b}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="flex-1 flex items-center justify-center pr-[5%]">
        <div className="w-full rounded-2xl bg-white text-slate-800 p-[7%] shadow-xl">
          <div className={`font-semibold ${large ? 'text-[18px]' : 'text-[11px]'}`}>欢迎登录</div>
          <div className={`mt-[8%] rounded-lg border border-slate-200 px-[5%] py-[5%] text-slate-400 ${s}`}>请输入账号（如工号）</div>
          <div className={`mt-[5%] rounded-lg border border-slate-200 px-[5%] py-[5%] text-slate-400 ${s}`}>请输入密码</div>
          <div className={`mt-[5%] flex justify-between text-slate-500 ${s}`}><span>☑ 记住我</span><span>忘记密码？</span></div>
          <div className={`mt-[7%] rounded-lg bg-[#0E7C86] text-white text-center py-[5%] font-semibold ${t}`}>登 录</div>
        </div>
      </section>
    </div>
  );
}

function AppointmentReal({ large }: { large: boolean }) {
  const t = large ? 'text-[13px]' : 'text-[9px]';
  const s = large ? 'text-[11px]' : 'text-[7.5px]';
  const rows: Array<[string, string, string, string, string]> = [
    ['医技检查', '王*顺', '胸部CT平扫复查', '08:00-08:30', '待护士核对'],
    ['住院床位', '吴*华', '呼吸内科一病区', '拟入院', '待预留'],
    ['住院床位', '钱*芬', '心血管内科病区', '拟入院', '待预留'],
    ['住院床位', '周*军', '心血管内科 CCU-05', '已预留', '已预留'],
  ];
  return (
    <div className="flex w-full h-full bg-[#F5F7FA] text-slate-800">
      <aside className="w-[25%] shrink-0 bg-[#14213D] text-slate-300 px-[3%] py-[4%] flex flex-col gap-[4%]">
        <div className={`text-white font-bold ${t}`}>统一预约平台</div>
        {['统一预约中心', '医技集中预约工作站', '医技排班管理台', '医技二次分诊台', '住院床位预约', '陪诊预约与派单', '患者黑名单管理'].map((m, i) => (
          <div key={m} className={`px-[6%] py-[3%] rounded-md ${s} ${i === 0 ? 'bg-white/15 text-white' : ''}`}>{m}</div>
        ))}
        <div className={`mt-auto text-slate-400 ${s}`}>● 本地演示模式</div>
      </aside>
      <main className="flex-1 px-[4%] py-[4%]">
        <div className="flex items-center gap-2">
          <span className={`font-semibold text-slate-900 ${large ? 'text-[18px]' : 'text-[11px]'}`}>统一预约中心</span>
          <span className={`ml-auto rounded-lg bg-emerald-600 text-white px-2 py-1 ${s}`}>＋ 内部锁号 / 插队登记</span>
        </div>
        <div className={`mt-[3%] text-slate-500 ${s}`}>医技、床位、陪诊预约统一在此查看与处理</div>
        <div className="mt-[4%] flex gap-1.5">
          {['全部 (4)', '医技检查 (1)', '住院床位 (3)'].map((c, i) => (
            <span key={c} className={`rounded-full px-2 py-0.5 ${s} ${i === 0 ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{c}</span>
          ))}
        </div>
        <div className="mt-[4%] rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className={`grid grid-cols-5 gap-1 px-[3%] py-[2.5%] bg-slate-50 text-slate-500 font-medium ${s}`}>
            <span>预约域</span><span>患者</span><span>预约内容</span><span>预约时间</span><span>状态</span>
          </div>
          {rows.map((r) => (
            <div key={r[1]} className={`grid grid-cols-5 gap-1 px-[3%] py-[2.8%] border-t border-slate-100 ${s}`}>
              <span>{r[0]}</span><span>{r[1]}</span><span className="truncate">{r[2]}</span><span>{r[3]}</span>
              <span><span className="rounded-full bg-amber-50 text-amber-700 px-1.5 py-0.5">{r[4]}</span></span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function IhReal({ large }: { large: boolean }) {
  const t = large ? 'text-[13px]' : 'text-[9px]';
  const s = large ? 'text-[11px]' : 'text-[7.5px]';
  return (
    <div className="flex flex-col w-full h-full bg-[#F4F9FC] text-slate-800">
      <div className={`flex items-center gap-[3%] px-[4%] py-[2.5%] bg-white border-b border-slate-200 ${s}`}>
        <span className={`font-bold text-sky-700 ${t}`}>云杉互联网医院</span>
        {['门诊首页', '智能预问诊', '科室介绍', '专家医生', '预约挂号', '我的看诊', '陪诊服务', '就医记录'].map((m, i) => (
          <span key={m} className={i === 0 ? 'text-sky-700 font-semibold' : 'text-slate-500'}>{m}</span>
        ))}
        <span className="ml-auto rounded-full bg-sky-600 text-white px-2 py-0.5">登录 / 注册</span>
      </div>
      <main className="flex-1 px-[5%] py-[4%]">
        <div className={`text-center font-bold text-slate-900 ${large ? 'text-[24px]' : 'text-[14px]'}`}>科学分诊导医，让每一次就诊更从容</div>
        <div className={`mt-[1.5%] text-center text-slate-500 ${s}`}>门诊时间 08:00–17:30 · 24 小时急诊急救与医生咨询</div>
        <div className="mt-[5%] grid grid-cols-4 gap-[2.5%]">
          {[['智能预问诊', '症状先说清'], ['预约挂号', '选科室选医生'], ['就医记录', '处方与报告'], ['健康档案', '全家健康管理']].map(([h, b]) => (
            <div key={h} className="rounded-2xl bg-white border border-sky-100 px-[8%] py-[10%] text-center shadow-sm">
              <div className={`font-semibold text-sky-800 ${t}`}>{h}</div>
              <div className={`mt-[4%] text-slate-500 ${s}`}>{b}</div>
            </div>
          ))}
        </div>
        <div className="mt-[5%] rounded-2xl bg-white border border-slate-200 p-[3%] flex items-center gap-2 shadow-sm">
          <span className={`text-slate-400 ${s}`}>输入您的不适症状，例如胸闷气短、胃部反酸，为您匹配就诊科室</span>
          <span className={`ml-auto shrink-0 rounded-full bg-orange-500 text-white px-3 py-1 font-semibold ${s}`}>开始问诊</span>
        </div>
        <div className={`mt-[4%] flex items-center justify-center gap-[2%] text-slate-500 ${s}`}>
          {['① 线上预问诊', '② 确认摘要挂号', '③ 线上缴费', '④ 按时到院报到', '⑤ 记录回溯续方'].map((x) => (
            <span key={x} className="rounded-full bg-white border border-slate-200 px-2 py-0.5">{x}</span>
          ))}
        </div>
      </main>
    </div>
  );
}

export function OwnProductRealCover({
  kind,
  large = false,
}: {
  kind: OwnProductIconKind;
  large?: boolean;
}) {
  if (kind === 'ehr') return <EhrReal large={large} />;
  if (kind === 'appointment') return <AppointmentReal large={large} />;
  if (kind === 'internet-hospital') return <IhReal large={large} />;
  return <LyraReal large={large} />;
}
