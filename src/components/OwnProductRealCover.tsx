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
    <div className="flex w-full h-full bg-[#F5F7FA] text-slate-800">
      <aside className="w-[23%] shrink-0 bg-white border-r border-slate-200 px-[2cqw] py-[2.4cqw] flex flex-col gap-[1.4cqw]">
        <div className={`flex items-center gap-[1cqw] whitespace-nowrap`}>
          <span className="inline-flex items-center justify-center w-[3.4cqw] h-[3.4cqw] rounded-[0.8cqw] bg-[#1677DC] text-white font-bold text-[1.8cqw]">＋</span>
          <span className={`font-bold ${T}`}>HIS <span className="text-slate-400 font-medium text-[1.7cqw]">医院信息系统</span></span>
        </div>
        <div className="mt-[0.6cqw] flex items-center gap-[1cqw] rounded-[1cqw] bg-slate-50 px-[1.2cqw] py-[0.9cqw]">
          <span className="w-[2.6cqw] h-[2.6cqw] rounded-full bg-slate-300 shrink-0" />
          <span className="flex flex-col leading-tight min-w-0">
            <span className={`font-semibold whitespace-nowrap ${S}`}>巴拉巴拉</span>
            <span className="text-[1.4cqw] text-blue-600 whitespace-nowrap">系统管理员</span>
          </span>
        </div>
        <div className={`rounded-[0.8cqw] border border-slate-200 px-[1.2cqw] py-[0.7cqw] text-slate-600 whitespace-nowrap ${S}`}>● 心血管内科门诊组 ▾</div>
        <div className={`mt-[0.8cqw] font-semibold text-slate-700 whitespace-nowrap ${S}`}>☆ 常用菜单</div>
        {['医技预约', '医生站', '医技排班'].map((m) => (
          <div key={m} className={`flex items-center gap-[0.8cqw] text-slate-600 whitespace-nowrap ${S}`}>
            <span className="inline-flex items-center justify-center w-[2.2cqw] h-[2.2cqw] rounded-[0.5cqw] bg-blue-50 text-blue-600 text-[1.4cqw]">医</span>
            {m}
          </div>
        ))}
        <div className={`mt-auto text-slate-400 whitespace-nowrap ${S}`}>🔔 通知</div>
      </aside>
      <main className="flex-1 min-w-0 px-[2.6cqw] py-[2.2cqw] flex flex-col">
        <div className={`inline-flex w-fit items-center rounded-t-[0.8cqw] bg-white border border-b-0 border-slate-200 px-[2cqw] py-[0.7cqw] text-blue-600 font-medium whitespace-nowrap ${S}`}>工作台</div>
        <div className="rounded-[1.2cqw] bg-white border border-slate-200 px-[2.4cqw] py-[2cqw] flex flex-col">
          <div className="flex items-start gap-[1.4cqw]">
            <div className="flex flex-col min-w-0">
              <div className={`text-slate-500 whitespace-nowrap ${S}`}>H 医院信息系统 · 工作台</div>
              <div className={`mt-[0.6cqw] font-bold text-slate-900 whitespace-nowrap text-[3.2cqw]`}>中午好，管理员</div>
              <div className={`mt-[0.6cqw] text-slate-400 whitespace-nowrap ${S}`}>累了就歇一歇，效率从来不是熬出来的。</div>
            </div>
            <div className="ml-auto flex items-center gap-[1cqw] pr-[12cqw]">
              <span className={`rounded-[0.8cqw] border border-blue-200 bg-blue-50 text-blue-700 px-[1.2cqw] py-[0.6cqw] whitespace-nowrap ${S}`}>55 可用入口</span>
              <span className={`rounded-[0.8cqw] border border-emerald-200 bg-emerald-50 text-emerald-700 px-[1.2cqw] py-[0.6cqw] whitespace-nowrap ${S}`}>5 授权分组</span>
            </div>
          </div>
          <div className={`mt-[1.6cqw] flex items-center rounded-[0.9cqw] border border-slate-200 bg-slate-50 px-[1.4cqw] py-[0.8cqw] text-slate-400 whitespace-nowrap ${S}`}>
            🔍 搜索功能、菜单或关键字…
            <span className="ml-auto">全部授权页面</span>
          </div>
        </div>
        <div className="mt-[1.4cqw] rounded-[1.2cqw] bg-white border border-slate-200 px-[2.4cqw] py-[1.8cqw] flex-1 min-h-0">
          <div className={`font-semibold text-slate-900 whitespace-nowrap ${T}`}>常用功能</div>
          <div className={`mt-[0.4cqw] text-slate-400 whitespace-nowrap ${S}`}>按当前账号角色展示已授权入口。</div>
          <div className={`mt-[1.2cqw] flex items-center gap-[0.6cqw] text-slate-700 whitespace-nowrap ${S}`}><span className="w-[0.7cqw] h-[0.7cqw] rounded-full bg-blue-600" />系统管理员</div>
          <div className="mt-[1cqw] grid grid-cols-3 gap-[1cqw]">
            {[
              ['院区维护', '维护院区与地理信息'], ['收费工作台', '门诊收费业务处理'], ['科室维护', '管理医院科室信息'],
              ['医生站', '进入门诊医生站'], ['收费查询', '查询门诊收费记录'], ['人员维护', '管理系统人员信息'],
              ['挂号分诊台', '分诊叫号与候诊队列'], ['退费工作台', '门诊退费业务处理'], ['工作组维护', '管理工作组配置'],
            ].map(([h, b]) => (
              <div key={h} className="rounded-[1cqw] border border-slate-200 bg-white px-[1.2cqw] py-[1cqw] flex items-center gap-[0.8cqw]">
                <span className="inline-flex items-center justify-center w-[2.4cqw] h-[2.4cqw] rounded-[0.6cqw] bg-blue-50 text-blue-600 text-[1.4cqw] shrink-0">▦</span>
                <span className="flex flex-col leading-tight min-w-0">
                  <span className={`font-semibold text-slate-800 whitespace-nowrap ${S}`}>{h}</span>
                  <span className="text-[1.3cqw] text-slate-400 whitespace-nowrap">{b}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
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
