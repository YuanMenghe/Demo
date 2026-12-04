import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Droplets, FlaskConical } from 'lucide-react';
import { FIVE_WEEK_CALENDAR } from '../data/clinicalData';
import { CalendarDay, DemoScenarioId } from '../types';
import { TabletDoseVisual } from './TabletGraphic';

interface TabCalendarProps {
  scenario: DemoScenarioId;
  activeDayIndex: number;
  doseTaken: boolean;
}

export const TabCalendar: React.FC<TabCalendarProps> = ({
  scenario,
  activeDayIndex,
  doseTaken,
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(activeDayIndex);

  useEffect(() => {
    setSelectedDayIndex(activeDayIndex);
  }, [activeDayIndex]);

  const selectedDay: CalendarDay =
    FIVE_WEEK_CALENDAR.find((d) => d.dayIndex === selectedDayIndex) ||
    FIVE_WEEK_CALENDAR[0];

  const weeks = [1, 2, 3, 4, 5];

  const getCategoryStyle = (day: CalendarDay, isSelected: boolean, isToday: boolean) => {
    if (isSelected) {
      return 'bg-[#08264B] text-white border-[#08264B] shadow-sm';
    }
    if (day.category === 'maintenance_start') {
      return 'bg-[#E9EFF7] text-[#08264B] border-[#08264B]/40';
    }
    if (day.category === 'increase') {
      return 'bg-[#FDF2F2] text-[#9F1D13] border-[#EAB5B0]';
    }
    if (day.category === 'prep') {
      return 'bg-[#EBF6F8] text-[#00586B] border-[#B4DCE5]';
    }
    if (isToday) {
      return 'bg-white text-[#08264B] border-[#08264B]';
    }
    return 'bg-[#F7F9FB] text-[#28334A] border-slate-200/80 hover:border-slate-300';
  };

  return (
    <div className="space-y-3.5 pb-4">
      {/* 5-Week Calendar Grid Card */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-baseline justify-between mb-2">
          <h2 className="text-[16px] font-bold text-[#08264B]">4 周爬坡 + W5 维持日历</h2>
          <span className="text-[12px] text-[#637083]">点击任意日期查看详情</span>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] text-[#637083] pb-3 mb-3 border-b border-slate-100">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#FDF2F2] border border-[#D52B1E]" />
            加量双采血日
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#EBF6F8] border border-[#00677F]" />
            T-2/T-1 水化准备日
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#F7F9FB] border border-slate-300" />
            常规服药日
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#E9EFF7] border border-[#08264B]" />
            W5 320mg 维持起始
          </span>
        </div>

        {/* Column Header D1-D7 */}
        <div className="grid grid-cols-[32px_repeat(7,minmax(0,1fr))] gap-1 mb-1.5 text-center text-[11px] font-semibold text-[#637083] font-mono-num">
          <span>周次</span>
          <span>D1</span>
          <span>D2</span>
          <span>D3</span>
          <span>D4</span>
          <span>D5</span>
          <span>D6</span>
          <span>D7</span>
        </div>

        {/* 5 Week Rows */}
        <div className="space-y-1.5">
          {weeks.map((weekNum) => {
            const weekDays = FIVE_WEEK_CALENDAR.filter((d) => d.week === weekNum);
            return (
              <div
                key={weekNum}
                className="grid grid-cols-[32px_repeat(7,minmax(0,1fr))] gap-1 items-center"
              >
                <div className="text-[11px] font-bold text-[#08264B] font-mono-num text-center">
                  W{weekNum}
                </div>
                {weekDays.map((day) => {
                  const isSelected = day.dayIndex === selectedDayIndex;
                  const isToday = day.dayIndex === activeDayIndex;
                  const isPast = day.dayIndex < activeDayIndex;
                  return (
                    <button
                      key={day.dayIndex}
                      type="button"
                      onClick={() => setSelectedDayIndex(day.dayIndex)}
                      aria-label={`第${day.week}周第${day.dayInWeek}天，${day.doseMg}毫克，${day.title}`}
                      className={`relative min-h-[48px] rounded-xl border px-0.5 py-1 flex flex-col items-center justify-center transition-all cursor-pointer ${getCategoryStyle(
                        day,
                        isSelected,
                        isToday
                      )}`}
                    >
                      <span
                        className={`text-[10px] font-mono-num leading-none ${
                          isSelected ? 'text-white/80' : 'text-[#637083]'
                        }`}
                      >
                        {day.shortDate}
                      </span>
                      <span className="text-[11.5px] font-bold font-mono-num leading-tight mt-1">
                        {day.doseMg}
                      </span>
                      <span
                        className={`text-[9px] leading-none mt-0.5 ${
                          isSelected
                            ? 'text-[#FFE082] font-semibold'
                            : isToday
                            ? 'text-[#D52B1E] font-bold'
                            : day.category === 'increase' || day.category === 'maintenance_start'
                            ? 'text-[#D52B1E] font-semibold'
                            : day.category === 'prep'
                            ? 'text-[#00677F]'
                            : 'text-transparent'
                        }`}
                      >
                        {isToday
                          ? scenario === 'interruption'
                            ? '暂停'
                            : '今日'
                          : day.category === 'increase' || day.category === 'maintenance_start'
                          ? '双血'
                          : day.category === 'prep'
                          ? '水化'
                          : isPast
                          ? '✓'
                          : '·'}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      {/* Selected Day Detail Card */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(8,38,75,0.04)]">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-[12.5px] font-mono-num text-[#637083]">
              <CalendarDays className="w-3.5 h-3.5 text-[#00677F]" />
              <span>
                {selectedDay.dateStr} · W{selectedDay.week} D{selectedDay.dayInWeek}（第 {selectedDay.dayIndex} 天）
              </span>
            </div>
            <h3 className="mt-1 text-[16.5px] font-bold text-[#08264B]">
              {selectedDay.title}
            </h3>
            <p className="text-[13px] text-[#637083] mt-0.5">{selectedDay.subtitle}</p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[20px] font-bold font-mono-num text-[#D52B1E]">
              {selectedDay.doseMg} mg
            </span>
            <p className="text-[11.5px] text-[#637083] font-mono-num">
              {selectedDay.strength}mg × {selectedDay.tabletCount}片
            </p>
          </div>
        </div>

        {/* Tablet & Status Strip */}
        <div className="my-3 rounded-xl bg-[#F7F9FB] border border-slate-200/70 px-3.5 py-3 flex items-center justify-between gap-3">
          <TabletDoseVisual
            strength={selectedDay.strength}
            count={selectedDay.tabletCount}
            size="sm"
          />
          <div className="text-right">
            <p className="text-[12.5px] font-semibold text-[#08264B]">
              {selectedDay.dayIndex < activeDayIndex
                ? '已完成当日爬坡记录'
                : selectedDay.dayIndex === activeDayIndex
                ? scenario === 'interruption'
                  ? '停药超7天预警 · 已暂停'
                  : doseTaken
                  ? '今日已完成随餐服药'
                  : '今日待服药'
                : '计划中 · 未到日期'}
            </p>
            <p className="text-[11px] text-[#637083] mt-0.5">规格示意，以实际包装为准</p>
          </div>
        </div>

        {/* Daily Action List */}
        <div>
          <p className="text-[13px] font-bold text-[#08264B] mb-2 flex items-center gap-1.5">
            {selectedDay.category === 'increase' || selectedDay.category === 'maintenance_start' ? (
              <FlaskConical className="w-4 h-4 text-[#D52B1E]" />
            ) : selectedDay.category === 'prep' ? (
              <Droplets className="w-4 h-4 text-[#00677F]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#00677F]" />
            )}
            <span>当日关键执行要点</span>
          </p>
          <ul className="space-y-2">
            {selectedDay.tasks.map((task, index) => (
              <li
                key={index}
                className="text-[13.5px] leading-relaxed text-[#28334A] flex items-start gap-2"
              >
                <span className="text-[#00677F] font-bold mt-0.5 shrink-0">·</span>
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
