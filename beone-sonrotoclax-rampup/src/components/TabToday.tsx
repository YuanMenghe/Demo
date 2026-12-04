import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  Minus,
  Plus,
  ShieldAlert,
  Utensils,
} from 'lucide-react';
import { DOSE_LADDER, PATIENT_INFO } from '../data/clinicalData';
import { CalendarDay, DemoScenarioId } from '../types';
import { TabletDoseVisual, TabletSpecReferenceStrip } from './TabletGraphic';

interface TabTodayProps {
  scenario: DemoScenarioId;
  todayCalendarDay: CalendarDay;
  activeStepIndex: number;
  doseTaken: boolean;
  doseTakenTime: string | null;
  countdownSeconds: number;
  onConfirmDose: () => void;
  onUndoDose: () => void;
  hydrationCups: number;
  onChangeHydration: (delta: number) => void;
  allopurinolTaken: boolean;
  onToggleAllopurinol: () => void;
  preLabDone: boolean;
  onTogglePreLab: () => void;
  doctorCleared: boolean;
  onToggleDoctorCleared: () => void;
  onJumpToOcr: () => void;
  onJumpToSafety: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TabToday: React.FC<TabTodayProps> = ({
  scenario,
  todayCalendarDay,
  activeStepIndex,
  doseTaken,
  doseTakenTime,
  countdownSeconds,
  onConfirmDose,
  onUndoDose,
  hydrationCups,
  onChangeHydration,
  allopurinolTaken,
  onToggleAllopurinol,
  preLabDone,
  onTogglePreLab,
  doctorCleared,
  onToggleDoctorCleared,
  onJumpToOcr,
  onJumpToSafety,
}) => {
  const [showAllTablets, setShowAllTablets] = useState(false);

  const isIncreaseDay = scenario === 'increase';
  const isInterruption = scenario === 'interruption';
  const hydrationMl = hydrationCups * 250;
  const hydrationPct = Math.min(100, Math.round((hydrationCups / 8) * 100));

  const weekGroups = [
    { week: 'W1', indices: [0, 1] },
    { week: 'W2', indices: [2, 3] },
    { week: 'W3', indices: [4, 5] },
    { week: 'W4', indices: [6, 7] },
    { week: 'W5+', indices: [8] },
  ];

  return (
    <div className="space-y-3.5 pb-4">
      {/* Patient Strip */}
      <section className="rounded-2xl bg-[#EEF3F8] px-3.5 py-3 border border-[#DCE5F0]">
        <p className="text-[13.5px] leading-[1.55] font-medium text-[#08264B]">
          {PATIENT_INFO.name} · {PATIENT_INFO.age}岁 · {PATIENT_INFO.indication} · 基线 TLS {PATIENT_INFO.tlsRisk} · {PATIENT_INFO.setting}
        </p>
        <p className="mt-1 text-[12.5px] text-[#00677F] font-medium">
          已绑定家属：{PATIENT_INFO.familyContact}（同步提醒中）
        </p>
      </section>

      {/* Scenario 3 Interruption Lockout Banner */}
      {isInterruption && (
        <section className="rounded-2xl bg-[#FDF2F2] border border-[#F2C2BE] p-4">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#D52B1E] shrink-0 mt-0.5" />
            <div className="flex-1">
              <h2 className="text-[16px] font-bold text-[#9F1D13]">
                停药超过 7 天预警 · 已锁定今日原剂量服药
              </h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-[#7A1B14]">
                检测到连续停药超过 7 天，严禁自行恢复 10 mg 或更高剂量，以免诱发严重肿瘤溶解综合征 (TLS)。请立即联系经治医生重新评估爬坡起点。
              </p>
              <button
                type="button"
                onClick={onJumpToSafety}
                className="mt-3 w-full min-h-[44px] rounded-xl bg-[#D52B1E] hover:bg-[#B82318] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>前往「异常防呆」查看处置指引</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 4-Week 8-Step Dose Ladder Bar */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-baseline justify-between mb-2.5">
          <h2 className="text-[15px] font-bold text-[#08264B]">4 周 8 步爬坡阶梯</h2>
          <span className="text-[12.5px] text-[#637083] font-mono-num">
            当前第 {activeStepIndex + 1}/8 步 · W{todayCalendarDay.week} D{todayCalendarDay.dayInWeek}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1">
          {weekGroups.map((group) => (
            <div key={group.week} className="flex flex-col">
              <span className="text-[11px] font-semibold text-[#637083] text-center mb-1 font-mono-num">
                {group.week}
              </span>
              <div className="flex gap-1">
                {group.indices.map((stepIdx) => {
                  const step = DOSE_LADDER[stepIdx];
                  const isCompleted = stepIdx < activeStepIndex;
                  const isCurrent = stepIdx === activeStepIndex;
                  return (
                    <div
                      key={step.id}
                      className={`flex-1 flex flex-col items-center justify-center rounded-lg py-1.5 px-0.5 border transition-colors ${
                        isCurrent
                          ? isInterruption
                            ? 'bg-[#D52B1E] border-[#D52B1E] text-white'
                            : 'bg-[#08264B] border-[#08264B] text-white shadow-sm'
                          : isCompleted
                          ? 'bg-[#E6F3F6] border-[#B4DBE4] text-[#00677F]'
                          : 'bg-[#F7F9FB] border-slate-200/80 text-[#637083]'
                      }`}
                    >
                      <span className="text-[11px] font-bold font-mono-num leading-none">
                        {step.doseMg}
                      </span>
                      <span
                        className={`text-[9px] mt-0.5 leading-none ${
                          isCurrent
                            ? 'text-white/85'
                            : isCompleted
                            ? 'text-[#00677F]'
                            : 'text-[#637083]'
                        }`}
                      >
                        mg
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[12px] text-[#637083]">
          <span>W1 1→2 · W2 5→10 · W3 20→40 · W4 80→160</span>
          <span className="font-semibold text-[#00677F] font-mono-num">目标 320mg</span>
        </div>
      </section>

      {/* Visual Today's Medication Card */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[12.5px] font-medium text-[#637083]">
              {todayCalendarDay.dateStr} · W{todayCalendarDay.week} D{todayCalendarDay.dayInWeek} · {todayCalendarDay.title}
            </p>
            <h2 className="mt-1 text-[19px] font-bold text-[#08264B] leading-snug">
              今日剂量：
              <span className="font-mono-num text-[#D52B1E]">{todayCalendarDay.doseMg} mg</span>
              <span className="text-[14.5px] font-semibold text-[#28334A] ml-1">
                （{todayCalendarDay.strength} mg 规格 × {todayCalendarDay.tabletCount} 片）
              </span>
            </h2>
          </div>
        </div>

        {/* Tablet Visual Box */}
        <div className="mt-3 rounded-xl bg-[#F7F9FB] border border-slate-200/80 px-3.5 py-4 flex flex-col items-center">
          <TabletDoseVisual
            strength={todayCalendarDay.strength}
            count={todayCalendarDay.tabletCount}
            size="lg"
          />
          <p className="mt-2.5 text-[12px] text-[#637083]">
            规格示意，以实际包装为准
          </p>
        </div>

        {/* Key Meal & Swallow Instruction */}
        <div className="mt-3 rounded-xl bg-[#FFF8EB] border border-[#F2D9A2] px-3.5 py-2.5 flex items-center gap-2.5">
          <Utensils className="w-4.5 h-4.5 text-[#9A5B00] shrink-0" />
          <p className="text-[14px] font-semibold text-[#7A4700]">
            随正餐整片吞服 · 严禁掰开/压碎
          </p>
        </div>

        {/* Primary CTA Button */}
        {!isInterruption && (
          <div className="mt-3.5">
            {!doseTaken ? (
              <button
                type="button"
                onClick={onConfirmDose}
                className="w-full min-h-[50px] rounded-xl bg-[#08264B] hover:bg-[#002147] active:scale-[0.99] text-white text-[16px] font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>确认已随餐服药</span>
              </button>
            ) : (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-[#E8F5F1] border border-[#B0DDD0] px-3.5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#00677F] shrink-0" />
                    <div>
                      <p className="text-[15px] font-bold text-[#004D5E]">
                        今日已完成随餐服药
                      </p>
                      <p className="text-[12.5px] text-[#00677F] font-mono-num">
                        打卡时间：{doseTakenTime} · 已同步推送女儿王女士
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onUndoDose}
                    className="text-[12.5px] font-medium text-[#637083] hover:text-[#08264B] px-2 py-1.5 min-h-[36px] underline underline-offset-2 cursor-pointer"
                  >
                    撤销
                  </button>
                </div>

                {/* Live 4-6h Follow-up Countdown Banner on Dose-Increase Day */}
                {isIncreaseDay && (
                  <div className="rounded-xl bg-[#08264B] text-white p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4.5 h-4.5 text-[#7FD4E6] shrink-0" />
                        <span className="text-[13.5px] font-semibold">
                          服药后 4–6 小时复查采血倒计时
                        </span>
                      </div>
                      <span className="text-[18px] font-bold font-mono-num text-[#FFE082]">
                        {formatCountdown(countdownSeconds)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-white/80">
                      建议复查窗口：今日 13:40 – 15:40（TLS 五项血生化）
                    </p>
                    <button
                      type="button"
                      onClick={onJumpToOcr}
                      className="mt-2.5 w-full min-h-[42px] rounded-lg bg-white text-[#08264B] hover:bg-slate-100 text-[13.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-[#00677F]" />
                      <span>立即去上传 4–6h 复查检验单 (OCR)</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Expandable 4-tablet reference */}
        <button
          type="button"
          onClick={() => setShowAllTablets((prev) => !prev)}
          className="mt-3 w-full min-h-[38px] flex items-center justify-center gap-1 text-[12.5px] font-medium text-[#00677F] hover:text-[#08264B] transition-colors cursor-pointer"
        >
          <span>{showAllTablets ? '收起全部 4 种规格对照' : '查看 1mg / 5mg / 20mg / 80mg 全部规格对照'}</span>
          {showAllTablets ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showAllTablets && <TabletSpecReferenceStrip />}
      </section>

      {/* Dose-Increase Day T-2 to T0 Checklist */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#08264B]">
            {isIncreaseDay ? '加量日 T-2 至 T0 核查清单' : '今日水化与预防用药打卡'}
          </h2>
          <span className="text-[12px] text-[#00677F] font-medium">
            {isIncreaseDay ? '双采血监测日' : '常规爬坡日'}
          </span>
        </div>

        {/* 1. Hydration Tracker */}
        <div className="pb-3.5 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-4.5 h-4.5 text-[#00677F] shrink-0" />
              <span className="text-[15px] font-semibold text-[#28334A]">
                经口水化记录
              </span>
            </div>
            <span className="text-[14px] font-bold font-mono-num text-[#00677F]">
              {hydrationMl} / 2000 ml（{hydrationCups}/8 杯）
            </span>
          </div>

          <p className="mt-1 text-[12.5px] text-[#637083]">
            目标 1500–2000 ml/日（6–8 杯，每杯 250 ml）· {hydrationCups >= 6 ? '已达最低水化目标' : `距 1500 ml 达标还差 ${Math.max(0, 6 - hydrationCups)} 杯`}
          </p>

          {/* Progress bar */}
          <div className="mt-2 h-2.5 w-full rounded-full bg-[#E8EFF5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#00677F] transition-all duration-200"
              style={{ width: `${hydrationPct}%` }}
            />
          </div>

          {/* 8-cup visual indicators */}
          <div className="mt-2.5 grid grid-cols-8 gap-1">
            {Array.from({ length: 8 }).map((_, i) => {
              const filled = i < hydrationCups;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onChangeHydration(filled && i === hydrationCups - 1 ? -1 : i + 1 - hydrationCups)}
                  aria-label={`饮水第 ${i + 1} 杯`}
                  className={`h-9 rounded-lg border flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    filled
                      ? 'bg-[#E2F2F6] border-[#00677F] text-[#00677F]'
                      : 'bg-[#F7F9FB] border-slate-200 text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono-num font-semibold leading-none mt-0.5">
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeHydration(-1)}
              disabled={hydrationCups <= 0}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white text-[#28334A] text-[14px] font-semibold flex items-center justify-center gap-1 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
              <span>-1杯</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeHydration(1)}
              disabled={hydrationCups >= 10}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#00677F] hover:bg-[#005569] text-white text-[14.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+1杯（250 ml）</span>
            </button>
          </div>
        </div>

        {/* 2. Prophylactic Allopurinol Toggle */}
        <div className="py-3.5 border-b border-slate-100">
          <button
            type="button"
            onClick={onToggleAllopurinol}
            className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div>
              <p className="text-[15px] font-semibold text-[#28334A]">
                预防性降尿酸：别嘌醇 300mg QD
              </p>
              <p className="text-[12.5px] text-[#637083] mt-0.5">
                降低爬坡期高尿酸风险 · {allopurinolTaken ? '今日已确认服用' : '点击勾选确认已服'}
              </p>
            </div>
            <span
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                allopurinolTaken
                  ? 'bg-[#00677F] border-[#00677F] text-white'
                  : 'bg-white border-slate-300 text-transparent'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
            </span>
          </button>
        </div>

        {/* 3. 3-Step Lab Gate */}
        {isIncreaseDay ? (
          <div className="pt-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-[14.5px] font-bold text-[#08264B]">
                加量日 3 步采血放行门禁
              </p>
              <span className="text-[12px] text-[#D52B1E] font-semibold">
                需按序完成
              </span>
            </div>

            <div className="space-y-2">
              {/* Step 1 */}
              <button
                type="button"
                onClick={onTogglePreLab}
                className={`w-full min-h-[50px] rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                  preLabDone
                    ? 'bg-[#EFF8F6] border-[#B8DDD5]'
                    : 'bg-[#F7F9FB] border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${
                      preLabDone ? 'bg-[#00677F] text-white' : 'bg-slate-200 text-[#637083]'
                    }`}
                  >
                    {preLabDone ? '✓' : '1'}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#08264B]">
                      ① 服药前抽血（TLS 五项）
                    </p>
                    <p className="text-[12px] text-[#637083]">
                      {preLabDone ? '已完成 · 今日 08:15 门诊采血' : '请先完成服药前静脉采血'}
                    </p>
                  </div>
                </div>
                <span className="text-[12px] font-semibold text-[#00677F] shrink-0">
                  {preLabDone ? '已完成' : '标记完成'}
                </span>
              </button>

              {/* Step 2 */}
              <button
                type="button"
                onClick={onToggleDoctorCleared}
                className={`w-full min-h-[50px] rounded-xl px-3 py-2.5 border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                  doctorCleared && doseTaken
                    ? 'bg-[#EFF8F6] border-[#B8DDD5]'
                    : doctorCleared
                    ? 'bg-[#EEF4FA] border-[#B8CCE0]'
                    : 'bg-[#F7F9FB] border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${
                      doctorCleared && doseTaken
                        ? 'bg-[#00677F] text-white'
                        : doctorCleared
                        ? 'bg-[#08264B] text-white'
                        : 'bg-slate-200 text-[#637083]'
                    }`}
                  >
                    {doctorCleared && doseTaken ? '✓' : '2'}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#08264B]">
                      ② 医生放行后服药（10 mg）
                    </p>
                    <p className="text-[12px] text-[#637083]">
                      {doseTaken
                        ? '医生已放行并完成随餐服药'
                        : doctorCleared
                        ? '医生已确认放行，请点击上方确认服药'
                        : '等待经治医生判读服药前化验单'}
                    </p>
                  </div>
                </div>
                <span className="text-[12px] font-semibold text-[#08264B] shrink-0">
                  {doseTaken ? '已服药' : doctorCleared ? '已放行' : '待放行'}
                </span>
              </button>

              {/* Step 3 */}
              <div className="rounded-xl px-3 py-3 border bg-[#F7F9FB] border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-full text-[12px] font-bold flex items-center justify-center shrink-0 ${
                        doseTaken ? 'bg-[#D52B1E] text-white' : 'bg-slate-200 text-[#637083]'
                      }`}
                    >
                      3
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#08264B]">
                        ③ 4–6h 复查闹钟与检验单上传
                      </p>
                      <p className="text-[12px] text-[#637083] font-mono-num">
                        {doseTaken
                          ? `复查倒计时进行中：${formatCountdown(countdownSeconds)}`
                          : '确认服药后将自动启动 4–6 小时复查倒计时'}
                      </p>
                    </div>
                  </div>
                  <Bell className={`w-4 h-4 shrink-0 ${doseTaken ? 'text-[#D52B1E]' : 'text-slate-400'}`} />
                </div>

                <button
                  type="button"
                  onClick={onJumpToOcr}
                  className="mt-2.5 w-full min-h-[44px] rounded-xl bg-white border border-[#08264B] text-[#08264B] hover:bg-[#EEF3F8] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#00677F]" />
                  <span>前往「病例清单」拍照上传检验单 (OCR)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-3.5">
            <div className="rounded-xl bg-[#F7F9FB] border border-slate-200/80 px-3.5 py-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4.5 h-4.5 text-[#00677F] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13.5px] font-semibold text-[#08264B]">
                  常规爬坡日提醒 · 下次加量为 W1 D4（2 mg）
                </p>
                <p className="text-[12.5px] text-[#637083] mt-0.5 leading-relaxed">
                  今日无需双次采血，请保持足量饮水、规律服用别嘌醇，并提前做好 W1 D3（T-1）水化准备。
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
