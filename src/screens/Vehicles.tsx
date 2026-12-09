import { useEffect, useMemo, useState } from 'react';
import { Bike, Car, Plus, Search, Truck } from 'lucide-react';
import { GoWheelsService } from '@/lib/gowheels';
import type { Vehicle, VehicleType } from '@/lib/types';
import { Button, Card, Select, StatusBadge } from '@/components/ui';
import { SkeletonRows } from '@/components/SkeletonRows';
import { EmptyState } from '@/components/EmptyState';
import { formatRs, SPEC_SUFFIX, TYPE_LABELS } from '@/lib/format';
import { useRouter } from '@/components/AppShell';

const TYPE_ICONS: Record<VehicleType, typeof Car> = { car: Car, bike: Bike, truck: Truck };

export function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | VehicleType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'rented'>('all');
  const [page, setPage] = useState(1);
  const service = GoWheelsService.getInstance();
  const { navigate } = useRouter();
  const toast = useMemo(() => ({ error: (m: string) => console.error(m) }), []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const v = await service.getVehicles();
        if (mounted) setVehicles(v);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to load vehicles');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [service, toast]);

  const filtered = useMemo(() => {
    if (!vehicles) return null;
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (typeFilter !== 'all' && v.type !== typeFilter) return false;
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (q && !`${v.brand} ${v.model} ${v.vehicle_id}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [vehicles, query, typeFilter, statusFilter]);

  const perPage = 8;
  const totalPages = filtered ? Math.max(Math.ceil(filtered.length / perPage), 1) : 1;
  const pageRows = filtered?.slice((page - 1) * perPage, page * perPage) ?? null;

  const segments: Array<{ key: 'all' | VehicleType; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'car', label: 'Cars' },
    { key: 'bike', label: 'Bikes' },
    { key: 'truck', label: 'Trucks' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px]">Vehicles</h1>
          <p className="mt-1 text-[14px] text-body">Manage and rent your fleet</p>
        </div>
        <Button onClick={() => navigate({ name: 'add-vehicle' })}>
          <Plus size={20} strokeWidth={1.5} className="mr-2" /> Add Vehicle
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-4 border-b border-line p-6">
          <div className="relative w-72">
            <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search brand, model or ID"
              className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-[14px] text-ink outline-none placeholder:text-muted focus:border-primary focus:shadow-[0_0_0_2px_#4F46E5]"
            />
          </div>
          <div className="flex h-10 items-center rounded-lg border border-line bg-app p-1">
            {segments.map((s) => (
              <button
                key={s.key}
                onClick={() => {
                  setTypeFilter(s.key);
                  setPage(1);
                }}
                className={`h-8 rounded-md px-3 text-[14px] font-medium transition-colors ${
                  typeFilter === s.key ? 'bg-white text-ink shadow-card' : 'text-body hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="available">Available</option>
              <option value="rented">Rented</option>
            </Select>
          </div>
        </div>

        <table className="w-full">
          <thead className="sticky top-0 bg-app">
            <tr className="text-left text-[12px] uppercase tracking-wide text-muted">
              <th className="px-6 py-3 font-medium">Vehicle</th>
              <th className="px-6 py-3 font-medium">Type</th>
              <th className="px-6 py-3 font-medium">Specs</th>
              <th className="px-6 py-3 text-right font-medium">Rate per day</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          {vehicles === null ? (
            <SkeletonRows rows={5} cols={6} />
          ) : pageRows && pageRows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={6}>
                  <EmptyState title="No vehicles found" subtitle="Try adjusting your filters or add a new vehicle." />
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {pageRows?.map((v) => {
                const Icon = TYPE_ICONS[v.type];
                return (
                  <tr key={v.id} className="h-[56px] border-t border-line hover:bg-app">
                    <td className="px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-tint">
                          <Icon size={18} strokeWidth={1.5} className="text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-ink">
                            {v.brand} {v.model}
                          </p>
                          <p className="text-[12px] text-muted">{v.vehicle_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 text-body">{TYPE_LABELS[v.type]}</td>
                    <td className="tnum px-6 text-body">
                      {v.spec_value}
                      {SPEC_SUFFIX[v.type]}
                    </td>
                    <td className="tnum px-6 text-right font-medium text-ink">{formatRs(v.rate_per_day)}</td>
                    <td className="px-6">
                      <StatusBadge
                        tone={v.status === 'available' ? 'success' : 'danger'}
                        label={v.status === 'available' ? 'Available' : 'Rented'}
                      />
                    </td>
                    <td className="px-6 text-right">
                      <Button
                        variant="secondary"
                        disabled={v.status === 'rented'}
                        onClick={() => navigate({ name: 'new-rental', vehicleId: v.vehicle_id })}
                      >
                        Rent
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>

        <div className="flex items-center justify-between border-t border-line px-6 py-4">
          <p className="text-[12px] text-muted">
            Page {page} of {totalPages} · {filtered?.length ?? 0} vehicles
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
