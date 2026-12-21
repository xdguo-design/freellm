import React from 'react';
import type { OwnProductIconKind } from './OwnProductCover';

/**
 * 自研产品真实页面封面 v3（2026-12-21）：真实页面布局 + 动效。
 * LYRA Agent 页 / EHR 门诊医生站 / 预约医技排班管理台（新页面）/
 * 云杉互联网医院门户首页。数据均实地核实，患者姓名脱敏。
 * 动效：缓慢推镜、卡片依次浮现、号源/排班块逐个点亮、数据卡漂浮。
 * 字号间距 cqw 等比缩放；右上/左下预留徽章安全区。
 */

const S = 'text-[1.65cqw] leading-snug';
const T = 'text-[2.05cqw] leading-snug';
const H = 'text-[3.2cqw] leading-tight';
const d = (i: number) => ({ animationDelay: `${i * 130}ms` });

function Stat({ n, label, color, i = 0 }: { n: string; label: string; color: string; i?: number }) {
  return (
    <div className="own-anim-in rounded-[1.2cqw] bg-white border border-slate-200 px-[1.6cqw] py-[1.1cqw] shadow-sm" style={d(i)}>
      <div className="font-bold whitespace-nowrap text-[2.9cqw] leading-none" style={{ color }}>{n}</div>
      <div className={`mt-[0.5cqw] text-slate-500 whitespace-nowrap ${S}`}>{label}</div>
    </div>
  );
}

function LyraReal() {
  const agents: Array<[string, string, string, string]> = [
    ['入院登记助手', '临床运营', '住院登记 · 床位预约 · 入院证审核', '#0F766E'],
    ['门诊AI助手', '智能导诊', '症状预问诊 · 科室推荐 · 挂号引导', '#0284C7'],
    ['主Agent', '主智能体', '统一调度 · 任务分解 · 子Agent编排', '#7C3AED'],
    ['PD-产品经理', '产品定义专家', '需求定义 · 原型 · 验收标准', '#DB2777'],
    ['PD-AI工程师', 'AI能力工程师', 'RAG · Agent · 模型接入', '#EA580C'],
    ['internet-hospital', '互联网医院交付专家', '预问诊 · 接诊队列 · 处方流转', '#059669'],
  ];
  return (
    <div className="own-anim-pan flex w-full h-full bg-[#F7F8FA] text-slate-800">
      <aside className="w-[22%] shrink-0 bg-white border-r border-slate-200 px-[2.2cqw] py-[3cqw] flex flex-col gap-[1.5cqw]">
        <div className={`font-bold whitespace-nowrap ${T}`}>LYRA <span className="text-slate-400 font-medium">私有云</span></div>
        <div className={`rounded-[1cqw] bg-slate-900 text-white text-center py-[1cqw] whitespace-nowrap ${S}`}>＋ 新建任务</div>
        {['Agent', '资料库', '创作', '自动化', '••• 更多'].map((m, i) => (
          <div key={m} className={`px-[1cqw] py-[0.5cqw] rounded-md whitespace-nowrap ${S} ${i === 0 ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-600'}`}>{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>私有云部署</div>
      </aside>
      <main className="flex-1 px-[3cqw] py-[2.8cqw] flex flex-col min-w-0">
        <div className="flex items-center gap-[1.2cqw] pr-[30cqw]">
          <span className={`font-bold text-slate-900 whitespace-nowrap ${H}`}>Agent</span>
          <span className={`rounded-full bg-teal-50 text-teal-700 px-[1.4cqw] py-[0.5cqw] whitespace-nowrap ${S}`}>全部 10 · 启用中 9</span>
          <span className={`ml-auto rounded-[1cqw] bg-slate-900 text-white px-[1.6cqw] py-[0.7cqw] whitespace-nowrap ${S}`}>创建 Agent</span>
        </div>
        <div className="mt-[2cqw] grid grid-cols-4 gap-[1.4cqw]">
          <Stat n="10" label="Agent 数量" color="#0F766E" i={0} />
          <Stat n="16" label="创作作品已上架" color="#7C3AED" i={1} />
          <Stat n="39" label="总对话" color="#0284C7" i={2} />
          <Stat n="4" label="模型提供商" color="#EA580C" i={3} />
        </div>
        <div className="mt-[1.8cqw] grid grid-cols-3 gap-[1.4cqw]">
          {agents.map(([name, role, desc, color], i) => (
            <div key={name} className="own-anim-in rounded-[1.2cqw] bg-white border border-slate-200 p-[1.5cqw] shadow-sm" style={d(i + 2)}>
              <div className="flex items-center gap-[0.8cqw]">
                <span className="w-[1.1cqw] h-[1.1cqw] rounded-full shrink-0 animate-pulse" style={{ backgroundColor: color }} />
                <span className={`font-semibold text-slate-900 whitespace-nowrap ${T}`}>{name}</span>
                <span className={`ml-auto rounded-full bg-emerald-50 text-emerald-700 px-[0.9cqw] py-[0.2cqw] whitespace-nowrap ${S}`}>已启用</span>
              </div>
              <div className={`mt-[0.7cqw] font-medium whitespace-nowrap ${S}`} style={{ color }}>{role}</div>
              <div className={`mt-[0.4cqw] text-slate-500 whitespace-nowrap ${S}`}>{desc}</div>
            </div>
          ))}
        </div>
        <div className={`mt-auto flex items-center gap-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">资料库 · 文档切分向量化</span>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">AI 网关 · 负载均衡与审计</span>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">Qwen3.5-27B</span>
        </div>
      </main>
    </div>
  );
}

function EhrReal() {
  const cards: Array<[string, string, string]> = [
    ['医生站', '进入门诊医生站', '#059669'],
    ['门诊医生站', '接诊、开立医嘱与处方', '#7C3AED'],
    ['挂号分诊台', '分诊叫号与候诊队列', '#0F766E'],
    ['收费工作台', '门诊收费业务处理', '#D97706'],
    ['退费工作台', '门诊退费业务处理', '#EA580C'],
    ['科室维护', '管理医院科室信息', '#0369A1'],
    ['人员维护', '管理系统人员信息', '#DB2777'],
    ['角色维护', '管理系统角色权限', '#DC2626'],
    ['工作组维护', '管理工作组配置', '#4F46E5'],
  ];
  return (
    <div className="own-anim-pan flex w-full h-full bg-[#F6F8FB] text-slate-800">
      <aside className="w-[21%] shrink-0 bg-white border-r border-slate-200 px-[2cqw] py-[2.6cqw] flex flex-col gap-[1.2cqw]">
        <div>
          <div className={`font-bold text-slate-900 whitespace-nowrap ${T}`}><span className="text-emerald-600">✚</span> HIS</div>
          <div className={`text-slate-400 whitespace-nowrap ${S}`}>医院信息系统</div>
        </div>
        <div className={`rounded-[1cqw] bg-slate-50 px-[1.3cqw] py-[1cqw] ${S}`}>
          <div className="font-semibold text-slate-900 whitespace-nowrap">巴拉巴拉</div>
          <div className="text-sky-600 whitespace-nowrap mt-[0.3cqw]">系统管理员</div>
          <div className="mt-[0.7cqw] rounded-md border border-slate-200 bg-white px-[1cqw] py-[0.5cqw] text-slate-600 whitespace-nowrap">● 心血管内科门诊组</div>
        </div>
        <div className={`text-slate-500 whitespace-nowrap ${S}`}>☆ 常用菜单</div>
        {['医技预约', '医技排班', '医生站'].map((m, i) => (
          <div key={m} className={`px-[1cqw] py-[0.55cqw] rounded-md whitespace-nowrap ${S} ${i === 2 ? 'bg-amber-50 text-amber-800 font-semibold' : 'text-slate-600'}`}>医&nbsp;&nbsp;{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>🔔 通知</div>
      </aside>
      <main className="flex-1 px-[2.8cqw] py-[2.4cqw] flex flex-col min-w-0">
        <div className="own-anim-in rounded-[1.5cqw] border border-sky-100 p-[2cqw] shadow-sm" style={{ ...d(0), background: 'linear-gradient(115deg,#EFF6FF,#F0FDF9 55%,#ECFDF5)' }}>
          <div className="flex items-start gap-[1.2cqw] pr-[28cqw]">
            <div>
              <div className={`text-sky-700 whitespace-nowrap ${S}`}>医院信息系统 · 工作台</div>
              <div className={`mt-[0.5cqw] font-bold text-slate-900 whitespace-nowrap text-[3.4cqw] leading-tight`}>下午好，管理员 ☕</div>
              <div className={`mt-[0.6cqw] text-slate-500 whitespace-nowrap ${S}`}>累了就歇一歇，效率从来不是熬出来的。· 今日晴</div>
            </div>
            <div className="ml-auto flex gap-[1cqw]">
              <span className={`rounded-[1cqw] bg-white/80 border border-sky-100 px-[1.4cqw] py-[0.8cqw] whitespace-nowrap ${S}`}><b className="text-sky-700 text-[2.4cqw]">55</b> 可用入口</span>
              <span className={`rounded-[1cqw] bg-white/80 border border-emerald-100 px-[1.4cqw] py-[0.8cqw] whitespace-nowrap ${S}`}><b className="text-emerald-600 text-[2.4cqw]">5</b> 授权分组</span>
            </div>
          </div>
          <div className={`mt-[1.4cqw] rounded-full bg-white border border-slate-200 px-[1.6cqw] py-[0.8cqw] text-slate-400 whitespace-nowrap ${S}`}>🔍 搜索功能、菜单或关键字…<span className="float-right">全部授权页面</span></div>
        </div>
        <div className="mt-[1.7cqw] flex items-center gap-[1cqw]">
          <span className={`font-bold text-slate-900 whitespace-nowrap ${T}`}>常用功能</span>
          <span className={`text-slate-400 whitespace-nowrap ${S}`}>按当前账号角色展示已授权入口 · 系统管理员</span>
        </div>
        <div className="mt-[1.2cqw] grid grid-cols-3 gap-[1.2cqw]">
          {cards.map(([h, b, c], i) => (
            <div key={h} className="own-anim-in rounded-[1.2cqw] bg-white border border-slate-200 px-[1.5cqw] py-[1.2cqw] shadow-sm" style={d(i + 1)}>
              <div className={`font-semibold whitespace-nowrap ${T}`} style={{ color: c }}>{h}</div>
              <div className={`mt-[0.45cqw] text-slate-500 whitespace-nowrap ${S}`}>{b}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function AppointmentReal() {
  const days: Array<[string, string, string, string]> = [
    ['12-13', '周日 今天', '无排班', '#94A3B8'],
    ['12-14', '周一 明天', '有号·不足', '#D97706'],
    ['12-15', '周二', '✓2段满足', '#059669'],
    ['12-16', '周三', '✓4段满足', '#059669'],
    ['12-17', '周四', '✓9段满足', '#059669'],
    ['12-18', '周五', '✓8段满足', '#059669'],
    ['12-19', '周六', '无排班', '#94A3B8'],
  ];
  return (
    <div className="own-anim-pan flex w-full h-full bg-[#F4F6FA] text-slate-800">
      <aside className="w-[7%] shrink-0 bg-[#0A1628] text-slate-300 py-[2.4cqw] flex flex-col items-center gap-[1.15cqw]">
        <span className="w-[3.6cqw] h-[3.6cqw] rounded-[1cqw] bg-blue-600 text-white flex items-center justify-center font-bold text-[2.2cqw]">预</span>
        {['中', '典', '组', '排', '集', '门', '住', '护', '分', '床', '陪'].map((m) => (
          <span key={m} className={`w-[3.4cqw] h-[3.4cqw] rounded-full flex items-center justify-center ${S} ${m === '集' ? 'bg-blue-600 text-white font-bold' : ''}`}>{m}</span>
        ))}
        <span className={`mt-auto text-emerald-400 ${S}`}>●演示</span>
      </aside>
      <main className="flex-1 px-[2.2cqw] py-[2cqw] flex flex-col min-w-0">
        <div className="flex items-center gap-[1.2cqw] pr-[28cqw] whitespace-nowrap">
          <span className={`font-bold text-slate-900 text-[2.9cqw]`}>医技集中预约工作站</span>
          <span className={`rounded-full bg-blue-50 text-blue-700 px-[1.3cqw] py-[0.45cqw] ${S}`}>同设备多单合并 · 改约/加号/取消</span>
        </div>
        <div className={`own-anim-in mt-[1.3cqw] flex items-center gap-[1.2cqw] rounded-[1.2cqw] bg-white border border-slate-200 px-[1.6cqw] py-[1.1cqw] shadow-sm whitespace-nowrap ${S}`} style={d(0)}>
          <span className="w-[3.2cqw] h-[3.2cqw] rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">张</span>
          <span className={`font-semibold text-slate-900 ${T}`}>张**</span>
          <span className="text-slate-500">男 / 48岁</span>
          <span className="rounded-full bg-blue-50 text-blue-700 px-[1.2cqw] py-[0.4cqw]">门诊 · 神经内科门诊</span>
          <span className="text-slate-500">申请单：8份（待约 <b className="text-orange-500">7</b> 份）</span>
          <span className="ml-auto rounded-md bg-blue-600 text-white px-[1.6cqw] py-[0.6cqw] font-semibold">查询患者</span>
        </div>
        <div className="mt-[1.4cqw] grid grid-cols-[minmax(0,1.05fr)_minmax(0,1.25fr)_minmax(0,0.8fr)] gap-[1.3cqw] flex-1">
          <section className="own-anim-in min-w-0 overflow-hidden rounded-[1.2cqw] bg-white border border-slate-200 p-[1.4cqw] shadow-sm" style={d(1)}>
            <div className={`font-semibold text-slate-900 whitespace-nowrap ${S}`}>患者申请单 <span className="text-emerald-600">7</span> <span className="text-slate-400 font-normal">按执行科室分组</span></div>
            <div className={`mt-[1cqw] flex gap-[0.8cqw] whitespace-nowrap ${S}`}>
              <span className="rounded-full bg-blue-50 text-blue-700 px-[1.2cqw] py-[0.4cqw] font-semibold">待预约 (7)</span>
              <span className="rounded-full bg-slate-100 text-slate-500 px-[1.2cqw] py-[0.4cqw]">已预约 (1)</span>
            </div>
            <div className={`mt-[1.1cqw] rounded-md bg-slate-50 px-[1.1cqw] py-[0.7cqw] whitespace-nowrap ${S}`}>▾ 放射科（医学影像中心）<span className="float-right text-slate-400">5 单</span></div>
            <div className="mt-[1cqw] grid grid-cols-2 gap-[0.9cqw]">
              <div className={`rounded-[1cqw] border-2 border-emerald-500 bg-emerald-50 px-[1.1cqw] py-[0.9cqw] ${S}`}>
                <div className="font-semibold whitespace-nowrap">3.0T 磁共振预约组</div>
                <div className="text-slate-500 whitespace-nowrap mt-[0.3cqw]">西门子 3.0T 数量池 · 3单</div>
              </div>
              <div className={`rounded-[1cqw] border border-slate-200 px-[1.1cqw] py-[0.9cqw] ${S}`}>
                <div className="font-semibold whitespace-nowrap">1.5T/2.0T 磁共振组</div>
                <div className="text-slate-500 whitespace-nowrap mt-[0.3cqw]">常规磁共振 数量池 · 2单</div>
              </div>
            </div>
            <div className={`mt-[1cqw] rounded-[1cqw] border-2 border-emerald-500 bg-white px-[1.2cqw] py-[1cqw] ${S}`}>
              <div className="flex whitespace-nowrap"><span className="font-semibold">✓ 头颅MRI平扫 + MRA血管成像</span><span className="ml-auto rounded-full bg-amber-100 text-amber-700 px-[0.9cqw] py-[0.2cqw]">待预约</span></div>
              <div className="text-slate-500 whitespace-nowrap mt-[0.5cqw]">神经内科门诊 · 共占 2 号</div>
              <div className="text-slate-500 whitespace-nowrap mt-[0.3cqw]">• 头颅磁共振平扫　• 颅脑MRA血管成像</div>
            </div>
          </section>
          <section className="own-anim-in min-w-0 overflow-hidden rounded-[1.2cqw] bg-white border border-slate-200 p-[1.4cqw] shadow-sm" style={d(2)}>
            <div className={`font-semibold text-slate-900 whitespace-nowrap ${S}`}>排班号源与时段预约 <span className="rounded-full bg-blue-50 text-blue-700 px-[1cqw] py-[0.3cqw] font-normal">3.0T 磁共振预约组</span></div>
            <div className={`mt-[1cqw] rounded-md bg-orange-50 text-orange-700 px-[1.1cqw] py-[0.7cqw] whitespace-nowrap ${S}`}>3.0T高场强：金属植入物者严禁进入</div>
            <div className={`mt-[1.2cqw] flex items-center whitespace-nowrap ${S}`}>
              <span className="font-semibold">2026年12月</span>
              <span className="ml-auto rounded-md border border-slate-200 px-[1.1cqw] py-[0.4cqw] text-slate-500">« 最近可约 »</span>
            </div>
            <div className="mt-[0.9cqw] grid grid-cols-7 gap-[0.7cqw]">
              {days.map(([date, wk, st, c], i) => (
                <div key={date} className={`own-anim-pop rounded-[0.9cqw] border px-[0.4cqw] py-[0.9cqw] text-center ${i === 0 ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 bg-white'}`} style={{ animationDelay: `${i * 110}ms` }}>
                  <div className={`font-bold whitespace-nowrap ${S}`}>{date}</div>
                  <div className={`whitespace-nowrap mt-[0.3cqw] ${S} ${i === 0 ? 'text-white/80' : 'text-slate-400'}`}>{wk}</div>
                  <div className={`whitespace-nowrap mt-[0.4cqw] font-medium ${S}`} style={{ color: i === 0 ? '#fff' : c }}>{st}</div>
                </div>
              ))}
            </div>
            <div className={`mt-[1.2cqw] flex items-center gap-[1cqw] whitespace-nowrap ${S}`}>
              <span className="text-slate-500">☑ 仅显示可约时段 · 全天时段</span>
              <span className="ml-auto text-slate-400">本次需占 2 个号源</span>
            </div>
            <div className={`mt-[1.1cqw] flex items-center gap-[1cqw] whitespace-nowrap ${S}`}>
              <span className="text-slate-500">已选 1 张申请单，请选择预约时段</span>
              <span className="ml-auto rounded-md bg-blue-600 text-white px-[1.6cqw] py-[0.6cqw] font-semibold">确认预约</span>
            </div>
          </section>
          <section className="own-anim-in min-w-0 overflow-hidden rounded-[1.2cqw] bg-white border border-slate-200 p-[1.4cqw] shadow-sm" style={d(3)}>
            <div className={`font-semibold text-slate-900 whitespace-nowrap ${S}`}>预约结果 <span className="text-emerald-600">1</span></div>
            <div className={`mt-[1.1cqw] rounded-[1cqw] border border-slate-200 px-[1.2cqw] py-[1.1cqw] ${S}`}>
              <div className="flex whitespace-nowrap"><span className="font-semibold">24小时动态心电图</span><span className="ml-auto rounded-full bg-emerald-100 text-emerald-700 px-[0.9cqw] py-[0.2cqw]">已预约</span></div>
              <div className="text-slate-500 whitespace-nowrap mt-[0.6cqw]">心电功能科 · 占 1 号</div>
              <div className="text-blue-700 font-semibold whitespace-nowrap mt-[0.5cqw]">2026-12-14 08:30-09:00</div>
              <div className="text-slate-500 whitespace-nowrap mt-[0.5cqw]">门诊楼3层 心电功能科 2号诊室</div>
              <div className="mt-[0.9cqw] flex gap-[0.8cqw] justify-end whitespace-nowrap">
                <span className="rounded-md border border-slate-200 px-[1.1cqw] py-[0.4cqw]">打印</span>
                <span className="rounded-md border border-rose-200 text-rose-600 px-[1.1cqw] py-[0.4cqw]">快速退号</span>
              </div>
            </div>
            <div className={`mt-[1.2cqw] rounded-[1cqw] bg-slate-50 px-[1.2cqw] py-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>改约 / 加号 / 取消</div>
          </section>
        </div>
      </main>
    </div>
  );
}

function IhReal() {
  return (
    <div className="own-anim-pan flex flex-col w-full h-full bg-[#F7FAFC] text-slate-800">
      <div className={`flex items-center px-[2.5cqw] py-[0.9cqw] pr-[30cqw] bg-slate-50 border-b border-slate-200 text-slate-500 whitespace-nowrap ${S}`}>
        <span>云杉智慧医院互联网门户 · 门诊时间 08:00 - 17:30</span>
        <span className="ml-auto">24小时急诊急救：010-8800-9120</span>
      </div>
      <div className={`flex items-center gap-[1.8cqw] px-[2.5cqw] py-[1.2cqw] bg-white whitespace-nowrap ${S}`}>
        <span className="flex items-center gap-[0.9cqw]">
          <span className="w-[3.4cqw] h-[3.4cqw] rounded-[0.9cqw] bg-teal-500 text-white flex items-center justify-center font-bold text-[2.4cqw]">✚</span>
          <span>
            <span className={`block font-bold text-slate-900 leading-tight ${T}`}>云杉互联网医院</span>
            <span className="block text-slate-400 leading-tight">智能预问诊与导诊中心</span>
          </span>
        </span>
        {['门诊首页', '智能预问诊', '科室介绍', '专家医生', '预约挂号', '我的看诊', '陪诊服务'].map((m, i) => (
          <span key={m} className={i === 0 ? 'text-sky-700 font-semibold border-b-2 border-sky-600 pb-[0.3cqw]' : 'text-slate-600'}>{m}</span>
        ))}
        <span className="ml-auto rounded-md border border-slate-300 px-[1.4cqw] py-[0.5cqw] text-slate-600">登录 / 注册</span>
      </div>
      <div className="relative overflow-hidden" style={{ height: '38%' }}>
        <img src="/ih-hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(8,47,73,.88) 0%, rgba(8,47,73,.62) 52%, rgba(8,47,73,.05) 100%)' }} />
        <div className="relative px-[3cqw] pt-[2.4cqw] text-white">
          <span className={`rounded border border-white/50 px-[1.2cqw] py-[0.4cqw] whitespace-nowrap ${S}`}>云杉智慧医院 · 互联网门诊综合平台</span>
          <div className="own-anim-in mt-[1.2cqw] font-bold whitespace-nowrap text-[3.9cqw] leading-tight" style={d(0)}>科学分诊导医，让每一次就诊更从容</div>
          <div className={`own-anim-in mt-[0.8cqw] text-white/85 whitespace-nowrap ${S}`} style={d(1)}>智能预问诊结构化摘要、临床专科精准推荐、在线挂号及电子病历回溯一体化服务</div>
        </div>
      </div>
      <main className="flex-1 px-[2.5cqw] py-[1.6cqw] flex flex-col">
        <div className="grid grid-cols-4 gap-[1.3cqw]">
          {[
            ['智能预问诊', '不知道挂什么科？先描述症状', '#0284C7'],
            ['预约挂号', '按科室或专家在班次号预约', '#0F766E'],
            ['就医记录', '查看门诊预约、病历与处方', '#7C3AED'],
            ['健康档案', '就诊史、过敏史与家庭成员', '#B45309'],
          ].map(([h, b, c], i) => (
            <div key={h} className="own-anim-in own-anim-float rounded-[1.2cqw] bg-white border border-slate-200 px-[1.5cqw] py-[1.3cqw] shadow-sm" style={d(i + 1)}>
              <div className={`font-semibold whitespace-nowrap ${T}`} style={{ color: c }}>{h}</div>
              <div className={`mt-[0.5cqw] text-slate-500 whitespace-nowrap ${S}`}>{b}</div>
            </div>
          ))}
        </div>
        <div className="own-anim-in mt-[1.5cqw] rounded-[1.2cqw] bg-white border border-slate-200 px-[1.8cqw] py-[1.3cqw] shadow-sm" style={d(4)}>
          <div className={`font-semibold text-slate-800 whitespace-nowrap ${S}`}>症状自查问诊</div>
          <div className="mt-[0.9cqw] flex items-center gap-[1cqw]">
            <span className={`flex-1 rounded-md border border-slate-200 px-[1.4cqw] py-[0.8cqw] text-slate-400 whitespace-nowrap ${S}`}>输入您的不适症状（例如：胸闷气短、胃部反酸），为您匹配就诊科室</span>
            <span className={`rounded-md bg-sky-700 text-white px-[2cqw] py-[0.8cqw] font-semibold whitespace-nowrap ${S}`}>开始问诊</span>
            {['咳嗽发热', '感冒发烧', '头晕头痛', '关节疼痛'].map((w) => (
              <span key={w} className={`rounded-full bg-sky-50 text-sky-700 px-[1.2cqw] py-[0.5cqw] whitespace-nowrap ${S}`}>{w}</span>
            ))}
          </div>
        </div>
        <div className={`mt-auto flex items-center gap-[1cqw] text-slate-600 whitespace-nowrap ${S}`}>
          {['① 线上预问诊', '② 确认摘要挂号', '③ 线上缴费', '④ 按时到院报到'].map((x, i) => (
            <span key={x} className="own-anim-in rounded-full bg-white border border-slate-200 px-[1.5cqw] py-[0.55cqw]" style={d(i + 5)}>{x}</span>
          ))}
          <span className="ml-auto rounded-full bg-rose-50 text-rose-600 px-[1.4cqw] py-[0.55cqw]">陪诊服务全新上线 NEW</span>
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
