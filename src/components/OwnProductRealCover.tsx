import React from 'react';
import type { OwnProductIconKind } from './OwnProductCover';

/**
 * 自研产品真实页面复刻封面：按 2026-12-21 实地打开的真实界面
 * （菜单、标题、表格列、按钮原文）复刻，患者姓名已脱敏。
 * 字号/间距全部用容器查询单位 cqw，封面小图与详情大图等比缩放不重排。
 * 右上角预留「自研产品」徽章安全区，底部预留图标徽章安全区。
 */

const S = 'text-[1.7cqw] leading-snug';
const T = 'text-[2.1cqw] leading-snug';
const H = 'text-[3.4cqw] leading-tight';

function LyraReal() {
  return (
    <div className="flex w-full h-full bg-[#F7F8FA] text-slate-800">
      <aside className="w-[24%] shrink-0 bg-white border-r border-slate-200 px-[2.5cqw] py-[3cqw] flex flex-col gap-[1.6cqw]">
        <div className={`font-bold whitespace-nowrap ${T}`}>LYRA <span className="text-slate-400 font-medium">私有云</span></div>
        <div className={`rounded-[1cqw] bg-slate-900 text-white text-center py-[1cqw] whitespace-nowrap ${S}`}>＋ 新建任务</div>
        {['Agent', '资料库', '创作', '自动化', '••• 更多'].map((m) => (
          <div key={m} className={`px-[1cqw] py-[0.5cqw] rounded-md text-slate-600 whitespace-nowrap ${S}`}>{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>项目 freellm / ehr</div>
      </aside>
      <main className="flex-1 px-[3.5cqw] py-[3cqw] flex flex-col min-w-0">
        <div className={`flex items-center gap-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>
          <span>LYRA SPACE &gt; 工作台</span>
          <span className="inline-flex items-center gap-[0.6cqw]"><span className="w-[1cqw] h-[1cqw] rounded-full bg-emerald-500 animate-pulse" />主 Agent 已连接</span>
        </div>
        <div className={`mt-[4.5cqw] text-center font-semibold text-slate-900 whitespace-nowrap ${H}`}>
          让 PD-交付团队帮你推进一件事
        </div>
        <div className={`mt-[1cqw] text-center text-slate-500 whitespace-nowrap ${S}`}>描述目标、贴代码或丢链接都行，复杂任务会被拆成步骤</div>
        <div className="mt-[2.5cqw] flex justify-center gap-[1cqw]">
          {['梳理项目待办', '整理成报告', '读代码解释', '总结进展风险'].map((c) => (
            <span key={c} className={`rounded-full border border-slate-200 bg-white px-[1.4cqw] py-[0.6cqw] text-slate-600 whitespace-nowrap ${S}`}>{c}</span>
          ))}
        </div>
        <div className="mt-auto rounded-[1.6cqw] border border-slate-200 bg-white p-[2cqw] shadow-sm">
          <div className={`text-slate-400 whitespace-nowrap ${S}`}>给主 Agent 一个任务，或者聊聊你的想法…</div>
          <div className={`mt-[1.4cqw] flex items-center gap-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>
            <span className="rounded-md bg-slate-100 px-[1cqw] py-[0.4cqw]">PD-交付团队</span>
            <span className="rounded-md bg-teal-50 text-teal-700 px-[1cqw] py-[0.4cqw]">Qwen3.5-27B</span>
            <span className="ml-auto rounded-full bg-slate-900 text-white px-[1.8cqw] py-[0.5cqw]">发送</span>
          </div>
        </div>
      </main>
    </div>
  );
}

function EhrReal() {
  return (
    <div className="flex w-full h-full text-white" style={{ background: 'linear-gradient(120deg,#0B4F6C 0%,#0E7C86 55%,#12A594 100%)' }}>
      <section className="w-[57%] px-[3.5cqw] py-[3.5cqw] flex flex-col">
        <div className={`font-bold whitespace-nowrap ${H}`}>HIS 医院信息系统</div>
        <div className={`mt-[0.6cqw] text-white/80 whitespace-nowrap ${T}`}>全院业务一体化工作台</div>
        <div className="mt-[2.6cqw] flex flex-col gap-[1.4cqw]">
          {[
            ['门诊与临床', '挂号分诊 · 门诊输液 · 医生站 · 患者主索引'],
            ['住院与药事', '住院登记 · 床位预约 · 医嘱闭环 · 药房审方'],
            ['权限与治理', '组织机构 · 角色 · 数据权限 · 留痕'],
          ].map(([h, b]) => (
            <div key={h} className="rounded-[1.2cqw] bg-white/12 border border-white/20 px-[2cqw] py-[1.2cqw]">
              <div className={`font-semibold whitespace-nowrap ${T}`}>{h}</div>
              <div className={`text-white/75 mt-[0.3cqw] whitespace-nowrap ${S}`}>{b}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="flex-1 flex items-center justify-center pr-[3.5cqw] pt-[4cqw]">
        <div className="w-full rounded-[1.8cqw] bg-white text-slate-800 p-[2.6cqw] shadow-xl">
          <div className={`font-semibold whitespace-nowrap text-[2.6cqw]`}>欢迎登录</div>
          <div className={`mt-[1.8cqw] rounded-[1cqw] border border-slate-200 px-[1.6cqw] py-[1.1cqw] text-slate-400 whitespace-nowrap ${S}`}>请输入账号（如工号）</div>
          <div className={`mt-[1.2cqw] rounded-[1cqw] border border-slate-200 px-[1.6cqw] py-[1.1cqw] text-slate-400 whitespace-nowrap ${S}`}>请输入密码</div>
          <div className={`mt-[1.2cqw] flex justify-between text-slate-500 whitespace-nowrap ${S}`}><span>☑ 记住我</span><span>忘记密码？</span></div>
          <div className={`mt-[1.6cqw] rounded-[1cqw] bg-[#0E7C86] text-white text-center py-[1.1cqw] font-semibold whitespace-nowrap ${T}`}>登 录</div>
        </div>
      </section>
    </div>
  );
}

function AppointmentReal() {
  const rows: Array<[string, string, string, string, string]> = [
    ['医技检查', '王*顺', '胸部CT复查', '08:00', '待护士核对'],
    ['住院床位', '吴*华', '呼吸内科一病区', '拟入院', '待预留'],
    ['住院床位', '钱*芬', '心血管内科病区', '拟入院', '待预留'],
    ['住院床位', '周*军', '心血管 CCU-05', '已预留', '已预留'],
  ];
  return (
    <div className="flex w-full h-full bg-[#F5F7FA] text-slate-800">
      <aside className="w-[25%] shrink-0 bg-[#14213D] text-slate-300 px-[2.2cqw] py-[3cqw] flex flex-col gap-[1.1cqw]">
        <div className={`text-white font-bold whitespace-nowrap ${T}`}>统一预约平台</div>
        {['统一预约中心', '医技集中预约工作站', '医技排班管理台', '医技二次分诊台', '住院床位预约', '陪诊预约与派单', '患者黑名单管理'].map((m, i) => (
          <div key={m} className={`px-[1cqw] py-[0.55cqw] rounded-md whitespace-nowrap ${S} ${i === 0 ? 'bg-white/15 text-white' : ''}`}>{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>本地演示模式</div>
      </aside>
      <main className="flex-1 px-[3cqw] py-[3cqw] min-w-0">
        <div className="flex items-center gap-[1cqw] pr-[13cqw]">
          <span className={`font-semibold text-slate-900 whitespace-nowrap text-[2.7cqw]`}>统一预约中心</span>
          <span className={`ml-auto rounded-[1cqw] bg-emerald-600 text-white px-[1.4cqw] py-[0.6cqw] whitespace-nowrap ${S}`}>＋ 内部锁号登记</span>
        </div>
        <div className={`mt-[0.8cqw] text-slate-500 whitespace-nowrap ${S}`}>医技、床位、陪诊预约统一在此查看与处理</div>
        <div className="mt-[1.6cqw] flex gap-[1cqw]">
          {['全部 (4)', '医技检查 (1)', '住院床位 (3)'].map((c, i) => (
            <span key={c} className={`rounded-full px-[1.4cqw] py-[0.4cqw] whitespace-nowrap ${S} ${i === 0 ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{c}</span>
          ))}
        </div>
        <div className="mt-[1.6cqw] rounded-[1.2cqw] bg-white border border-slate-200 overflow-hidden">
          <div className={`grid grid-cols-[1.1fr_0.8fr_1.7fr_0.9fr_1.2fr] gap-[0.8cqw] px-[1.6cqw] py-[1cqw] bg-slate-50 text-slate-500 font-medium whitespace-nowrap ${S}`}>
            <span>预约域</span><span>患者</span><span>预约内容</span><span>时间</span><span>状态</span>
          </div>
          {rows.map((r) => (
            <div key={r[1]} className={`grid grid-cols-[1.1fr_0.8fr_1.7fr_0.9fr_1.2fr] gap-[0.8cqw] px-[1.6cqw] py-[1.05cqw] border-t border-slate-100 whitespace-nowrap ${S}`}>
              <span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span><span>{r[3]}</span>
              <span><span className="rounded-full bg-amber-50 text-amber-700 px-[1cqw] py-[0.3cqw]">{r[4]}</span></span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function IhReal() {
  return (
    <div className="flex flex-col w-full h-full bg-[#F4F9FC] text-slate-800">
      <div className={`flex items-center gap-[2cqw] px-[3cqw] py-[1.8cqw] pr-[14cqw] bg-white border-b border-slate-200 whitespace-nowrap ${S}`}>
        <span className={`font-bold text-sky-700 ${T}`}>云杉互联网医院</span>
        {['门诊首页', '智能预问诊', '科室介绍', '专家医生', '预约挂号', '我的看诊'].map((m, i) => (
          <span key={m} className={i === 0 ? 'text-sky-700 font-semibold' : 'text-slate-500'}>{m}</span>
        ))}
      </div>
      <main className="flex-1 px-[3.5cqw] py-[2.8cqw] flex flex-col">
        <div className={`text-center font-bold text-slate-900 whitespace-nowrap ${H}`}>科学分诊导医，让每一次就诊更从容</div>
        <div className={`mt-[0.8cqw] text-center text-slate-500 whitespace-nowrap ${S}`}>门诊时间 08:00–17:30 · 24 小时急诊急救与医生咨询</div>
        <div className="mt-[2.4cqw] grid grid-cols-4 gap-[1.6cqw]">
          {[['智能预问诊', '症状先说清'], ['预约挂号', '选科室选医生'], ['就医记录', '处方与报告'], ['健康档案', '全家健康管理']].map(([h, b]) => (
            <div key={h} className="rounded-[1.6cqw] bg-white border border-sky-100 px-[1cqw] py-[1.8cqw] text-center shadow-sm">
              <div className={`font-semibold text-sky-800 whitespace-nowrap ${T}`}>{h}</div>
              <div className={`mt-[0.6cqw] text-slate-500 whitespace-nowrap ${S}`}>{b}</div>
            </div>
          ))}
        </div>
        <div className="mt-[2.2cqw] rounded-[1.6cqw] bg-white border border-slate-200 px-[2cqw] py-[1.4cqw] flex items-center gap-[1cqw] shadow-sm">
          <span className={`text-slate-400 whitespace-nowrap ${S}`}>输入不适症状，例如胸闷气短、胃部反酸，为您匹配就诊科室</span>
          <span className={`ml-auto shrink-0 rounded-full bg-orange-500 text-white px-[2cqw] py-[0.7cqw] font-semibold whitespace-nowrap ${S}`}>开始问诊</span>
        </div>
        <div className={`mt-[2cqw] flex items-center justify-center gap-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>
          {['① 线上预问诊', '② 确认摘要挂号', '③ 线上缴费', '④ 按时到院报到', '⑤ 记录回溯续方'].map((x) => (
            <span key={x} className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">{x}</span>
          ))}
        </div>
      </main>
    </div>
  );
}

export function OwnProductRealCover({ kind }: { kind: OwnProductIconKind; large?: boolean }) {
  if (kind === 'ehr') return <EhrReal />;
  if (kind === 'appointment') return <AppointmentReal />;
  if (kind === 'internet-hospital') return <IhReal />;
  return <LyraReal />;
}
