import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  Clock,
  HeartPulse,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import { PATIENT_INFO, TLS_RED_FLAGS } from '../data/clinicalData';
import {
  CalendarDay,
  ConcomitantMed,
  DemoScenarioId,
  InterruptionOption,
  LabRecord,
  MissedDoseOption,
} from '../types';

interface TabSafetyProps {
  scenario: DemoScenarioId;
  todayCalendarDay: CalendarDay;
  doseTaken: boolean;
  doseTakenTime: string | null;
  interruptionChoice: InterruptionOption;
  onSelectInterruption: (opt: InterruptionOption) => void;
  latestLab: LabRecord;
  meds: ConcomitantMed[];
}

export const TabSafety: React.FC<TabSafetyProps> = ({
  scenario,
  todayCalendarDay,
  doseTaken,
  doseTakenTime,
  interruptionChoice,
  onSelectInterruption,
  latestLab,
  meds,
}) => {
  const [missedChoice, setMissedChoice] = useState<MissedDoseOption>('lt8h');
  const [checkedFlags, setCheckedFlags] = useState<string[]>([]);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  const toggleFlag = (id: string) => {
    setCheckedFlags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasRedFlags = checkedFlags.length > 0;
  const checkedFlagTitles = TLS_RED_FLAGS.filter((f) => checkedFlags.includes(f.id)).map(
    (f) => f.title
  );

  return (
    <div className="space-y-3.5 pb-4">
      {/* PV Compliance Header Strip */}
      <section className="rounded-2xl bg-[#EEF3F8] border border-[#DCE5F0] px-3.5 py-2.5">
        <p className="text-[12.5px] leading-relaxed text-[#08264B] font-medium">
          固定规则防呆指引 · 仅提供说明书标准路径选项，不设自由文本症状输入框；遇任何不适请直接联系经治医生。
        </p>
      </section>

      {/* 1. Missed Dose / Vomiting Deterministic Selector */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-center gap-2 mb-2.5">
          <Clock className="w-4.5 h-4.5 text-[#08264B] shrink-0" />
          <h2 className="text-[16px] font-bold text-[#08264B]">漏服或服药后呕吐处置</h2>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'lt8h' as const, label: '漏服 < 8h' },
            { id: 'gte8h' as const, label: '漏服 ≥ 8h' },
            { id: 'vomit' as const, label: '服药后呕吐' },
          ].map((opt) => {
            const active = missedChoice === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMissedChoice(opt.id)}
                className={`min-h-[44px] px-2 rounded-xl text-[13.5px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#08264B] text-white border-[#08264B]'
                    : 'bg-[#F7F9FB] text-[#28334A] border-slate-200 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {missedChoice === 'lt8h' && (
          <div className="mt-3 rounded-xl bg-[#EBF6F8] border border-[#B2DCE5] p-3.5">
            <p className="text-[14px] font-bold text-[#004E60]">
              距常规服药时间未超过 8 小时：尽快随餐补服
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#1F3D47]">
              请尽快随正餐整片补服今日完整剂量（切勿掰开或压碎），并于次日恢复原定常规时间继续服药。
            </p>
          </div>
        )}

        {missedChoice === 'gte8h' && (
          <div className="mt-3 rounded-xl bg-[#FFF6E6] border border-[#ECCB8B] p-3.5">
            <p className="text-[14px] font-bold text-[#8A5000]">
              距常规服药时间已达或超过 8 小时：跳过本次，严禁补服
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#6E4000]">
              请直接跳过今日剂量，严禁补服，更不可在次日服用双倍剂量！次日按原计划时间恢复正常单日剂量即可。
            </p>
          </div>
        )}

        {missedChoice === 'vomit' && (
          <div className="mt-3 rounded-xl bg-[#FFF6E6] border border-[#ECCB8B] p-3.5">
            <p className="text-[14px] font-bold text-[#8A5000]">
              服药后发生呕吐：当日严禁额外补服
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#6E4000]">
              当日切勿再补服额外药片，请于次日按原定时间恢复常规剂量。若反复呕吐导致无法正常进食或饮水，请立即联系经治医生。
            </p>
          </div>
        )}
      </section>

      {/* 2. Treatment Interruption Days Selector */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4.5 h-4.5 text-[#D52B1E] shrink-0" />
            <h2 className="text-[16px] font-bold text-[#08264B]">停药中断天数核查</h2>
          </div>
          {scenario === 'interruption' && (
            <span className="text-[12px] font-bold text-[#D52B1E]">演练预警激活中</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectInterruption('1to7')}
            className={`min-h-[46px] px-3 rounded-xl text-[14px] font-bold border transition-colors cursor-pointer ${
              interruptionChoice === '1to7'
                ? 'bg-[#00677F] text-white border-[#00677F]'
                : 'bg-[#F7F9FB] text-[#28334A] border-slate-200 hover:border-slate-300'
            }`}
          >
            停药 1–7 天
          </button>
          <button
            type="button"
            onClick={() => onSelectInterruption('gt7')}
            className={`min-h-[46px] px-3 rounded-xl text-[14px] font-bold border transition-colors cursor-pointer ${
              interruptionChoice === 'gt7'
                ? 'bg-[#7A1238] text-white border-[#7A1238]'
                : 'bg-[#F7F9FB] text-[#28334A] border-slate-200 hover:border-slate-300'
            }`}
          >
            停药 &gt; 7 天
          </button>
        </div>

        {interruptionChoice === '1to7' && (
          <div className="mt-3 rounded-xl bg-[#EBF6F8] border border-[#B2DCE5] p-3.5">
            <p className="text-[14.5px] font-bold text-[#004E60]">
              连续停药 1–7 天：联系医生确认后按医嘱恢复
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#1F3D47]">
              请先联系经治医生说明停药原因并核对近期化验与水化情况；经医生确认无异常后，通常可按停药前原剂量恢复治疗，切勿自行加量。
            </p>
          </div>
        )}

        {interruptionChoice === 'gt7' && (
          <div className="mt-3 rounded-2xl bg-[#FDF0F4] border-2 border-[#A61B3A] p-4">
            <div className="flex items-start gap-2.5">
              <AlertOctagon className="w-5 h-5 text-[#A61B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[15.5px] font-bold text-[#7A1238]">
                  高危红紫预警：停药超过 7 天，严禁自行恢复高剂量！
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed font-medium text-[#5E112C]">
                  爬坡期连续中断服药超过 7 天，直接恢复原高剂量（如当前 {todayCalendarDay.doseMg} mg 或更高剂量）可导致严重肿瘤溶解综合征 (TLS)。
                </p>
                <ul className="mt-2 space-y-1 text-[13px] font-semibold text-[#7A1238]">
                  <li>• 立即暂停自行服药与任何加量计划</li>
                  <li>• 尽快联系经治血液科医生重新评估 TLS 风险</li>
                  <li>• 需遵医嘱从低剂量重新启动爬坡、水化及采血监测</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. TLS Red-Flag Deterministic Checkboxes (NO Free-Text Box) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4.5 h-4.5 text-[#D52B1E] shrink-0" />
            <h2 className="text-[16px] font-bold text-[#08264B]">TLS 警示症状自查清单</h2>
          </div>
          {hasRedFlags && (
            <span className="text-[12.5px] font-bold text-[#D52B1E] font-mono-num">
              已勾选 {checkedFlags.length} 项
            </span>
          )}
        </div>
        <p className="text-[12.5px] text-[#637083] mb-3">
          若出现以下任一情况，请勾选并立即按提示就医：
        </p>

        <div className="space-y-2">
          {TLS_RED_FLAGS.map((flag) => {
            const isChecked = checkedFlags.includes(flag.id);
            return (
              <button
                key={flag.id}
                type="button"
                onClick={() => toggleFlag(flag.id)}
                className={`w-full min-h-[56px] rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isChecked
                    ? 'bg-[#FDF2F2] border-[#D52B1E]'
                    : 'bg-[#F7F9FB] border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <p
                    className={`text-[15px] font-bold ${
                      isChecked ? 'text-[#A51B12]' : 'text-[#08264B]'
                    }`}
                  >
                    {flag.title}
                  </p>
                  <p className="text-[12px] text-[#637083] mt-0.5 leading-snug">
                    {flag.detail}
                  </p>
                </div>
                <span
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'bg-[#D52B1E] border-[#D52B1E] text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Immediate Urgent Medical Guidance Panel */}
        {hasRedFlags ? (
          <div className="mt-3.5 rounded-2xl bg-[#D52B1E] text-white p-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-white shrink-0 mt-0.5" />
              <div>
                <p className="text-[15.5px] font-bold">
                  检测到高危警示信号 · 请立即就医！
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-white/95">
                  您已勾选：{checkedFlagTitles.join('、')}。请立即暂停下一次服药或加量，尽快前往急诊或联系经治血液科医生（并同步通知家属王女士），接诊时请直接出示下方急救卡。
                </p>
                <button
                  type="button"
                  onClick={() => setEmergencyModalOpen(true)}
                  className="mt-3 w-full min-h-[46px] rounded-xl bg-white text-[#B81F15] hover:bg-slate-100 text-[14.5px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4.5 h-4.5" />
                  <span>出示「百悦达用药与最近化验急救卡」</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="mt-3.5 w-full min-h-[46px] rounded-xl border border-[#08264B] bg-white hover:bg-[#EEF3F8] text-[#08264B] text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-[#D52B1E]" />
            <span>预览「百悦达用药与最近化验急救卡」</span>
          </button>
        )}
      </section>

      {/* Emergency Medical Card Modal */}
      {emergencyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="百悦达用药与最近化验急救卡"
        >
          <div className="w-full max-w-[384px] max-h-[90%] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border-2 border-[#D52B1E]">
            {/* Urgent Red Header */}
            <div className="px-4 py-3.5 bg-[#D52B1E] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <div>
                  <h3 className="text-[16px] font-bold">百悦达用药与最近化验急救卡</h3>
                  <p className="text-[11.5px] text-white/90">
                    请直接向急诊 / 血液科接诊医生出示本页
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(false)}
                aria-label="关闭急救卡"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white/90 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-[13.5px]">
              {/* Core Drug Alert */}
              <div className="rounded-xl bg-[#FDF2F2] border border-[#F2C2BE] p-3">
                <p className="text-[12px] font-semibold text-[#9F1D13]">正在使用靶向抗肿瘤药（高 TLS 监测关注）</p>
                <p className="mt-1 text-[16px] font-bold text-[#08264B]">
                  百悦达®（索托克拉片 / Sonrotoclax）
                </p>
                <p className="mt-0.5 text-[13px] text-[#28334A]">
                  BCL-2 抑制剂 · 当前阶段：W{todayCalendarDay.week} D{todayCalendarDay.dayInWeek}（
                  <span className="font-mono-num font-bold text-[#D52B1E]">{todayCalendarDay.doseMg} mg</span>
                  ） · {doseTaken ? `最近服药：今日 ${doseTakenTime}` : '今日尚未服药'}
                </p>
                <p className="mt-1.5 text-[12.5px] font-bold text-[#D52B1E]">
                  ⚠ 禁用提示：起始及爬坡期禁用强效 CYP3A 抑制剂（如伏立康唑、克拉霉素等）
                </p>
              </div>

              {/* Checked Red Flags if any */}
              {hasRedFlags && (
                <div className="rounded-xl bg-[#FFF6E6] border border-[#ECCB8B] p-3">
                  <p className="text-[12px] font-bold text-[#8A5000]">患者当前勾选警示症状：</p>
                  <p className="mt-1 text-[14px] font-bold text-[#9F1D13]">
                    {checkedFlagTitles.join(' · ')}
                  </p>
                </div>
              )}

              {/* Patient Info */}
              <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-100">
                <div>
                  <p className="text-[11.5px] text-[#637083]">患者信息</p>
                  <p className="font-bold text-[#08264B]">
                    {PATIENT_INFO.name} · {PATIENT_INFO.age}岁
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#637083]">诊断与 TLS 分层</p>
                  <p className="font-bold text-[#08264B]">
                    {PATIENT_INFO.indication} · {PATIENT_INFO.tlsRisk}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#637083]">经治科室</p>
                  <p className="font-semibold text-[#28334A]">{PATIENT_INFO.attendingDept}</p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#637083]">紧急家属联系人</p>
                  <p className="font-semibold text-[#00677F]">{PATIENT_INFO.familyContact}（已绑定）</p>
                </div>
              </div>

              {/* Latest Labs */}
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <p className="text-[12.5px] font-bold text-[#08264B]">最近一次血生化（TLS 五项）</p>
                  <span className="text-[11.5px] text-[#637083] font-mono-num">
                    {latestLab.rampDay} · {latestLab.dateTime}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { label: '血钾', item: latestLab.potassium, d: 1 },
                    { label: '尿酸', item: latestLab.uricAcid, d: 0 },
                    { label: '血磷', item: latestLab.phosphorus, d: 2 },
                    { label: '血钙', item: latestLab.calcium, d: 2 },
                    { label: '肌酐', item: latestLab.creatinine, d: 0 },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className={`rounded-xl p-2 border ${
                        m.item.status !== 'normal'
                          ? 'bg-[#FDF2F2] border-[#EAB5B0]'
                          : 'bg-[#F7F9FB] border-slate-200'
                      }`}
                    >
                      <p className="text-[10.5px] text-[#637083]">{m.label}</p>
                      <p
                        className={`mt-0.5 text-[13px] font-bold font-mono-num ${
                          m.item.status !== 'normal' ? 'text-[#B81F15]' : 'text-[#08264B]'
                        }`}
                      >
                        {m.d === 0 ? m.item.value : m.item.value.toFixed(m.d)}
                        {m.item.status === 'high' ? '↑' : m.item.status === 'low' ? '↓' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Current Meds */}
              <div className="pt-1">
                <p className="text-[12px] text-[#637083]">
                  当前在用合并药：{meds.map((m) => `${m.name} ${m.dosage}`).join('、')}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 bg-[#F7F9FB]">
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#08264B] text-white text-[14.5px] font-bold cursor-pointer"
              >
                关闭急救卡
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
