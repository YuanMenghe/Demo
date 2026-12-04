import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Pill,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  BIOMARKER_REFS,
  CYP_CHECK_CATALOG,
  PATIENT_INFO,
} from '../data/clinicalData';
import { CalendarDay, ConcomitantMed, DemoScenarioId, LabRecord } from '../types';

interface TabChecklistProps {
  scenario: DemoScenarioId;
  todayCalendarDay: CalendarDay;
  doseTaken: boolean;
  hydrationCups: number;
  allopurinolTaken: boolean;
  meds: ConcomitantMed[];
  onAddMed: (med: ConcomitantMed) => void;
  onRemoveMed: (id: string) => void;
  flaggedCypAlerts: ConcomitantMed[];
  onFlagCypAlert: (med: ConcomitantMed) => void;
  labs: LabRecord[];
  canSimulateMoreOcr: boolean;
  onSimulateOcr: () => void;
  ocrHighlightSignal: number;
}

export const TabChecklist: React.FC<TabChecklistProps> = ({
  scenario,
  todayCalendarDay,
  doseTaken,
  hydrationCups,
  allopurinolTaken,
  meds,
  onAddMed,
  onRemoveMed,
  flaggedCypAlerts,
  onFlagCypAlert,
  labs,
  canSimulateMoreOcr,
  onSimulateOcr,
  ocrHighlightSignal,
}) => {
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [selectedCatalogMed, setSelectedCatalogMed] = useState<ConcomitantMed | null>(null);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrJustAdded, setOcrJustAdded] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [highlightOcrCard, setHighlightOcrCard] = useState(false);

  const ocrSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ocrHighlightSignal > 0 && ocrSectionRef.current) {
      ocrSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightOcrCard(true);
      const timer = window.setTimeout(() => setHighlightOcrCard(false), 1800);
      return () => window.clearTimeout(timer);
    }
  }, [ocrHighlightSignal]);

  const handleTriggerOcr = () => {
    if (ocrScanning || !canSimulateMoreOcr) return;
    setOcrScanning(true);
    window.setTimeout(() => {
      onSimulateOcr();
      setOcrScanning(false);
      setOcrJustAdded(true);
      window.setTimeout(() => setOcrJustAdded(false), 3000);
    }, 550);
  };

  const handleSelectCatalogItem = (item: ConcomitantMed) => {
    setSelectedCatalogMed(item);
    if (item.risk === 'contraindicated') {
      onFlagCypAlert(item);
    }
  };

  const handleConfirmAddSafeMed = () => {
    if (!selectedCatalogMed || selectedCatalogMed.risk === 'contraindicated') return;
    onAddMed(selectedCatalogMed);
    setSelectedCatalogMed(null);
    setMedModalOpen(false);
  };

  const latestLab = labs[labs.length - 1];
  const prevLab = labs.length >= 2 ? labs[labs.length - 2] : null;

  const handleCopySummary = () => {
    const lines = [
      `【百悦达® 复诊一页纸摘要】`,
      `患者：${PATIENT_INFO.name}（${PATIENT_INFO.age}岁）· ${PATIENT_INFO.indication} · 基线TLS${PATIENT_INFO.tlsRisk}`,
      `当前阶段：W${todayCalendarDay.week} D${todayCalendarDay.dayInWeek}（${todayCalendarDay.doseMg} mg）· ${
        scenario === 'interruption'
          ? '停药超7天预警暂停中'
          : doseTaken
          ? '今日已随餐服药'
          : '今日待服药'
      }`,
      `水化与预防：今日饮水 ${hydrationCups * 250} mL（${hydrationCups}/8杯）· 别嘌醇300mg ${
        allopurinolTaken ? '已服' : '未勾选'
      }`,
      `最新化验（${latestLab.rampDay} ${latestLab.timingLabel}）：血钾 ${latestLab.potassium.value}、尿酸 ${latestLab.uricAcid.value}、血磷 ${latestLab.phosphorus.value}、血钙 ${latestLab.calcium.value}、肌酐 ${latestLab.creatinine.value}`,
      `当前合并用药：${meds.map((m) => `${m.name}(${m.dosage})`).join('、')}`,
    ];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2200);
  };

  const renderBiomarkerCell = (
    metric: { value: number; status: 'normal' | 'high' | 'low' },
    decimals = 1
  ) => {
    const formatted = decimals === 0 ? String(Math.round(metric.value)) : metric.value.toFixed(decimals);
    if (metric.status === 'high') {
      return (
        <span className="inline-flex items-center justify-end gap-0.5 font-mono-num font-bold text-[#B81F15] bg-[#FCEAE8] px-1.5 py-0.5 rounded">
          {formatted}
          <span aria-label="偏高">↑</span>
        </span>
      );
    }
    if (metric.status === 'low') {
      return (
        <span className="inline-flex items-center justify-end gap-0.5 font-mono-num font-bold text-[#9A5B00] bg-[#FEF4E0] px-1.5 py-0.5 rounded">
          {formatted}
          <span aria-label="偏低">↓</span>
        </span>
      );
    }
    return <span className="font-mono-num text-[#28334A]">{formatted}</span>;
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* 1. Baseline Physician Order Card */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#08264B]">基线治疗方案</h2>
          <span className="text-[12px] font-medium text-[#00677F]">按经治医生医嘱录入</span>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13.5px]">
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">适应症</p>
            <p className="font-semibold text-[#08264B] mt-0.5">{PATIENT_INFO.indication}</p>
          </div>
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">首次服药日 (D1)</p>
            <p className="font-semibold text-[#08264B] font-mono-num mt-0.5">{PATIENT_INFO.d1Date}</p>
          </div>
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">基线 TLS 风险分层</p>
            <p className="font-semibold text-[#9A5B00] mt-0.5">{PATIENT_INFO.tlsRisk}（门诊爬坡）</p>
          </div>
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">基线肌酐清除率 CrCl</p>
            <p className="font-semibold text-[#08264B] font-mono-num mt-0.5">{PATIENT_INFO.baselineCrCl}</p>
          </div>
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">目标维持剂量</p>
            <p className="font-semibold text-[#00677F] font-mono-num mt-0.5">{PATIENT_INFO.targetDose}</p>
          </div>
          <div className="pb-2 border-b border-slate-100">
            <p className="text-[12px] text-[#637083]">水化目标</p>
            <p className="font-semibold text-[#08264B] font-mono-num mt-0.5">{PATIENT_INFO.hydrationTarget}</p>
          </div>
          <div className="col-span-2 pt-0.5">
            <p className="text-[12px] text-[#637083]">预防性降尿酸方案</p>
            <p className="font-semibold text-[#08264B] mt-0.5">{PATIENT_INFO.uricAcidProphylaxis}</p>
          </div>
        </div>
      </section>

      {/* 2. Concomitant Medication & CYP3A4 Checker */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-[16px] font-bold text-[#08264B]">合并用药与 CYP3A4 核查</h2>
            <p className="text-[12px] text-[#637083] mt-0.5">
              起始及爬坡期严禁合用强效 CYP3A 抑制剂
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCatalogMed(null);
              setMedModalOpen(true);
            }}
            className="min-h-[40px] px-3 rounded-xl bg-[#08264B] hover:bg-[#002147] text-white text-[13px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>添加/核查合并药</span>
          </button>
        </div>

        {/* Active Flagged CYP3A4 Contraindication Banner if triggered */}
        {flaggedCypAlerts.length > 0 && (
          <div className="mb-3 rounded-xl bg-[#FDF2F2] border border-[#F0B4AE] p-3">
            <div className="flex items-start gap-2">
              <AlertOctagon className="w-4.5 h-4.5 text-[#D52B1E] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13.5px] font-bold text-[#A51B12]">
                  已拦截禁用核查项：{flaggedCypAlerts.map((a) => a.name).join('、')}
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#8E1A12]">
                  ✗ 说明书禁用：起始及爬坡期禁用强效 CYP3A 抑制剂，高 TLS 风险，请立即联系经治医生或药师
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {meds.map((med) => (
            <div key={med.id} className="py-2.5 flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#E9F5F7] text-[#00677F] flex items-center justify-center shrink-0 mt-0.5">
                  <Pill className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-[15px] font-bold text-[#08264B]">{med.name}</span>
                    <span className="text-[12.5px] text-[#637083] font-mono-num">{med.dosage}</span>
                  </div>
                  <p className="text-[12.5px] text-[#00677F] mt-0.5">
                    ✓ {med.note}
                  </p>
                </div>
              </div>
              {med.id !== 'med-allopurinol' && med.id !== 'med-amlodipine' && (
                <button
                  type="button"
                  onClick={() => onRemoveMed(med.id)}
                  aria-label={`移除${med.name}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#637083] hover:text-[#D52B1E] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Lab Report Photo OCR & 5-Biomarker Trend Table */}
      <section
        ref={ocrSectionRef}
        className={`rounded-2xl bg-white border p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)] transition-all duration-300 ${
          highlightOcrCard
            ? 'border-[#00677F] ring-2 ring-[#00677F]/25'
            : 'border-slate-200/90'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="text-[16px] font-bold text-[#08264B]">TLS 五项血生化趋势</h2>
            <p className="text-[12px] text-[#637083] mt-0.5">
              按爬坡日对齐血钾、尿酸、血磷、血钙、血肌酐
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleTriggerOcr}
          disabled={ocrScanning || !canSimulateMoreOcr}
          className={`w-full min-h-[46px] rounded-xl text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            canSimulateMoreOcr
              ? 'bg-[#00677F] hover:bg-[#005468] text-white'
              : 'bg-slate-100 text-[#637083] cursor-not-allowed'
          }`}
        >
          <Camera className="w-4.5 h-4.5" />
          <span>
            {ocrScanning
              ? '正在拍照识别检验单数据 (OCR)...'
              : canSimulateMoreOcr
              ? '模拟拍照上传检验单 (OCR)'
              : '本周期模拟检验单已全部上传完毕'}
          </span>
        </button>

        {ocrJustAdded && (
          <div className="mt-2.5 rounded-xl bg-[#E8F5F1] border border-[#B0DDD0] px-3 py-2 flex items-center gap-2 text-[13px] font-medium text-[#004D5E]">
            <CheckCircle2 className="w-4 h-4 text-[#00677F] shrink-0" />
            <span>OCR 已识别并追加最新检验记录，异常项已自动高亮</span>
          </div>
        )}

        {/* 5-Biomarker Trend Table */}
        <div className="mt-3 -mx-1 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[332px]">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-[#637083]">
                <th className="py-2 pl-1 pr-1.5 whitespace-nowrap">爬坡日 / 时点</th>
                <th className="py-2 px-1 text-right whitespace-nowrap">血钾</th>
                <th className="py-2 px-1 text-right whitespace-nowrap">尿酸</th>
                <th className="py-2 px-1 text-right whitespace-nowrap">血磷</th>
                <th className="py-2 px-1 text-right whitespace-nowrap">血钙</th>
                <th className="py-2 pl-1 pr-1 text-right whitespace-nowrap">肌酐</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {labs.map((row, idx) => {
                const isLatest = idx === labs.length - 1;
                return (
                  <tr
                    key={row.id}
                    className={isLatest ? 'bg-[#F4F8FB]' : 'bg-white'}
                  >
                    <td className="py-2.5 pl-1 pr-1.5 align-top">
                      <p className="font-semibold text-[#08264B] leading-tight whitespace-nowrap">
                        {row.rampDay}
                      </p>
                      <p className="text-[10.5px] text-[#637083] leading-tight mt-0.5 whitespace-nowrap">
                        {row.timingLabel}
                      </p>
                    </td>
                    <td className="py-2.5 px-1 text-right align-middle">
                      {renderBiomarkerCell(row.potassium, 1)}
                    </td>
                    <td className="py-2.5 px-1 text-right align-middle">
                      {renderBiomarkerCell(row.uricAcid, 0)}
                    </td>
                    <td className="py-2.5 px-1 text-right align-middle">
                      {renderBiomarkerCell(row.phosphorus, 2)}
                    </td>
                    <td className="py-2.5 px-1 text-right align-middle">
                      {renderBiomarkerCell(row.calcium, 2)}
                    </td>
                    <td className="py-2.5 pl-1 pr-1 text-right align-middle">
                      {renderBiomarkerCell(row.creatinine, 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Reference Ranges & Mandatory Interpretation Disclaimer */}
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-1">
          <p className="text-[11px] text-[#637083] font-mono-num leading-relaxed">
            参考区间：血钾 {BIOMARKER_REFS.potassium.range} · 尿酸 {BIOMARKER_REFS.uricAcid.range} · 血磷 {BIOMARKER_REFS.phosphorus.range} · 血钙 {BIOMARKER_REFS.calcium.range} · 肌酐 {BIOMARKER_REFS.creatinine.range}
          </p>
          <p className="text-[12px] font-semibold text-[#9A5B00]">
            仅作异常高亮提示，请由经治医生判读
          </p>
        </div>
      </section>

      {/* 4. One-Click Visit Summary CTA */}
      <button
        type="button"
        onClick={() => setSummaryModalOpen(true)}
        className="w-full min-h-[50px] rounded-2xl bg-[#08264B] hover:bg-[#002147] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
      >
        <FileText className="w-4.5 h-4.5" />
        <span>生成复诊一页纸摘要</span>
      </button>

      {/* MODAL 1: Add / Check Concomitant Medication (CYP3A4 Checker) */}
      {medModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="添加或核查合并用药"
        >
          <div className="w-full max-w-[380px] max-h-[90%] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200">
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-bold text-[#08264B]">添加 / 核查合并用药与饮食</h3>
                <p className="text-[12px] text-[#637083] mt-0.5">
                  点击下方常见药物或食物，立即核查 CYP3A4 禁忌
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMedModalOpen(false)}
                aria-label="关闭弹窗"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#637083] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3">
              {/* Alert box when user picks a contraindicated med */}
              {selectedCatalogMed && selectedCatalogMed.risk === 'contraindicated' && (
                <div className="rounded-2xl bg-[#FDF2F2] border-2 border-[#D52B1E] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-[#D52B1E] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[15px] font-bold text-[#B31B11]">
                        高危禁用拦截：{selectedCatalogMed.name}
                      </p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed font-semibold text-[#8E160E]">
                        {selectedCatalogMed.alertMessage}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Safe / Caution preview box */}
              {selectedCatalogMed && selectedCatalogMed.risk !== 'contraindicated' && (
                <div className="rounded-2xl bg-[#EBF6F3] border border-[#9FD5C7] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#00677F] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[14.5px] font-bold text-[#004D5E]">
                        核查通过：{selectedCatalogMed.name}
                      </p>
                      <p className="mt-1 text-[13px] text-[#00586B] leading-relaxed">
                        {selectedCatalogMed.note}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[12.5px] font-semibold text-[#637083]">
                  点击任一项目进行实时 CYP3A4 规则核查：
                </p>
                {CYP_CHECK_CATALOG.map((item) => {
                  const isSelected = selectedCatalogMed?.id === item.id;
                  const alreadyAdded = meds.some((m) => m.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCatalogItem(item)}
                      className={`w-full min-h-[54px] rounded-xl px-3.5 py-2.5 border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? item.risk === 'contraindicated'
                            ? 'bg-[#FDF2F2] border-[#D52B1E]'
                            : 'bg-[#EEF6F8] border-[#00677F]'
                          : 'bg-[#F7F9FB] border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-[15px] font-bold text-[#08264B]">{item.name}</p>
                        <p className="text-[12px] text-[#637083] mt-0.5">{item.dosage}</p>
                      </div>
                      <span
                        className={`text-[12px] font-bold shrink-0 ${
                          item.risk === 'contraindicated'
                            ? 'text-[#D52B1E]'
                            : alreadyAdded
                            ? 'text-[#637083]'
                            : 'text-[#00677F]'
                        }`}
                      >
                        {item.risk === 'contraindicated'
                          ? '点击核查'
                          : alreadyAdded
                          ? '已在清单'
                          : '可核查'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 bg-[#F7F9FB] flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMedModalOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 bg-white text-[#28334A] text-[14px] font-semibold cursor-pointer"
              >
                关闭
              </button>
              {selectedCatalogMed && selectedCatalogMed.risk !== 'contraindicated' && (
                <button
                  type="button"
                  onClick={handleConfirmAddSafeMed}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#00677F] text-white text-[14px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>加入当前清单</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: One-Page Follow-up Summary */}
      {summaryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="复诊一页纸摘要"
        >
          <div className="w-full max-w-[384px] max-h-[90%] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200">
            <div className="px-4 py-3.5 bg-[#08264B] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[#7FD4E6]" />
                <div>
                  <h3 className="text-[16px] font-bold">复诊一页纸摘要</h3>
                  <p className="text-[11.5px] text-white/75">
                    百悦达®（索托克拉片）门诊爬坡随访单
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSummaryModalOpen(false)}
                aria-label="关闭摘要"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3.5 text-[13.5px]">
              {/* Patient & Step */}
              <div className="pb-3 border-b border-slate-100">
                <p className="text-[12px] font-semibold text-[#637083]">患者与当前阶段</p>
                <p className="mt-1 font-bold text-[#08264B] text-[15px]">
                  {PATIENT_INFO.name} · {PATIENT_INFO.age}岁 · {PATIENT_INFO.indication}
                </p>
                <p className="mt-0.5 text-[#28334A]">
                  当前步进：W{todayCalendarDay.week} D{todayCalendarDay.dayInWeek}（
                  <span className="font-mono-num font-bold text-[#D52B1E]">{todayCalendarDay.doseMg} mg</span>
                  ） · 基线 TLS {PATIENT_INFO.tlsRisk} · D1 {PATIENT_INFO.d1Date}
                </p>
              </div>

              {/* Adherence */}
              <div className="pb-3 border-b border-slate-100">
                <p className="text-[12px] font-semibold text-[#637083]">依从性与预防措施</p>
                <ul className="mt-1.5 space-y-1 text-[#28334A]">
                  <li>
                    • 爬坡期服药打卡率：<span className="font-mono-num font-bold text-[#00677F]">100%</span>（今日状态：
                    {scenario === 'interruption'
                      ? '停药超7天暂停待评估'
                      : doseTaken
                      ? '已随餐服药'
                      : '待医生放行后服药'}
                    ）
                  </li>
                  <li>
                    • 今日经口水化：<span className="font-mono-num font-bold">{hydrationCups * 250} mL</span>（{hydrationCups}/8 杯）
                  </li>
                  <li>
                    • 降尿酸预防：别嘌醇 300mg QD（{allopurinolTaken ? '今日已服' : '今日未勾选'}）
                  </li>
                </ul>
              </div>

              {/* Latest Dual Lab Comparison */}
              <div className="pb-3 border-b border-slate-100">
                <p className="text-[12px] font-semibold text-[#637083]">最近两次血生化对比</p>
                <div className="mt-2 rounded-xl bg-[#F7F9FB] border border-slate-200/80 p-2.5">
                  <div className="grid grid-cols-3 text-[11.5px] font-semibold text-[#637083] pb-1.5 border-b border-slate-200">
                    <span>指标</span>
                    <span className="text-right">{prevLab ? prevLab.timingLabel : '基线'}</span>
                    <span className="text-right text-[#08264B]">{latestLab.timingLabel}</span>
                  </div>
                  <div className="divide-y divide-slate-100 text-[12.5px]">
                    <div className="grid grid-cols-3 py-1.5 items-center">
                      <span className="text-[#28334A]">血钾 (mmol/L)</span>
                      <span className="text-right font-mono-num text-[#637083]">
                        {prevLab ? prevLab.potassium.value.toFixed(1) : '—'}
                      </span>
                      <span className="text-right">{renderBiomarkerCell(latestLab.potassium, 1)}</span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 items-center">
                      <span className="text-[#28334A]">血尿酸 (μmol/L)</span>
                      <span className="text-right font-mono-num text-[#637083]">
                        {prevLab ? prevLab.uricAcid.value : '—'}
                      </span>
                      <span className="text-right">{renderBiomarkerCell(latestLab.uricAcid, 0)}</span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 items-center">
                      <span className="text-[#28334A]">血磷 (mmol/L)</span>
                      <span className="text-right font-mono-num text-[#637083]">
                        {prevLab ? prevLab.phosphorus.value.toFixed(2) : '—'}
                      </span>
                      <span className="text-right">{renderBiomarkerCell(latestLab.phosphorus, 2)}</span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 items-center">
                      <span className="text-[#28334A]">血钙 (mmol/L)</span>
                      <span className="text-right font-mono-num text-[#637083]">
                        {prevLab ? prevLab.calcium.value.toFixed(2) : '—'}
                      </span>
                      <span className="text-right">{renderBiomarkerCell(latestLab.calcium, 2)}</span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 items-center">
                      <span className="text-[#28334A]">血肌酐 (μmol/L)</span>
                      <span className="text-right font-mono-num text-[#637083]">
                        {prevLab ? prevLab.creatinine.value : '—'}
                      </span>
                      <span className="text-right">{renderBiomarkerCell(latestLab.creatinine, 0)}</span>
                    </div>
                  </div>
                </div>
                <p className="mt-1.5 text-[11.5px] text-[#9A5B00] font-medium">
                  仅作异常高亮提示，请由经治医生判读
                </p>
              </div>

              {/* Concomitant Meds */}
              <div>
                <p className="text-[12px] font-semibold text-[#637083]">合并用药核查情况</p>
                <p className="mt-1 text-[#28334A]">
                  在用药物：{meds.map((m) => `${m.name}（${m.dosage}）`).join('、')}
                </p>
                {flaggedCypAlerts.length > 0 && (
                  <p className="mt-1 text-[12.5px] font-semibold text-[#D52B1E]">
                    禁用核查记录：曾查询 {flaggedCypAlerts.map((f) => f.name).join('、')}，已提示严禁合用
                  </p>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 bg-[#F7F9FB] flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex-1 min-h-[44px] rounded-xl bg-[#00677F] hover:bg-[#005569] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedSummary ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSummary ? '已复制摘要文本' : '复制复诊摘要'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSummaryModalOpen(false)}
                className="px-4 min-h-[44px] rounded-xl border border-slate-300 bg-white text-[#28334A] text-[14px] font-semibold cursor-pointer"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
