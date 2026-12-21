import React from 'react';
import type { OwnProductIconKind } from './OwnProductCover';

/**
 * 自研产品封面 v4（2026-12-21）：精致版。
 * 不再把整页密集 UI 缩进小卡——大字标题、留白、少量大元素，
 * 真实页面只取最有辨识度的画面与真实数据。带轻动效。
 * 字号 cqw 等比缩放；右上预留徽章安全区。
 */

const d = (i: number) => ({ animationDelay: `${i * 140}ms` });

function LyraReal() {
  return (
    <div className="own-anim-pan relative flex flex-col w-full h-full overflow-hidden text-white" style={{ background: 'linear-gradient(130deg,#0B1220 0%,#123B3A 55%,#0F766E 130%)' }}>
      <div className="absolute -right-[8cqw] -top-[14cqw] w-[42cqw] h-[42cqw] rounded-full bg-teal-400/20 blur-2xl" />
      <div className="absolute right-[16cqw] bottom-[-18cqw] w-[36cqw] h-[36cqw] rounded-full bg-violet-500/20 blur-2xl" />
      <main className="relative flex-1 px-[5cqw] py-[4.5cqw] flex flex-col">
        <div className="own-anim-in flex items-center gap-[1.6cqw]" style={d(0)}>
          <span className="w-[5cqw] h-[5cqw] rounded-[1.4cqw] bg-teal-400 text-slate-900 flex items-center justify-center font-black text-[3cqw]">L</span>
          <span className="font-bold text-[3.4cqw] tracking-wide">LYRA <span className="text-white/50 font-medium">私有云工作台</span></span>
        </div>
        <div className="own-anim-in mt-[3.2cqw] font-black leading-tight text-[5.6cqw]" style={d(1)}>
          一支 AI 团队<br />在医院里上班
        </div>
        <div className="mt-[3.4cqw] flex gap-[4.5cqw]">
          {[['10', 'Agent'], ['16', '创作作品'], ['39', '总对话']].map(([n, l], i) => (
            <div key={l} className="own-anim-in" style={d(i + 2)}>
              <div className="font-black leading-none text-[5cqw]">{n}</div>
              <div className="mt-[0.8cqw] text-white/60 text-[2.2cqw]">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-auto flex gap-[1.4cqw]">
          {['入院登记助手', '门诊AI助手', 'PD-产品经理'].map((x, i) => (
            <span key={x} className="own-anim-in own-anim-float rounded-full bg-white/10 border border-white/20 px-[2.2cqw] py-[1cqw] text-[2.2cqw] whitespace-nowrap" style={d(i + 4)}>
              <span className="text-emerald-300">●</span> {x}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}

function EhrReal() {
  const tiles: Array<[string, string]> = [
    ['医生站', '#059669'], ['门诊医生站', '#7C3AED'], ['挂号分诊台', '#0F766E'],
    ['收费工作台', '#D97706'], ['退费工作台', '#EA580C'], ['科室维护', '#0369A1'],
  ];
  return (
    <div className="own-anim-pan relative flex flex-col w-full h-full overflow-hidden" style={{ background: 'linear-gradient(125deg,#EFF6FF 0%,#F0FDF9 60%,#ECFDF5 100%)' }}>
      <main className="relative flex-1 px-[5cqw] py-[4.5cqw] flex flex-col">
        <div className="own-anim-in flex items-center gap-[1.4cqw] text-[2.3cqw] text-sky-700 font-medium" style={d(0)}>
          <span className="w-[4.2cqw] h-[4.2cqw] rounded-[1.2cqw] bg-sky-600 text-white flex items-center justify-center font-black text-[2.4cqw]">H</span>
          HIS 医院信息系统 · 工作台
        </div>
        <div className="mt-[2.6cqw] flex items-end gap-[3cqw]">
          <div className="own-anim-in font-black text-slate-900 leading-tight text-[5.4cqw]" style={d(1)}>下午好，管理员</div>
          <div className="own-anim-in pb-[0.6cqw]" style={d(2)}>
            <span className="font-black text-sky-700 text-[4.6cqw] leading-none">55</span>
            <span className="text-slate-500 text-[2.2cqw]"> 可用入口</span>
          </div>
        </div>
        <div className="own-anim-in mt-[1.4cqw] text-slate-500 text-[2.4cqw]" style={d(2)}>累了就歇一歇，效率从来不是熬出来的。</div>
        <div className="mt-auto grid grid-cols-3 gap-[1.8cqw]">
          {tiles.map(([h, c], i) => (
            <div key={h} className="own-anim-in rounded-[2cqw] bg-white/90 border border-white shadow-sm px-[2.4cqw] py-[2.2cqw]" style={d(i + 3)}>
              <div className="w-[1.6cqw] h-[1.6cqw] rounded-full mb-[1.2cqw]" style={{ backgroundColor: c }} />
              <div className="font-bold text-slate-900 text-[2.7cqw] whitespace-nowrap">{h}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function AppointmentReal() {
  const days: Array<[string, string, string]> = [
    ['13', '无排班', '#94A3B8'], ['14', '有号·不足', '#D97706'], ['15', '✓ 2段', '#059669'],
    ['16', '✓ 4段', '#059669'], ['17', '✓ 9段', '#059669'], ['18', '✓ 8段', '#059669'], ['19', '无排班', '#94A3B8'],
  ];
  return (
    <div className="own-anim-pan relative flex flex-col w-full h-full overflow-hidden bg-[#0A1628] text-white">
      <div className="absolute -left-[10cqw] -bottom-[16cqw] w-[40cqw] h-[40cqw] rounded-full bg-blue-600/25 blur-2xl" />
      <main className="relative flex-1 px-[5cqw] py-[4.5cqw] flex flex-col">
        <div className="own-anim-in flex items-center gap-[1.4cqw] text-[2.3cqw] text-blue-200 font-medium" style={d(0)}>
          <span className="w-[4.2cqw] h-[4.2cqw] rounded-[1.2cqw] bg-blue-600 text-white flex items-center justify-center font-black text-[2.4cqw]">预</span>
          统一预约平台 · 医技集中预约
        </div>
        <div className="own-anim-in mt-[2.8cqw] font-black leading-tight text-[5.4cqw]" style={d(1)}>
          7 张申请单<br />一次约完
        </div>
        <div className="own-anim-in mt-[1.6cqw] text-blue-100/70 text-[2.4cqw]" style={d(2)}>同设备多单合并 · 3.0T 磁共振预约组</div>
        <div className="mt-auto grid grid-cols-7 gap-[1.2cqw]">
          {days.map(([date, st, c], i) => (
            <div key={date} className={`own-anim-pop rounded-[1.6cqw] px-[0.4cqw] py-[1.8cqw] text-center ${i === 0 ? 'bg-blue-600' : 'bg-white/10 border border-white/10'}`} style={{ animationDelay: `${i * 120}ms` }}>
              <div className="font-black text-[3.4cqw] leading-none">{date}</div>
              <div className="mt-[0.9cqw] text-[1.9cqw] whitespace-nowrap" style={{ color: i === 0 ? '#BFDBFE' : c }}>{st}</div>
            </div>
          ))}
        </div>
        <div className="own-anim-in mt-[2.2cqw] flex items-center gap-[1.4cqw] text-[2.3cqw]" style={d(5)}>
          <span className="rounded-full bg-emerald-500/20 text-emerald-300 px-[2.2cqw] py-[0.9cqw]">● 已预约 动态心电图 08:30</span>
          <span className="text-white/50">改约 / 加号 / 取消</span>
        </div>
      </main>
    </div>
  );
}

function IhReal() {
  return (
    <div className="own-anim-pan relative flex flex-col w-full h-full overflow-hidden text-white">
      <img src="/ih-hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(100deg, rgba(6,42,66,.92) 0%, rgba(6,42,66,.72) 48%, rgba(6,42,66,.18) 100%)' }} />
      <main className="relative flex-1 px-[5cqw] py-[4.5cqw] flex flex-col">
        <div className="own-anim-in flex items-center gap-[1.4cqw] text-[2.3cqw] font-medium" style={d(0)}>
          <span className="w-[4.2cqw] h-[4.2cqw] rounded-[1.2cqw] bg-teal-500 text-white flex items-center justify-center font-black text-[2.6cqw]">✚</span>
          云杉互联网医院
        </div>
        <div className="own-anim-in mt-[3.4cqw] font-black leading-tight text-[5.6cqw]" style={d(1)}>
          科学分诊导医<br />让每一次就诊更从容
        </div>
        <div className="own-anim-in mt-[1.8cqw] text-white/75 text-[2.4cqw]" style={d(2)}>智能预问诊 · 在线挂号 · 电子病历回溯</div>
        <div className="mt-auto flex gap-[1.4cqw]">
          {['智能预问诊', '预约挂号', '就医记录', '健康档案'].map((x, i) => (
            <span key={x} className="own-anim-in own-anim-float rounded-[1.6cqw] bg-white/95 text-slate-800 font-semibold px-[2.4cqw] py-[1.6cqw] text-[2.4cqw] whitespace-nowrap shadow-sm" style={d(i + 3)}>{x}</span>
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
