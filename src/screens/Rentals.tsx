import { useEffect, useMemo, useState } from 'react';
import { GoWheelsService } from '@/lib/gowheels';
import { RentalError } from '@/lib/core';
import type { RentalStatus, RentalWithVehicle } from '@/lib/types';
import { Button, Card, StatusBadge } from '@/components/ui';
import { SkeletonRows } from '@/components/SkeletonRows';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner, useToast } from '@/components/Toast';
import { formatRs, formatRentalNo, vehicleTitle } from '@/lib/format';

type Tab = 'active' | 'returned' | 'all';

function ReturnModal({
  rental,
  onConfirm,
  onCancel,
  busy,
}: {
  rental: RentalWithVehicle;
  onConfirm: () => void;
  onCancel: () => void;
  busy: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-[420px] rounded-card border border-line bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.16)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[16px]">Return this vehicle?</h2>
        <p className="mt-2 text-[14px] text-body">
          {rental.vehicle ? vehicleTitle(rental.vehicle) : 'The vehicle'} will be marked as returned for{' '}
          <span className="font-medium text-ink">{rental.customer_name}</span> and made available for new
          rentals.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={busy}>
            {busy ? 'Returning…' : 'Confirm Return'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Rentals() {
  const [rentals, setRentals] = useState<RentalWithVehicle[] | null>(null);
  const [tab, setTab] = useState<Tab>('active');
  const [target, setTarget] = useState<RentalWithVehicle | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const service = GoWheelsService.getInstance();
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const r = await service.getRentals();
      if (mounted) setRentals(r);
    })();
    return () => {
      mounted = false;
    };
  }, [service]);

  const filtered = useMemo(() => {
    if (!rentals) return null;
    if (tab === 'all') return rentals;
    return rentals.filter((r) => r.status === (tab as RentalStatus));
  }, [rentals, tab]);

  const counts = useMemo(() => {
    if (!rentals) return { active: 0, returned: 0, all: 0 };
    return {
      active: rentals.filter((r) => r.status === 'active').length,
      returned: rentals.filter((r) => r.status === 'returned').length,
      all: rentals.length,
    };
  }, [rentals]);

  async function confirmReturn() {
    if (!target) return;
    setBusy(true);
    setBanner(null);
    try {
      await service.returnVehicle(target);
      setRentals(await service.getRentals());
      toast.success(`Vehicle returned — ${target.vehicle ? vehicleTitle(target.vehicle) : 'unit'} is now available`);
      setTarget(null);
    } catch (err) {
      setBanner(err instanceof RentalError ? err.message : 'Failed to record the return. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'active', label: 'Active' },
    { key: 'returned', label: 'Returned' },
    { key: 'all', label: 'All' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px]">Rentals</h1>
        <p className="mt-1 text-[14px] text-body">Track every rental from pickup to return.</p>
      </div>

      {banner && <ErrorBanner message={banner} onDismiss={() => setBanner(null)} />}

      <Card>
        <div className="flex gap-1 border-b border-line px-6 pt-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 border-b-2 px-3 pb-3 text-[14px] font-medium transition-colors ${
                tab === t.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-body hover:text-ink'
              }`}
            >
              {t.label}
              <span
                className={`tnum rounded-full px-2 py-0.5 text-[12px] ${
                  tab === t.key ? 'bg-primary-tint text-primary' : 'bg-app text-muted'
                }`}
              >
                {counts[t.key]}
              </span>
            </button>
          ))}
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
              <th className="px-6 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          {rentals === null ? (
            <SkeletonRows rows={5} cols={7} />
          ) : filtered && filtered.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={7}>
                  <EmptyState title="No rentals yet" subtitle="Rentals you create will appear here." />
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {filtered?.map((r) => (
                <tr key={r.id} className="h-[56px] border-t border-line hover:bg-app">
                  <td className="tnum px-6 font-medium text-ink">{formatRentalNo(r.rental_no)}</td>
                  <td className="px-6 font-medium text-ink">
                    {r.vehicle ? vehicleTitle(r.vehicle) : '—'}
                  </td>
                  <td className="px-6">
                    <p className="text-ink">{r.customer_name}</p>
                    <p className="tnum text-[12px] text-muted">{r.customer_phone}</p>
                  </td>
                  <td className="tnum px-6 text-right text-body">{r.days}</td>
                  <td className="tnum px-6 text-right font-medium text-ink">{formatRs(r.total)}</td>
                  <td className="px-6">
                    <StatusBadge
                      tone={r.status === 'active' ? 'info' : 'success'}
                      label={r.status === 'active' ? 'Active' : 'Returned'}
                    />
                  </td>
                  <td className="px-6 text-right">
                    <Button
                      variant="secondary"
                      disabled={r.status === 'returned'}
                      onClick={() => setTarget(r)}
                    >
                      Return Vehicle
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </Card>

      {target && (
        <ReturnModal rental={target} busy={busy} onConfirm={confirmReturn} onCancel={() => setTarget(null)} />
      )}
    </div>
  );
}
