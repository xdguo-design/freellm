import React from 'react';
import type { OwnProductIconKind } from './OwnProductCover';

/**
 * 自研产品真实页面复刻封面 v2（2026-12-21）：选每个产品最好看、
 * 数据最丰满的真实页面复刻——LYRA Agent 页、HIS 登录+业务全景、
 * 医技集中预约工作站、云杉互联网医院门户。菜单/标题/数据均来自
 * 实地打开核实，患者姓名脱敏。字号间距用 cqw 等比缩放。
 * 右上角预留「自研产品」徽章安全区，左下预留图标徽章安全区。
 */

const S = 'text-[1.65cqw] leading-snug';
const T = 'text-[2.05cqw] leading-snug';
const H = 'text-[3.2cqw] leading-tight';

function Stat({ n, label, color }: { n: string; label: string; color: string }) {
  return (
    <div className="rounded-[1.2cqw] bg-white border border-slate-200 px-[1.6cqw] py-[1.1cqw] shadow-sm">
      <div className={`font-bold whitespace-nowrap text-[2.9cqw] leading-none`} style={{ color }}>{n}</div>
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
    <div className="flex w-full h-full bg-[#F7F8FA] text-slate-800">
      <aside className="w-[22%] shrink-0 bg-white border-r border-slate-200 px-[2.2cqw] py-[3cqw] flex flex-col gap-[1.5cqw]">
        <div className={`font-bold whitespace-nowrap ${T}`}>LYRA <span className="text-slate-400 font-medium">私有云</span></div>
        <div className={`rounded-[1cqw] bg-slate-900 text-white text-center py-[1cqw] whitespace-nowrap ${S}`}>＋ 新建任务</div>
        {['Agent', '资料库', '创作', '自动化', '••• 更多'].map((m, i) => (
          <div key={m} className={`px-[1cqw] py-[0.5cqw] rounded-md whitespace-nowrap ${S} ${i === 0 ? 'bg-teal-50 text-teal-800 font-semibold' : 'text-slate-600'}`}>{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>私有云部署</div>
      </aside>
      <main className="flex-1 px-[3cqw] py-[2.8cqw] flex flex-col min-w-0">
        <div className="flex items-center gap-[1.2cqw] pr-[13cqw]">
          <span className={`font-bold text-slate-900 whitespace-nowrap ${H}`}>Agent</span>
          <span className={`rounded-full bg-teal-50 text-teal-700 px-[1.4cqw] py-[0.5cqw] whitespace-nowrap ${S}`}>全部 10 · 启用中 9</span>
          <span className={`ml-auto rounded-[1cqw] bg-slate-900 text-white px-[1.6cqw] py-[0.7cqw] whitespace-nowrap ${S}`}>创建 Agent</span>
        </div>
        <div className="mt-[2cqw] grid grid-cols-4 gap-[1.4cqw]">
          <Stat n="10" label="Agent 数量" color="#0F766E" />
          <Stat n="16" label="创作作品已上架" color="#7C3AED" />
          <Stat n="39" label="总对话" color="#0284C7" />
          <Stat n="4" label="模型提供商" color="#EA580C" />
        </div>
        <div className="mt-[1.8cqw] grid grid-cols-3 gap-[1.4cqw]">
          {agents.map(([name, role, desc, color]) => (
            <div key={name} className="rounded-[1.2cqw] bg-white border border-slate-200 p-[1.5cqw] shadow-sm">
              <div className="flex items-center gap-[0.8cqw]">
                <span className="w-[1.1cqw] h-[1.1cqw] rounded-full shrink-0" style={{ backgroundColor: color }} />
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
  return (
    <div className="flex w-full h-full text-white" style={{ background: 'linear-gradient(120deg,#083B57 0%,#0B6E7E 52%,#0FA38E 100%)' }}>
      <section className="w-[60%] px-[3.5cqw] py-[3.2cqw] flex flex-col">
        <div className={`font-bold whitespace-nowrap ${H}`}>HIS 医院信息系统</div>
        <div className={`mt-[0.6cqw] text-white/80 whitespace-nowrap ${T}`}>全院业务一体化工作台 · 工号登录 · 数据权限 · 操作留痕</div>
        <div className="mt-[2.2cqw] grid grid-cols-3 gap-[1.3cqw]">
          {[
            ['门诊与临床', '挂号分诊', '门诊输液', '医生站', '患者主索引'],
            ['住院与药事', '住院登记', '床位预约', '医嘱闭环', '药房审方发药'],
            ['权限与治理', '组织机构', '角色权限', '数据权限', '审计留痕'],
          ].map(([h, ...items]) => (
            <div key={h} className="rounded-[1.3cqw] bg-white/12 border border-white/20 p-[1.6cqw]">
              <div className={`font-semibold whitespace-nowrap ${T}`}>{h}</div>
              <div className="mt-[1cqw] flex flex-col gap-[0.7cqw]">
                {items.map((x) => (
                  <span key={x} className={`rounded-full bg-white/15 px-[1.2cqw] py-[0.45cqw] whitespace-nowrap ${S}`}>{x}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={`mt-auto pl-[4.5cqw] flex items-center gap-[1cqw] whitespace-nowrap ${S}`}>
          <span className="rounded-full bg-white/15 px-[1.4cqw] py-[0.55cqw]">人员管理</span>
          <span className="rounded-full bg-white/15 px-[1.4cqw] py-[0.55cqw]">收费结算</span>
          <span className="rounded-full bg-white/15 px-[1.4cqw] py-[0.55cqw]">药事全流程</span>
          <span className="rounded-full bg-emerald-400/25 text-emerald-100 px-[1.4cqw] py-[0.55cqw]">● 系统在线</span>
        </div>
      </section>
      <section className="flex-1 flex items-center justify-center pr-[3.5cqw] pt-[4.5cqw]">
        <div className="w-full rounded-[1.8cqw] bg-white text-slate-800 p-[2.6cqw] shadow-xl">
          <div className={`font-semibold whitespace-nowrap text-[2.6cqw]`}>欢迎登录</div>
          <div className={`mt-[0.5cqw] text-slate-500 whitespace-nowrap ${S}`}>临床 · 住院 · 药事 · 治理，一个入口</div>
          <div className={`mt-[1.6cqw] rounded-[1cqw] border border-slate-200 px-[1.6cqw] py-[1.1cqw] text-slate-400 whitespace-nowrap ${S}`}>请输入账号（如工号）</div>
          <div className={`mt-[1.1cqw] rounded-[1cqw] border border-slate-200 px-[1.6cqw] py-[1.1cqw] text-slate-400 whitespace-nowrap ${S}`}>请输入密码</div>
          <div className={`mt-[1.1cqw] flex justify-between text-slate-500 whitespace-nowrap ${S}`}><span>☑ 记住我</span><span>忘记密码？</span></div>
          <div className={`mt-[1.5cqw] rounded-[1cqw] bg-[#0B6E7E] text-white text-center py-[1.1cqw] font-semibold whitespace-nowrap ${T}`}>登 录</div>
        </div>
      </section>
    </div>
  );
}

function AppointmentReal() {
  const slots: Array<[string, string, number, number]> = [
    ['CT 组 · 64排', '08:00-08:30', 3, 6],
    ['CT 组 · 64排', '08:30-09:00', 1, 6],
    ['MRI 组 · 1.5T', '09:00-09:30', 2, 4],
    ['超声组', '09:30-10:00', 5, 8],
    ['胃镜组', '10:00-10:30', 0, 4],
    ['检验组', '10:30-11:00', 7, 10],
  ];
  return (
    <div className="flex w-full h-full bg-[#F5F7FA] text-slate-800">
      <aside className="w-[23%] shrink-0 bg-[#14213D] text-slate-300 px-[2.2cqw] py-[3cqw] flex flex-col gap-[1.05cqw]">
        <div className={`text-white font-bold whitespace-nowrap ${T}`}>统一预约平台</div>
        {['统一预约中心', '医技集中预约工作站', '医技排班管理台', '医技二次分诊台', '住院床位预约', '陪诊预约与派单', '患者黑名单管理'].map((m, i) => (
          <div key={m} className={`px-[1cqw] py-[0.55cqw] rounded-md whitespace-nowrap ${S} ${i === 1 ? 'bg-white/15 text-white font-semibold' : ''}`}>{m}</div>
        ))}
        <div className={`mt-auto pl-[4.5cqw] text-slate-400 whitespace-nowrap ${S}`}>本地演示模式</div>
      </aside>
      <main className="flex-1 px-[3cqw] py-[2.8cqw] flex flex-col min-w-0">
        <div className="flex items-center gap-[1.2cqw] pr-[13cqw]">
          <span className={`font-bold text-slate-900 whitespace-nowrap text-[2.8cqw]`}>医技集中预约工作站</span>
          <span className={`text-slate-500 whitespace-nowrap ${S}`}>全院患者 · 同设备多单合并</span>
        </div>
        <div className="mt-[1.6cqw] grid grid-cols-4 gap-[1.3cqw]">
          <Stat n="7" label="待预约申请单" color="#B45309" />
          <Stat n="1" label="已预约" color="#047857" />
          <Stat n="6" label="执行科室" color="#0369A1" />
          <Stat n="3" label="来源 门诊/住院/体检" color="#7C3AED" />
        </div>
        <div className="mt-[1.6cqw] flex gap-[1cqw]">
          {['放射', '检验', '超声', '病理', '电生理', '核医学'].map((c, i) => (
            <span key={c} className={`rounded-full px-[1.5cqw] py-[0.5cqw] whitespace-nowrap ${S} ${i === 0 ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{c}</span>
          ))}
          <span className={`ml-auto rounded-full bg-red-50 text-red-600 px-[1.4cqw] py-[0.5cqw] whitespace-nowrap ${S}`}>加急优先</span>
        </div>
        <div className="mt-[1.5cqw] grid grid-cols-3 gap-[1.3cqw]">
          {slots.map(([g, time, left, total]) => (
            <div key={g + time} className={`rounded-[1.2cqw] border p-[1.4cqw] shadow-sm ${left === 0 ? 'bg-slate-100 border-slate-200' : 'bg-white border-slate-200'}`}>
              <div className={`font-semibold whitespace-nowrap ${T} ${left === 0 ? 'text-slate-400' : 'text-slate-900'}`}>{g}</div>
              <div className={`mt-[0.4cqw] text-slate-500 whitespace-nowrap ${S}`}>{time}</div>
              <div className="mt-[0.9cqw] h-[0.9cqw] rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${((total - left) / total) * 100}%`, backgroundColor: left === 0 ? '#94A3B8' : left <= 1 ? '#DC2626' : '#059669' }} />
              </div>
              <div className={`mt-[0.6cqw] whitespace-nowrap font-medium ${S} ${left === 0 ? 'text-slate-400' : left <= 1 ? 'text-red-600' : 'text-emerald-700'}`}>
                {left === 0 ? '已满号' : `剩余 ${left} / ${total} 号`}
              </div>
            </div>
          ))}
        </div>
        <div className={`mt-auto flex items-center gap-[1cqw] text-slate-500 whitespace-nowrap ${S}`}>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">二次分诊 · 叫号屏推送</span>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">床位预留看板</span>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">陪诊派单</span>
          <span className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.5cqw]">爽约黑名单</span>
        </div>
      </main>
    </div>
  );
}

function IhReal() {
  return (
    <div className="flex flex-col w-full h-full bg-[#F4F9FC] text-slate-800">
      <div className={`flex items-center gap-[2cqw] px-[3cqw] py-[1.7cqw] pr-[14cqw] bg-white border-b border-slate-200 whitespace-nowrap ${S}`}>
        <span className={`font-bold text-sky-700 ${T}`}>云杉互联网医院</span>
        {['门诊首页', '智能预问诊', '科室介绍', '专家医生', '预约挂号', '我的看诊'].map((m, i) => (
          <span key={m} className={i === 0 ? 'text-sky-700 font-semibold' : 'text-slate-500'}>{m}</span>
        ))}
        <span className="ml-auto rounded-full bg-sky-600 text-white px-[1.6cqw] py-[0.5cqw]">周敏 · 患者</span>
      </div>
      <main className="flex-1 px-[3.5cqw] py-[2.6cqw] flex flex-col">
        <div className="flex items-end gap-[2cqw]">
          <div>
            <div className={`font-bold text-slate-900 whitespace-nowrap ${H}`}>科学分诊导医，让每一次就诊更从容</div>
            <div className={`mt-[0.7cqw] text-slate-500 whitespace-nowrap ${S}`}>门诊 08:00–17:30 节假日照常 · 24 小时急诊急救与医生咨询</div>
          </div>
          <div className="ml-auto flex gap-[1.2cqw]">
            <Stat n="33" label="医生待接诊" color="#0369A1" />
            <Stat n="9" label="问诊中" color="#EA580C" />
            <Stat n="42" label="历史病历归档" color="#047857" />
          </div>
        </div>
        <div className="mt-[2.2cqw] grid grid-cols-4 gap-[1.5cqw]">
          {[
            ['智能预问诊', '结构化五步生成摘要', '#0284C7'],
            ['预约挂号', '选科室 · 选专家 · 选时段', '#059669'],
            ['我的处方', '院内/流转 · 药师审核配送', '#7C3AED'],
            ['就医记录', 'EHR 台账 · 病历归档', '#DB2777'],
          ].map(([h, b, color]) => (
            <div key={h} className="rounded-[1.5cqw] bg-white border border-sky-100 px-[1.6cqw] py-[1.7cqw] shadow-sm">
              <div className={`font-semibold whitespace-nowrap ${T}`} style={{ color }}>{h}</div>
              <div className={`mt-[0.6cqw] text-slate-500 whitespace-nowrap ${S}`}>{b}</div>
            </div>
          ))}
        </div>
        <div className="mt-[2cqw] rounded-[1.5cqw] bg-white border border-slate-200 px-[2cqw] py-[1.4cqw] flex items-center gap-[1.2cqw] shadow-sm">
          <span className={`text-slate-400 whitespace-nowrap ${S}`}>输入不适症状，例如胸闷气短、胃部反酸，为您匹配就诊科室</span>
          {['咳嗽发热', '头晕头痛', '关节疼痛'].map((w) => (
            <span key={w} className={`rounded-full bg-sky-50 text-sky-700 px-[1.2cqw] py-[0.4cqw] whitespace-nowrap ${S}`}>{w}</span>
          ))}
          <span className={`ml-auto shrink-0 rounded-full bg-orange-500 text-white px-[2cqw] py-[0.7cqw] font-semibold whitespace-nowrap ${S}`}>开始问诊</span>
        </div>
        <div className={`mt-[1.9cqw] flex items-center gap-[1cqw] text-slate-600 whitespace-nowrap ${S}`}>
          {['① 线上预问诊', '② 确认摘要挂号', '③ 线上缴费', '④ 按时到院报到', '⑤ 记录回溯续方'].map((x) => (
            <span key={x} className="rounded-full bg-white border border-slate-200 px-[1.4cqw] py-[0.55cqw]">{x}</span>
          ))}
          <span className="ml-auto rounded-full bg-emerald-50 text-emerald-700 px-[1.4cqw] py-[0.55cqw]">医生 / 药师 / 管理后台已开通</span>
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
