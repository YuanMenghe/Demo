import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ClipboardList,
  Pill,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  DEMO_SCENARIOS,
  FIVE_WEEK_CALENDAR,
  INITIAL_CONCOMITANT_MEDS,
  INITIAL_LAB_RECORDS,
  SIMULATED_OCR_RECORDS,
} from './data/clinicalData';
import { TabCalendar } from './components/TabCalendar';
import { TabChecklist } from './components/TabChecklist';
import { TabSafety } from './components/TabSafety';
import { TabToday } from './components/TabToday';
import {
  ConcomitantMed,
  DemoScenarioId,
  InterruptionOption,
  LabRecord,
  TabId,
} from './types';

const INITIAL_COUNTDOWN_SECONDS = 4 * 3600; // 04:00:00 for 4-6h post-dose blood check

export default function App() {
  const [scenario, setScenario] = useState<DemoScenarioId>('increase');
  const [activeTab, setActiveTab] = useState<TabId>('today');

  // Interactive daily state
  const [doseTaken, setDoseTaken] = useState<boolean>(false);
  const [doseTakenTime, setDoseTakenTime] = useState<string | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(INITIAL_COUNTDOWN_SECONDS);
  const [hydrationCups, setHydrationCups] = useState<number>(5);
  const [allopurinolTaken, setAllopurinolTaken] = useState<boolean>(true);
  const [preLabDone, setPreLabDone] = useState<boolean>(true);
  const [doctorCleared, setDoctorCleared] = useState<boolean>(true);

  // Checklist state
  const [meds, setMeds] = useState<ConcomitantMed[]>(INITIAL_CONCOMITANT_MEDS);
  const [flaggedCypAlerts, setFlaggedCypAlerts] = useState<ConcomitantMed[]>([]);
  const [labs, setLabs] = useState<LabRecord[]>(INITIAL_LAB_RECORDS);
  const [ocrIndex, setOcrIndex] = useState<number>(0);
  const [ocrHighlightSignal, setOcrHighlightSignal] = useState<number>(0);

  // Safety tab state
  const [interruptionChoice, setInterruptionChoice] = useState<InterruptionOption>('1to7');

  // WeChat capsule menu state
  const [capsuleMenuOpen, setCapsuleMenuOpen] = useState<boolean>(false);

  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  // Live ticking countdown when dose confirmed on dose-increase day
  useEffect(() => {
    if (!doseTaken || scenario !== 'increase') return;
    const intervalId = window.setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [doseTaken, scenario]);

  const currentScenarioMeta =
    DEMO_SCENARIOS.find((s) => s.id === scenario) || DEMO_SCENARIOS[0];
  const todayCalendarDay =
    FIVE_WEEK_CALENDAR.find((d) => d.dayIndex === currentScenarioMeta.activeDayIndex) ||
    FIVE_WEEK_CALENDAR[10];

  const handleSelectScenario = (nextScenario: DemoScenarioId) => {
    setScenario(nextScenario);
    setCapsuleMenuOpen(false);

    if (nextScenario === 'increase') {
      setActiveTab('today');
      setDoseTaken(false);
      setDoseTakenTime(null);
      setCountdownSeconds(INITIAL_COUNTDOWN_SECONDS);
      setHydrationCups(5);
      setAllopurinolTaken(true);
      setPreLabDone(true);
      setDoctorCleared(true);
      setInterruptionChoice('1to7');
    } else if (nextScenario === 'regular') {
      setActiveTab('today');
      setDoseTaken(false);
      setDoseTakenTime(null);
      setCountdownSeconds(INITIAL_COUNTDOWN_SECONDS);
      setHydrationCups(4);
      setAllopurinolTaken(true);
      setPreLabDone(false);
      setDoctorCleared(true);
      setInterruptionChoice('1to7');
    } else {
      setActiveTab('safety');
      setDoseTaken(false);
      setDoseTakenTime(null);
      setInterruptionChoice('gt7');
    }

    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTabSwitch = (tab: TabId) => {
    setActiveTab(tab);
    setCapsuleMenuOpen(false);
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmDose = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setDoseTaken(true);
    setDoseTakenTime(`${hh}:${mm}`);
    setDoctorCleared(true);
    setCountdownSeconds(INITIAL_COUNTDOWN_SECONDS);
  };

  const handleUndoDose = () => {
    setDoseTaken(false);
    setDoseTakenTime(null);
    setCountdownSeconds(INITIAL_COUNTDOWN_SECONDS);
  };

  const handleChangeHydration = (delta: number) => {
    setHydrationCups((prev) => Math.max(0, Math.min(10, prev + delta)));
  };

  const handleAddMed = (med: ConcomitantMed) => {
    setMeds((prev) => (prev.some((m) => m.id === med.id) ? prev : [...prev, med]));
  };

  const handleRemoveMed = (id: string) => {
    setMeds((prev) => prev.filter((m) => m.id !== id));
  };

  const handleFlagCypAlert = (med: ConcomitantMed) => {
    setFlaggedCypAlerts((prev) => (prev.some((m) => m.id === med.id) ? prev : [...prev, med]));
  };

  const handleSimulateOcr = () => {
    if (ocrIndex >= SIMULATED_OCR_RECORDS.length) return;
    const nextRecord = SIMULATED_OCR_RECORDS[ocrIndex];
    setLabs((prev) => [...prev, nextRecord]);
    setOcrIndex((prev) => prev + 1);
  };

  const handleJumpToOcr = () => {
    setActiveTab('checklist');
    setOcrHighlightSignal((prev) => prev + 1);
  };

  const handleResetDemo = () => {
    setMeds(INITIAL_CONCOMITANT_MEDS);
    setFlaggedCypAlerts([]);
    setLabs(INITIAL_LAB_RECORDS);
    setOcrIndex(0);
    handleSelectScenario('increase');
  };

  const latestLab = labs[labs.length - 1];

  const bottomTabs: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'today', label: '今日爬坡', icon: Pill },
    { id: 'checklist', label: '病例清单', icon: ClipboardList },
    { id: 'calendar', label: '4周日历', icon: CalendarDays },
    { id: 'safety', label: '异常防呆', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F7F9FB] text-[#28334A] flex flex-col items-center justify-start px-3 py-4 sm:py-6">
      {/* Demo Scenario Switcher above the Mobile Frame */}
      <div className="w-full max-w-[740px] mb-4 flex flex-col items-center">
        <p className="text-[12.5px] font-medium text-[#637083] mb-2 text-center">
          演示场景切换 · 点击即可体验不同临床爬坡节点与预警流
        </p>
        <div
          className="flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="演示场景切换"
        >
          {DEMO_SCENARIOS.map((item) => {
            const isActive = scenario === item.id;
            const isWarningScenario = item.id === 'interruption';
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectScenario(item.id)}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isWarningScenario
                      ? 'bg-[#D52B1E] text-white border-[#D52B1E] shadow-sm'
                      : 'bg-[#08264B] text-white border-[#08264B] shadow-sm'
                    : 'bg-white text-[#28334A] border-slate-200 hover:border-[#08264B]/40 hover:text-[#08264B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Realistic WeChat Mini-Program Mobile Simulator Frame */}
      <div
        data-testid="mini-program-phone"
        className="w-full max-w-[404px] rounded-[36px] bg-[#161F2D] p-[9px] shadow-[0_24px_60px_-12px_rgba(8,38,75,0.22),0_4px_16px_rgba(8,38,75,0.08)]"
      >
        <div className="relative w-full rounded-[28px] bg-[#F7F9FB] overflow-hidden flex flex-col [transform:translateZ(0)]">
          {/* 1. Realistic Mobile Status Bar */}
          <div className="bg-white px-5 pt-2.5 pb-1 flex items-center justify-between text-[#08264B] select-none">
            <span className="text-[13px] font-bold font-mono-num tracking-tight">09:41</span>
            {/* Speaker notch indicator */}
            <div className="w-20 h-4 rounded-full bg-[#161F2D]/90" aria-hidden="true" />
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {/* Signal */}
              <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
                <rect x="0.5" y="7" width="2.5" height="3.5" rx="0.7" fill="#08264B" />
                <rect x="4.2" y="5" width="2.5" height="5.5" rx="0.7" fill="#08264B" />
                <rect x="7.9" y="2.8" width="2.5" height="7.7" rx="0.7" fill="#08264B" />
                <rect x="11.6" y="0.5" width="2.5" height="10" rx="0.7" fill="#08264B" />
              </svg>
              {/* Wi-Fi */}
              <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                <path
                  d="M7 9.6a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2ZM4.2 6.8a4 4 0 0 1 5.6 0M1.8 4.4a7.4 7.4 0 0 1 10.4 0"
                  stroke="#08264B"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              {/* Battery */}
              <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
                <rect x="0.6" y="1" width="18.2" height="9" rx="2.2" stroke="#08264B" strokeWidth="1.2" />
                <rect x="2.2" y="2.6" width="14" height="5.8" rx="1" fill="#08264B" />
                <path d="M20.2 3.8v3.4" stroke="#08264B" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* 2. WeChat Mini-Program Header ("百悦达® 爬坡助手" + Capsule "··· | ◉") */}
          <header className="bg-white px-4 pt-1 pb-2.5 flex items-center justify-between border-b border-slate-100 relative">
            <div className="w-[74px]" aria-hidden="true" />
            <h1 className="text-[16px] font-bold text-[#08264B] tracking-tight whitespace-nowrap">
              百悦达® 爬坡助手
            </h1>
            {/* WeChat Capsule Button */}
            <div className="relative">
              <div className="h-[28px] px-2.5 rounded-full border border-slate-200/90 bg-white/95 flex items-center gap-2 text-[#08264B] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <button
                  type="button"
                  onClick={() => setCapsuleMenuOpen((prev) => !prev)}
                  aria-label="小程序更多选项"
                  className="text-[13px] font-bold tracking-widest leading-none cursor-pointer hover:text-[#00677F]"
                >
                  ···
                </button>
                <span className="w-[1px] h-3.5 bg-slate-200" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleResetDemo}
                  title="重置演示状态"
                  aria-label="重置演示状态"
                  className="text-[13px] leading-none cursor-pointer hover:text-[#D52B1E]"
                >
                  ◉
                </button>
              </div>

              {capsuleMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-lg p-1.5 z-40">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="w-full min-h-[38px] px-2.5 rounded-lg text-left text-[12.5px] font-medium text-[#08264B] hover:bg-[#F7F9FB] flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#00677F]" />
                    <span>重置全部演示数据</span>
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* 3. Top Brand Header Inside the Mini-Program (Exact BeOne | 百济神州 Lockup) */}
          <div className="bg-white px-4 py-2.5 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <svg width="26" height="26" viewBox="0 0 32 32" role="img" aria-label="BeOne">
                <rect x="1" y="1" width="30" height="30" rx="7" fill="#D52B1E" />
                <path
                  d="M6 6c4.5 1.3 7.2 4.2 10 10 2.8-5.8 5.5-8.7 10-10-1.3 4.5-4.2 7.2-10 10 5.8 2.8 8.7 5.5 10 10-4.5-1.3-7.2-4.2-10-10-2.8 5.8-5.5 8.7-10 10 1.3-4.5 4.2-7.2 10-10C10.2 13.2 7.3 10.5 6 6Z"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-bold text-[18px] tracking-tight text-[#08264B]">
                Be<span className="text-[#D52B1E]">One</span>
              </span>
              <span className="w-[1px] h-4 bg-[#C6C6C6]" />
              <span className="font-semibold text-[15px] text-[#08264B]">百济神州</span>
            </div>
            <span className="text-[11.5px] font-medium text-[#637083] whitespace-nowrap">
              索托克拉片患者端
            </span>
          </div>

          {/* 4. Scrollable Mini-Program Content Viewport */}
          <main
            ref={scrollAreaRef}
            className="h-[580px] sm:h-[620px] overflow-y-auto phone-scroll px-3.5 pt-3.5 bg-[#F7F9FB]"
          >
            {activeTab === 'today' && (
              <TabToday
                scenario={scenario}
                todayCalendarDay={todayCalendarDay}
                activeStepIndex={currentScenarioMeta.activeStepIndex}
                doseTaken={doseTaken}
                doseTakenTime={doseTakenTime}
                countdownSeconds={countdownSeconds}
                onConfirmDose={handleConfirmDose}
                onUndoDose={handleUndoDose}
                hydrationCups={hydrationCups}
                onChangeHydration={handleChangeHydration}
                allopurinolTaken={allopurinolTaken}
                onToggleAllopurinol={() => setAllopurinolTaken((prev) => !prev)}
                preLabDone={preLabDone}
                onTogglePreLab={() => setPreLabDone((prev) => !prev)}
                doctorCleared={doctorCleared}
                onToggleDoctorCleared={() => setDoctorCleared((prev) => !prev)}
                onJumpToOcr={handleJumpToOcr}
                onJumpToSafety={() => handleTabSwitch('safety')}
              />
            )}

            {activeTab === 'checklist' && (
              <TabChecklist
                scenario={scenario}
                todayCalendarDay={todayCalendarDay}
                doseTaken={doseTaken}
                hydrationCups={hydrationCups}
                allopurinolTaken={allopurinolTaken}
                meds={meds}
                onAddMed={handleAddMed}
                onRemoveMed={handleRemoveMed}
                flaggedCypAlerts={flaggedCypAlerts}
                onFlagCypAlert={handleFlagCypAlert}
                labs={labs}
                canSimulateMoreOcr={ocrIndex < SIMULATED_OCR_RECORDS.length}
                onSimulateOcr={handleSimulateOcr}
                ocrHighlightSignal={ocrHighlightSignal}
              />
            )}

            {activeTab === 'calendar' && (
              <TabCalendar
                scenario={scenario}
                activeDayIndex={currentScenarioMeta.activeDayIndex}
                doseTaken={doseTaken}
              />
            )}

            {activeTab === 'safety' && (
              <TabSafety
                scenario={scenario}
                todayCalendarDay={todayCalendarDay}
                doseTaken={doseTaken}
                doseTakenTime={doseTakenTime}
                interruptionChoice={interruptionChoice}
                onSelectInterruption={setInterruptionChoice}
                latestLab={latestLab}
                meds={meds}
              />
            )}
          </main>

          {/* 5. Persistent Compliance Banner above Bottom Tabs */}
          <div className="bg-[#EEF2F6] border-t border-slate-200 px-3 py-1.5 text-center">
            <p className="text-[10.5px] leading-[1.35] text-[#637083]">
              辅助执行 · 不替代经治医生诊疗与加量决策（示意界面，正式规则以最新版 NMPA 中文说明书为准）
            </p>
          </div>

          {/* 6. Four Interactive Bottom Tabs */}
          <nav
            aria-label="小程序底部导航"
            className="bg-white border-t border-slate-200/90 grid grid-cols-4 px-1 pt-1.5 pb-2"
          >
            {bottomTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const showAlertAccent = tab.id === 'safety' && scenario === 'interruption';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabSwitch(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? showAlertAccent
                        ? 'text-[#D52B1E]'
                        : 'text-[#08264B]'
                      : 'text-[#637083] hover:text-[#08264B]'
                  }`}
                >
                  <Icon
                    className={`w-[21px] h-[21px] ${
                      isActive
                        ? showAlertAccent
                          ? 'text-[#D52B1E] stroke-[2.3]'
                          : 'text-[#08264B] stroke-[2.3]'
                        : 'stroke-[1.8]'
                    }`}
                  />
                  <span
                    className={`text-[11px] whitespace-nowrap ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Home Indicator Bar */}
          <div className="bg-white pb-2 pt-0.5 flex justify-center" aria-hidden="true">
            <div className="w-28 h-1 rounded-full bg-slate-900/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
