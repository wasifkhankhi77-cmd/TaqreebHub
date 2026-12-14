'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compactPKR, formatPKR } from '@/lib/utils';

const MAUVE = '#86525D';
const ROSE = '#C48A92';
const VIOLET = '#9A5BC0';

export const STATUS_COLORS: Record<string, string> = {
  pending: '#C77700',
  approved: '#0F8A57',
  completed: '#86525D',
  rejected: '#B3261E',
  cancelled: '#9A8E91',
};

const tooltipStyle = {
  background: 'rgb(var(--card))',
  border: '1px solid rgb(var(--line) / var(--line-alpha))',
  borderRadius: 16,
  boxShadow: '0 18px 36px -18px rgba(90,50,60,.5)',
  color: 'rgb(var(--ink))',
  fontSize: 13,
};
const tick = { fill: 'currentColor', fontSize: 12, fontWeight: 600 };

function Wrap({ children, height = 260, label }: { children: React.ReactElement; height?: number; label: string }) {
  return (
    <div className="w-full text-muted" style={{ height }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

/** Revenue, last 6 months (line chart). */
export function RevenueChart({ data }: { data: { month: string; revenue: number; bookings: number }[] }) {
  return (
    <Wrap label="Revenue over the last six months">
      <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="currentColor" strokeOpacity={0.15} strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="month" tick={tick} axisLine={false} tickLine={false} />
        <YAxis tick={tick} axisLine={false} tickLine={false} tickFormatter={(v) => compactPKR(v).replace('Rs ', '')} width={48} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [formatPKR(v), 'Revenue']} cursor={{ stroke: ROSE, strokeDasharray: '4 4' }} />
        <Line type="monotone" dataKey="revenue" stroke={MAUVE} strokeWidth={3.5} dot={{ r: 4, fill: '#fff', stroke: MAUVE, strokeWidth: 2.5 }} activeDot={{ r: 7, fill: MAUVE, stroke: '#fff', strokeWidth: 2 }} />
      </LineChart>
    </Wrap>
  );
}

/** Most booked halls (bar chart, top bar highlighted). */
export function PopularHallsChart({ data }: { data: { name: string; bookings: number; revenue: number }[] }) {
  const rows = data.map((d) => ({ ...d, short: d.name.length > 14 ? d.name.slice(0, 13) + '…' : d.name }));
  return (
    <Wrap label="Most booked halls">
      <BarChart data={rows} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="barHi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C48A92" />
            <stop offset="100%" stopColor="#86525D" />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="currentColor" strokeOpacity={0.15} strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="short" tick={tick} axisLine={false} tickLine={false} interval={0} />
        <YAxis tick={tick} axisLine={false} tickLine={false} allowDecimals={false} width={28} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(134,82,93,.08)' }} formatter={(v: number, _n, p) => [`${v} bookings · ${formatPKR(p.payload.revenue)}`, p.payload.name]} />
        <Bar dataKey="bookings" radius={[12, 12, 4, 4]} maxBarSize={56}>
          {rows.map((_, i) => (
            <Cell key={i} fill={i === 0 ? 'url(#barHi)' : 'rgba(134,82,93,.28)'} />
          ))}
        </Bar>
      </BarChart>
    </Wrap>
  );
}

/** Booking status share (donut/pie). */
export function StatusPieChart({ data }: { data: { status: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (!total) return <p className="py-16 text-center text-sm text-muted">No bookings yet.</p>;
  return (
    <Wrap label="Booking status breakdown" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="status" innerRadius={58} outerRadius={92} paddingAngle={3} stroke="none">
          {data.map((d) => (
            <Cell key={d.status} fill={STATUS_COLORS[d.status] ?? ROSE} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number, n: string) => [`${v} (${Math.round((v / total) * 100)}%)`, n.charAt(0).toUpperCase() + n.slice(1)]} />
        <Legend iconType="circle" formatter={(v: string) => <span className="text-xs font-bold capitalize text-ink">{v}</span>} />
      </PieChart>
    </Wrap>
  );
}

/** Dynamic pricing impact: base price revenue vs. final revenue per month. */
export function PricingImpactChart({ data }: { data: { month: string; base: number; final: number; impact: number }[] }) {
  return (
    <Wrap label="Dynamic pricing impact">
      <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="finalFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={VIOLET} stopOpacity={0.35} />
            <stop offset="100%" stopColor={VIOLET} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="currentColor" strokeOpacity={0.15} strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="month" tick={tick} axisLine={false} tickLine={false} />
        <YAxis tick={tick} axisLine={false} tickLine={false} tickFormatter={(v) => compactPKR(v).replace('Rs ', '')} width={48} />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v: number, n: string) => [formatPKR(v), n === 'final' ? 'With dynamic pricing' : 'At base price']}
        />
        <Area type="monotone" dataKey="base" stroke={ROSE} strokeWidth={2.5} strokeDasharray="6 5" fill="none" />
        <Area type="monotone" dataKey="final" stroke={VIOLET} strokeWidth={3} fill="url(#finalFill)" />
      </AreaChart>
    </Wrap>
  );
}
