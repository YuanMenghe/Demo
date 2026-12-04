export type DemoScenarioId = 'increase' | 'regular' | 'interruption';

export type TabId = 'today' | 'checklist' | 'calendar' | 'safety';

export type TabletStrength = 1 | 5 | 20 | 80;

export interface DoseStep {
  id: string;
  weekLabel: string;
  doseMg: number;
  strength: TabletStrength;
  count: number;
  dayRange: string;
  startDay: number;
  endDay: number;
}

export type DayCategory = 'increase' | 'prep' | 'regular' | 'maintenance_start';

export interface CalendarDay {
  dayIndex: number; // 1..35
  week: number; // 1..5
  dayInWeek: number; // 1..7
  dateStr: string; // YYYY-MM-DD
  shortDate: string; // MM/DD
  doseMg: number;
  prevDoseMg: number;
  strength: TabletStrength;
  tabletCount: number;
  category: DayCategory;
  title: string;
  subtitle: string;
  tasks: string[];
}

export type CypRiskLevel = 'safe' | 'caution' | 'contraindicated';

export interface ConcomitantMed {
  id: string;
  name: string;
  dosage: string;
  category: string;
  risk: CypRiskLevel;
  note: string;
  alertMessage?: string;
}

export interface LabBiomarkerValue {
  value: number;
  status: 'normal' | 'high' | 'low';
}

export interface LabRecord {
  id: string;
  rampDay: string;
  timingLabel: string;
  dateTime: string;
  source: '医嘱录入' | '检验单OCR';
  potassium: LabBiomarkerValue; // 血钾 3.5-5.3 mmol/L
  uricAcid: LabBiomarkerValue; // 血尿酸 208-428 μmol/L
  phosphorus: LabBiomarkerValue; // 血磷 0.85-1.51 mmol/L
  calcium: LabBiomarkerValue; // 血钙 2.11-2.52 mmol/L
  creatinine: LabBiomarkerValue; // 血肌酐 57-97 μmol/L
}

export type MissedDoseOption = 'lt8h' | 'gte8h' | 'vomit' | null;
export type InterruptionOption = '1to7' | 'gt7' | null;
