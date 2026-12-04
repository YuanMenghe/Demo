import React from 'react';
import { TabletStrength } from '../types';

interface TabletIconProps {
  strength: TabletStrength;
  size?: 'sm' | 'md' | 'lg';
}

const TABLET_STYLES: Record<
  TabletStrength,
  {
    fill: string;
    highlight: string;
    stroke: string;
    text: string;
    label: string;
    colorName: string;
    shape: 'circle' | 'oval' | 'caplet';
  }
> = {
  1: {
    fill: '#F7E7C0',
    highlight: '#FFF6E0',
    stroke: '#C59A3D',
    text: '#6A4D0D',
    label: '1mg',
    colorName: '淡黄圆形片',
    shape: 'circle',
  },
  5: {
    fill: '#CBE7EE',
    highlight: '#E9F7FA',
    stroke: '#00677F',
    text: '#00485A',
    label: '5mg',
    colorName: '浅青圆形片',
    shape: 'circle',
  },
  20: {
    fill: '#F6D3CB',
    highlight: '#FDECE8',
    stroke: '#C24A38',
    text: '#882416',
    label: '20mg',
    colorName: '浅珊椭圆形片',
    shape: 'oval',
  },
  80: {
    fill: '#CFDCEB',
    highlight: '#EAF1F8',
    stroke: '#08264B',
    text: '#08264B',
    label: '80mg',
    colorName: '深蓝长圆形片',
    shape: 'caplet',
  },
};

export const SingleTabletSvg: React.FC<TabletIconProps> = ({ strength, size = 'lg' }) => {
  const style = TABLET_STYLES[strength];
  const scale = size === 'sm' ? 0.62 : size === 'md' ? 0.84 : 1;

  if (style.shape === 'caplet') {
    const w = Math.round(78 * scale);
    const h = Math.round(42 * scale);
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 78 42"
        role="img"
        aria-label={`${strength}mg 索托克拉片示意`}
        className="shrink-0 drop-shadow-[0_2px_3px_rgba(8,38,75,0.14)]"
      >
        <rect
          x="2"
          y="3"
          width="74"
          height="36"
          rx="18"
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth="2"
        />
        <rect
          x="7"
          y="7"
          width="64"
          height="12"
          rx="6"
          fill={style.highlight}
          opacity="0.7"
        />
        <text
          x="39"
          y="26"
          textAnchor="middle"
          fill={style.text}
          fontSize="14"
          fontWeight="700"
          className="font-mono-num"
        >
          80
        </text>
      </svg>
    );
  }

  if (style.shape === 'oval') {
    const w = Math.round(68 * scale);
    const h = Math.round(44 * scale);
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 68 44"
        role="img"
        aria-label={`${strength}mg 索托克拉片示意`}
        className="shrink-0 drop-shadow-[0_2px_3px_rgba(194,74,56,0.14)]"
      >
        <ellipse
          cx="34"
          cy="22"
          rx="31"
          ry="19"
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth="2"
        />
        <ellipse
          cx="34"
          cy="15"
          rx="22"
          ry="7"
          fill={style.highlight}
          opacity="0.65"
        />
        <text
          x="34"
          y="27"
          textAnchor="middle"
          fill={style.text}
          fontSize="14"
          fontWeight="700"
          className="font-mono-num"
        >
          20
        </text>
      </svg>
    );
  }

  const dim = Math.round((strength === 1 ? 48 : 54) * scale);
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 56 56"
      role="img"
      aria-label={`${strength}mg 索托克拉片示意`}
      className="shrink-0 drop-shadow-[0_2px_3px_rgba(0,33,71,0.12)]"
    >
      <circle
        cx="28"
        cy="28"
        r="24"
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth="2"
      />
      <circle
        cx="28"
        cy="28"
        r="19"
        fill="none"
        stroke={style.highlight}
        strokeWidth="1.5"
        opacity="0.85"
      />
      <ellipse
        cx="24"
        cy="18"
        rx="10"
        ry="5"
        fill={style.highlight}
        opacity="0.7"
      />
      <text
        x="28"
        y="33"
        textAnchor="middle"
        fill={style.text}
        fontSize="16"
        fontWeight="700"
        className="font-mono-num"
      >
        {strength}
      </text>
    </svg>
  );
};

interface TabletGroupProps {
  strength: TabletStrength;
  count: number;
  size?: 'sm' | 'md' | 'lg';
}

export const TabletDoseVisual: React.FC<TabletGroupProps> = ({
  strength,
  count,
  size = 'lg',
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <SingleTabletSvg strength={strength} size={size} />
        </div>
      ))}
    </div>
  );
};

export const TabletSpecReferenceStrip: React.FC = () => {
  const strengths: TabletStrength[] = [1, 5, 20, 80];
  return (
    <div className="mt-3 pt-3 border-t border-slate-200/80">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-medium text-[#637083]">4 种片剂规格区分参考</span>
        <span className="text-[11px] text-[#637083]">规格示意，以实际包装为准</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {strengths.map((s) => (
          <div
            key={s}
            className="flex flex-col items-center justify-between py-2 px-1 rounded-xl bg-[#F7F9FB] border border-slate-200/70"
          >
            <div className="h-9 flex items-center justify-center">
              <SingleTabletSvg strength={s} size="sm" />
            </div>
            <span className="text-[12px] font-semibold text-[#08264B] font-mono-num mt-1">
              {s} mg
            </span>
            <span className="text-[10px] text-[#637083] whitespace-nowrap">
              {TABLET_STYLES[s].colorName}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
