import { useEffect, useMemo, useState } from 'react';
import { Bike, Car, TrendingUp, Truck } from 'lucide-react';
import { GoWheelsService } from '@/lib/gowheels';
import type { RentalWithVehicle, Vehicle } from '@/lib/types';
import { Card, StatusBadge } from '@/components/ui';
import { SkeletonRows } from '@/components/SkeletonRows';
import { EmptyState } from '@/components/EmptyState';
import { formatRs, formatRentalNo, vehicleTitle } from '@/lib/format';
import { useRouter } from '@/components/AppShell';

function KpiCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: typeof Car;
  label: string;
  value: string;
  trend: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-tint">
          <Icon size={20} strokeWidth={1.5} className="text-primary" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-[12px] font-medium text-success">
          <TrendingUp size={12} strokeWidth={1.5} /> {trend}
        </span>
      </div>
      <p className="tnum mt-4 text-[28px] font-semibold leading-none text-ink">{value}</p>
      <p className="mt-2 text-[14px] text-body">{label}</p>
    </Card>
  );
}

function DonutChart({ vehicles }: { vehicles: Vehicle[] }) {
  const counts = useMemo(() => {
    return {
      Cars: vehicles.filter((v) => v.type === 'car').length,
      Bikes: vehicles.filter((v) => v.type === 'bike').length,
      Trucks: vehicles.filter((v) => v.type === 'truck').length,
    };
  }, [vehicles]);
  const total = vehicles.length || 1;
  const segments = [
    { label: 'Cars', value: counts.Cars, color: '#4F46E5' },
    { label: 'Bikes', value: counts.Bikes, color: '#34D399' },
    { label: 'Trucks', value: counts.Trucks, color: '#F59E0B' },
  ];
  const R = 54;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="flex items-center gap-8">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={R} fill="none" stroke="#F1F5F9" strokeWidth="18" />
          {segments.map((s) => {
            const frac = s.value / total;
            const dash = `${frac * C} ${C}`;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="18"
                strokeDasharray={dash}
                strokeDashoffset={-offset * C}
              />
            );
            offset += frac;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="tnum text-[24px] font-semibold text-ink">
            {Math.round(((counts.Cars + counts.Bikes) / total) * 100)}%
          </span>
          <span className="text-[12px] text-muted">utilized</span>
        </div>
      </div>
      <ul className="space-y-3">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2.5 text-[14px]">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="w-14 text-body">{s.label}</span>
            <span className="tnum font-medium text-ink">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RevenueChart({ rentals }: { rentals: RentalWithVehicle[] }) {
  const days = useMemo(() => {
    const out: Array<{ label: string; value: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toDateString();
      out.push({
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        value: rentals
          .filter((r) => new Date(r.created_at).toDateString() === key)
          .reduce((sum, r) => sum + r.total, 0),
      });
    }
    return out;
  }, [rentals]);
  const max = Math.max(...days.map((d) => d.value), 1);

  return (
    <div className="flex h-40 items-end justify-between gap-3">
      {days.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
          <span className="tnum text-[12px] text-muted">{d.value > 0 ? formatRs(d.value) : ''}</span>
          <div
            className="w-full rounded-t-md bg-primary transition-all"
            style={{ height: `${Math.max((d.value / max) * 110, 4)}px` }}
          />
          <span className="text-[12px] text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Dashboard() {
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [rentals, setRentals] = useState<RentalWithVehicle[] | null>(null);
  const service = GoWheelsService.getInstance();
  const { navigate } = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [v, r] = await Promise.all([service.getVehicles(), service.getRentals()]);
      if (!mounted) return;
      setVehicles(v);
      setRentals(r);
    })();
    return () => {
      mounted = false;
    };
  }, [service]);

  const available = vehicles?.filter((v) => v.status === 'available').length ?? 0;
  const rented = vehicles?.filter((v) => v.status === 'rented').length ?? 0;
  const revenueToday =
    rentals
      ?.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString())
      .reduce((sum, r) => sum + r.total, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px]">Good morning, Admin</h1>
        <p className="mt-1 text-[14px] text-body">Here's what's happening with your fleet today.</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <KpiCard icon={Car} label="Total Fleet" value={String(vehicles?.length ?? 0)} trend="+8% vs last week" />
        <KpiCard icon={Truck} label="Available" value={String(available)} trend="+2 vs yesterday" />
        <KpiCard icon={Bike} label="Currently Rented" value={String(rented)} trend="+8% vs last week" />
        <KpiCard icon={TrendingUp} label="Revenue Today" value={formatRs(revenueToday)} trend="+8% vs last week" />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-[16px]">Fleet Utilization</h2>
          <div className="mt-6">
            {vehicles ? <DonutChart vehicles={vehicles} /> : <div className="h-40 animate-pulse rounded-lg bg-app" />}
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-[16px]">Revenue, Last 7 Days</h2>
          <div className="mt-6">
            {rentals ? <RevenueChart rentals={rentals} /> : <div className="h-40 animate-pulse rounded-lg bg-app" />}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="text-[16px]">Recent Rentals</h2>
          <button
            className="text-[14px] font-medium text-primary hover:text-primary-dark"
            onClick={() => navigate({ name: 'rentals' })}
          >
            View all
          </button>
        </div>
        <table className="w-full">
          <thead className="sticky top-0 bg-app">
            <tr className="text-left text-[12px] uppercase tracking-wide text-muted">
              <th className="px-6 py-3 font-medium">Rental ID</th>
              <th className="px-6 py-3 font-medium">Vehicle</th>
              <th className="px-6 py-3 font-medium">Customer</th>
              <th className="px-6 py-3 text-right font-medium">Days</th>
              <th className="px-6 py-3 text-right font-medium">Total</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          {rentals === null ? (
            <SkeletonRows rows={5} cols={6} />
          ) : rentals.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6}>
                  <EmptyState title="No rentals yet" subtitle="Create a rental to see it here." />
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {rentals.slice(0, 5).map((r) => (
                <tr key={r.id} className="h-[56px] border-t border-line hover:bg-app">
                  <td className="tnum px-6 font-medium text-ink">{formatRentalNo(r.rental_no)}</td>
                  <td className="px-6 font-medium text-ink">
                    {r.vehicle ? vehicleTitle(r.vehicle) : '—'}
                  </td>
                  <td className="px-6 text-body">{r.customer_name}</td>
                  <td className="tnum px-6 text-right text-body">{r.days}</td>
                  <td className="tnum px-6 text-right font-medium text-ink">{formatRs(r.total)}</td>
                  <td className="px-6">
                    <StatusBadge
                      tone={r.status === 'active' ? 'info' : 'success'}
                      label={r.status === 'active' ? 'Active' : 'Returned'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </Card>
    </div>
  );
}
