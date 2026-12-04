import {
  CalendarDay,
  ConcomitantMed,
  DemoScenarioId,
  DoseStep,
  LabRecord,
  TabletStrength,
} from '../types';

export const PATIENT_INFO = {
  name: '王先生',
  age: 64,
  indication: 'R/R CLL/SLL',
  tlsRisk: '中风险',
  setting: '门诊爬坡',
  familyContact: '女儿王女士',
  d1Date: '2026-11-24',
  baselineCrCl: '68 mL/min',
  targetDose: '320 mg QD',
  uricAcidProphylaxis: '别嘌醇 300mg QD',
  hydrationTarget: '≥1.5–2.0 L/日',
  attendingDept: '血液内科门诊 · 李主任团队',
};

export const DEMO_SCENARIOS: Array<{
  id: DemoScenarioId;
  label: string;
  shortTag: string;
  activeDayIndex: number;
  activeStepIndex: number;
}> = [
  {
    id: 'increase',
    label: '加量监测日（W2 D4 · 5mg→10mg）',
    shortTag: 'W2 D4 · 10mg',
    activeDayIndex: 11,
    activeStepIndex: 3, // 0-indexed: 1mg(0), 2mg(1), 5mg(2), 10mg(3)
  },
  {
    id: 'regular',
    label: '常规爬坡日（W1 D2 · 1mg）',
    shortTag: 'W1 D2 · 1mg',
    activeDayIndex: 2,
    activeStepIndex: 0, // 1mg(0)
  },
  {
    id: 'interruption',
    label: '停药超7天预警演练',
    shortTag: '停药 >7天',
    activeDayIndex: 11,
    activeStepIndex: 3,
  },
];

export const DOSE_LADDER: DoseStep[] = [
  { id: 'w1-1', weekLabel: 'W1', doseMg: 1, strength: 1, count: 1, dayRange: 'D1–D3', startDay: 1, endDay: 3 },
  { id: 'w1-2', weekLabel: 'W1', doseMg: 2, strength: 1, count: 2, dayRange: 'D4–D7', startDay: 4, endDay: 7 },
  { id: 'w2-5', weekLabel: 'W2', doseMg: 5, strength: 5, count: 1, dayRange: 'D8–D10', startDay: 8, endDay: 10 },
  { id: 'w2-10', weekLabel: 'W2', doseMg: 10, strength: 5, count: 2, dayRange: 'D11–D14', startDay: 11, endDay: 14 },
  { id: 'w3-20', weekLabel: 'W3', doseMg: 20, strength: 20, count: 1, dayRange: 'D15–D17', startDay: 15, endDay: 17 },
  { id: 'w3-40', weekLabel: 'W3', doseMg: 40, strength: 20, count: 2, dayRange: 'D18–D21', startDay: 18, endDay: 21 },
  { id: 'w4-80', weekLabel: 'W4', doseMg: 80, strength: 80, count: 1, dayRange: 'D22–D24', startDay: 22, endDay: 24 },
  { id: 'w4-160', weekLabel: 'W4', doseMg: 160, strength: 80, count: 2, dayRange: 'D25–D28', startDay: 25, endDay: 28 },
  { id: 'w5-320', weekLabel: 'W5+', doseMg: 320, strength: 80, count: 4, dayRange: 'D29起', startDay: 29, endDay: 35 },
];

export const BIOMARKER_REFS = {
  potassium: { label: '血钾', unit: 'mmol/L', range: '3.5–5.3' },
  uricAcid: { label: '血尿酸', unit: 'μmol/L', range: '208–428' },
  phosphorus: { label: '血磷', unit: 'mmol/L', range: '0.85–1.51' },
  calcium: { label: '血钙', unit: 'mmol/L', range: '2.11–2.52' },
  creatinine: { label: '血肌酐', unit: 'μmol/L', range: '57–97' },
};

export const INITIAL_LAB_RECORDS: LabRecord[] = [
  {
    id: 'lab-baseline',
    rampDay: '基线 D0',
    timingLabel: '首次服药前',
    dateTime: '2026-11-23 08:30',
    source: '医嘱录入',
    potassium: { value: 4.1, status: 'normal' },
    uricAcid: { value: 446, status: 'high' },
    phosphorus: { value: 1.12, status: 'normal' },
    calcium: { value: 2.28, status: 'normal' },
    creatinine: { value: 84, status: 'normal' },
  },
  {
    id: 'lab-w1d4',
    rampDay: 'W1 D4 (2mg)',
    timingLabel: '服药后 4–6h',
    dateTime: '2026-11-27 14:20',
    source: '检验单OCR',
    potassium: { value: 4.3, status: 'normal' },
    uricAcid: { value: 382, status: 'normal' },
    phosphorus: { value: 1.24, status: 'normal' },
    calcium: { value: 2.24, status: 'normal' },
    creatinine: { value: 86, status: 'normal' },
  },
  {
    id: 'lab-w2d1',
    rampDay: 'W2 D1 (5mg)',
    timingLabel: '服药后 4–6h',
    dateTime: '2026-12-01 14:10',
    source: '检验单OCR',
    potassium: { value: 4.6, status: 'normal' },
    uricAcid: { value: 368, status: 'normal' },
    phosphorus: { value: 1.38, status: 'normal' },
    calcium: { value: 2.18, status: 'normal' },
    creatinine: { value: 89, status: 'normal' },
  },
  {
    id: 'lab-w2d4-pre',
    rampDay: 'W2 D4 (10mg)',
    timingLabel: '服药前抽血',
    dateTime: '2026-12-04 08:15',
    source: '检验单OCR',
    potassium: { value: 4.5, status: 'normal' },
    uricAcid: { value: 356, status: 'normal' },
    phosphorus: { value: 1.32, status: 'normal' },
    calcium: { value: 2.21, status: 'normal' },
    creatinine: { value: 88, status: 'normal' },
  },
];

export const SIMULATED_OCR_RECORDS: LabRecord[] = [
  {
    id: 'lab-w2d4-post',
    rampDay: 'W2 D4 (10mg)',
    timingLabel: '服药后 4–6h',
    dateTime: '2026-12-04 14:05',
    source: '检验单OCR',
    potassium: { value: 5.4, status: 'high' },
    uricAcid: { value: 394, status: 'normal' },
    phosphorus: { value: 1.56, status: 'high' },
    calcium: { value: 2.13, status: 'normal' },
    creatinine: { value: 93, status: 'normal' },
  },
  {
    id: 'lab-w2d5-fup',
    rampDay: 'W2 D5 (10mg)',
    timingLabel: '次日复查',
    dateTime: '2026-12-05 08:25',
    source: '检验单OCR',
    potassium: { value: 4.7, status: 'normal' },
    uricAcid: { value: 362, status: 'normal' },
    phosphorus: { value: 1.34, status: 'normal' },
    calcium: { value: 2.19, status: 'normal' },
    creatinine: { value: 87, status: 'normal' },
  },
];

export const INITIAL_CONCOMITANT_MEDS: ConcomitantMed[] = [
  {
    id: 'med-allopurinol',
    name: '别嘌醇',
    dosage: '300 mg QD',
    category: '降尿酸预防用药',
    risk: 'safe',
    note: 'TLS 预防核心用药 · 无 CYP3A 禁忌，建议每日规律服用',
  },
  {
    id: 'med-amlodipine',
    name: '氨氯地平',
    dosage: '5 mg QD',
    category: '日常降压药',
    risk: 'safe',
    note: '可常规合用 · 爬坡期保持血压平稳并定期复测',
  },
];

export const CYP_CHECK_CATALOG: ConcomitantMed[] = [
  {
    id: 'cyp-voriconazole',
    name: '伏立康唑',
    dosage: '抗真菌药 · 强效 CYP3A 抑制剂',
    category: '抗感染用药',
    risk: 'contraindicated',
    note: '强效 CYP3A 抑制剂',
    alertMessage:
      '✗ 说明书禁用：起始及爬坡期禁用强效 CYP3A 抑制剂，高 TLS 风险，请立即联系经治医生或药师',
  },
  {
    id: 'cyp-clarithromycin',
    name: '克拉霉素',
    dosage: '大环内酯类抗生素 · 强效 CYP3A 抑制剂',
    category: '抗感染用药',
    risk: 'contraindicated',
    note: '强效 CYP3A 抑制剂',
    alertMessage:
      '✗ 说明书禁用：起始及爬坡期禁用强效 CYP3A 抑制剂，高 TLS 风险，请立即联系经治医生或药师',
  },
  {
    id: 'cyp-grapefruit',
    name: '西柚/葡萄柚',
    dosage: '水果/果汁 · 强效 CYP3A 抑制食物',
    category: '饮食禁忌',
    risk: 'contraindicated',
    note: '含呋喃香豆素，显著抑制肠道 CYP3A4',
    alertMessage:
      '✗ 说明书禁用：起始及爬坡期禁用强效 CYP3A 抑制剂，高 TLS 风险，请立即联系经治医生或药师',
  },
  {
    id: 'cyp-itraconazole',
    name: '伊曲康唑',
    dosage: '抗真菌药 · 强效 CYP3A 抑制剂',
    category: '抗感染用药',
    risk: 'contraindicated',
    note: '强效 CYP3A 抑制剂',
    alertMessage:
      '✗ 说明书禁用：起始及爬坡期禁用强效 CYP3A 抑制剂，高 TLS 风险，请立即联系经治医生或药师',
  },
  {
    id: 'cyp-metformin',
    name: '二甲双胍',
    dosage: '500 mg BID · 降糖药',
    category: '慢病常规用药',
    risk: 'safe',
    note: '无已知 CYP3A 相互作用，注意随餐服用并常规监测肾功能',
  },
  {
    id: 'cyp-omeprazole',
    name: '奥美拉唑',
    dosage: '20 mg QD · 抑酸护胃药',
    category: '消化系统用药',
    risk: 'caution',
    note: '非强效 CYP3A 抑制剂，建议告知经治医生并在医嘱下合并使用',
  },
];

function getStepForDay(dayIndex: number): DoseStep {
  return (
    DOSE_LADDER.find((s) => dayIndex >= s.startDay && dayIndex <= s.endDay) ||
    DOSE_LADDER[DOSE_LADDER.length - 1]
  );
}

function addDays(baseDateStr: string, offset: number): { dateStr: string; shortDate: string } {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    shortDate: `${Number(mm)}/${Number(dd)}`,
  };
}

const INCREASE_DAYS = new Set([1, 4, 8, 11, 15, 18, 22, 25, 29]);
const PREP_DAYS = new Set([3, 6, 7, 9, 10, 13, 14, 16, 17, 20, 21, 23, 24, 27, 28]);

export function buildFiveWeekCalendar(): CalendarDay[] {
  const days: CalendarDay[] = [];
  for (let i = 1; i <= 35; i++) {
    const week = Math.ceil(i / 7);
    const dayInWeek = ((i - 1) % 7) + 1;
    const step = getStepForDay(i);
    const prevStep = i === 1 ? null : getStepForDay(i - 1);
    const prevDoseMg = prevStep ? prevStep.doseMg : 0;
    const { dateStr, shortDate } = addDays(PATIENT_INFO.d1Date, i - 1);

    let category: CalendarDay['category'] = 'regular';
    let title = '常规爬坡日';
    let subtitle = `维持当前 ${step.doseMg} mg 剂量`;
    let tasks: string[] = [
      `随正餐整片吞服 ${step.doseMg} mg（${step.strength} mg × ${step.count} 片）`,
      '规律服用预防性降尿酸药：别嘌醇 300mg QD',
      '保持日常经口饮水 1500–2000 mL，注意观察尿量',
    ];

    if (i === 29) {
      category = 'maintenance_start';
      title = '目标维持起始日 · 双采血';
      subtitle = '160 mg → 320 mg（进入目标维持期）';
      tasks = [
        '① 服药前门诊抽血查 TLS 五项生化，等待医生放行',
        '② 医生确认后随正餐吞服 320 mg（80 mg × 4 片）',
        '③ 服药后 4–6 小时复查采血并上传检验单 (OCR)',
        '维持足量水化（≥1.5–2.0L）及别嘌醇 300mg QD',
      ];
    } else if (INCREASE_DAYS.has(i)) {
      category = 'increase';
      title = i === 1 ? '首次起始日 · 双采血' : '加量监测日 · 双采血';
      subtitle = i === 1 ? '起始剂量 1 mg' : `剂量上调：${prevDoseMg} mg → ${step.doseMg} mg`;
      tasks = [
        '① 服药前完成 TLS 五项抽血，结果回报后经医生放行',
        `② 随正餐整片吞服 ${step.doseMg} mg（${step.strength} mg × ${step.count} 片），严禁掰开/压碎`,
        '③ 服药后 4–6 小时按时复查采血并上传检验单',
        '当日水化目标 1500–2000 mL（约 8 杯）+ 别嘌醇 300mg',
      ];
    } else if (PREP_DAYS.has(i)) {
      category = 'prep';
      const nextJumpDay = [4, 8, 11, 15, 18, 22, 25, 29].find((d) => d > i);
      const nextStep = nextJumpDay ? getStepForDay(nextJumpDay) : step;
      const daysUntil = nextJumpDay ? nextJumpDay - i : 1;
      title = daysUntil === 2 ? 'T-2 水化准备日' : 'T-1 水化准备日';
      subtitle = `为第 ${nextJumpDay} 天加量至 ${nextStep.doseMg} mg 做准备`;
      tasks = [
        `提前强化经口水化：今日务必饮水 1500–2000 mL（6–8 杯）`,
        `按计划随正餐服用当前剂量 ${step.doseMg} mg（${step.strength} mg × ${step.count} 片）`,
        '确认别嘌醇 300mg 已服，核查无新增禁用合并用药/西柚',
        daysUntil === 1 ? '预约确认明日门诊服药前抽血与 4–6h 复查时段' : '留意尿量与身体状况，家属同步收到提醒',
      ];
    } else if (i > 29) {
      category = 'regular';
      title = '维持期常规服药日';
      subtitle = '每日 320 mg 持续维持治疗';
      tasks = [
        '随正餐整片吞服 320 mg（80 mg × 4 片）',
        '按医嘱定期血液科复诊，监测血常规及生化指标',
        '避免食用西柚/葡萄柚及未经医生确认的合并药物',
      ];
    }

    days.push({
      dayIndex: i,
      week,
      dayInWeek,
      dateStr,
      shortDate,
      doseMg: step.doseMg,
      prevDoseMg,
      strength: step.strength as TabletStrength,
      tabletCount: step.count,
      category,
      title,
      subtitle,
      tasks,
    });
  }
  return days;
}

export const FIVE_WEEK_CALENDAR = buildFiveWeekCalendar();

export const TLS_RED_FLAGS = [
  {
    id: 'oliguria',
    title: '少尿 / 无尿',
    detail: '排尿量明显减少、尿色极深或超过 8 小时无排尿',
  },
  {
    id: 'nausea',
    title: '严重恶心、呕吐',
    detail: '反复恶心呕吐，导致无法正常进食或经口足量饮水',
  },
  {
    id: 'cramp',
    title: '肌肉抽搐 / 麻木',
    detail: '四肢肌肉痉挛抽搐、口周或指尖明显发麻（警惕电解质紊乱）',
  },
  {
    id: 'palpitation',
    title: '心悸 / 心慌',
    detail: '心跳明显加快、节律不齐、胸闷或突感乏力头晕',
  },
  {
    id: 'fever',
    title: '高热 ≥ 38°C',
    detail: '体温达到或超过 38.0°C，或伴明显寒战、感染迹象',
  },
];
