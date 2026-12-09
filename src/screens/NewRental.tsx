import { useEffect, useMemo, useState } from 'react';
import { Bike, Car, Check, Truck } from 'lucide-react';
import { PricingPolicyFactory } from '@/lib/pricing';
import { GoWheelsService } from '@/lib/gowheels';
import { RentalError } from '@/lib/core';
import type { Vehicle } from '@/lib/types';
import { Button, Card, Field, Stepper } from '@/components/ui';
import { ErrorBanner, useToast } from '@/components/Toast';
import { formatRs, vehicleTitle } from '@/lib/format';
import { useRouter } from '@/components/AppShell';

const TYPE_ICONS = { car: Car, bike: Bike, truck: Truck } as const;

interface Errors {
  name?: string;
  phone?: string;
}

export function NewRental() {
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [days, setDays] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const service = GoWheelsService.getInstance();
  const toast = useToast();
  const { navigate, route } = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const v = await service.getVehicles();
      if (!mounted) return;
      setVehicles(v);
      const preselect = route.name === 'new-rental' ? route.vehicleId : undefined;
      const target = preselect ? v.find((x) => x.vehicle_id === preselect) : undefined;
      if (target) setSelectedId(target.id);
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = useMemo(
    () => vehicles?.find((v) => v.id === selectedId) ?? null,
    [vehicles, selectedId]
  );
  const available = useMemo(
    () => vehicles?.filter((v) => v.status === 'available') ?? [],
    [vehicles]
  );

  const price = useMemo(() => {
    if (!selected) return null;
    return PricingPolicyFactory.forType(selected.type).calculate(selected.rate_per_day, days);
  }, [selected, days]);

  function validate(): boolean {
    const next: Errors = {};
    if (!name.trim()) next.name = 'Customer name is required';
    if (!/^\d{10}$/.test(phone.trim())) next.phone = 'Enter a valid 10-digit number';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function confirm() {
    if (!selected || !validate()) return;
    setSubmitting(true);
    setBanner(null);
    try {
      const rental = await service.createRental({
        vehicle: selected,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        days,
      });
      toast.success(`Rental #${String(rental.rental_no).padStart(4, '0')} confirmed`);
      navigate({ name: 'rentals' });
    } catch (err) {
      setBanner(
        err instanceof RentalError
          ? err.message
          : 'Something went wrong while creating the rental. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const steps = ['Vehicle', 'Customer', 'Confirm'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px]">New Rental</h1>
        <p className="mt-1 text-[14px] text-body">Rent a vehicle to a walk-in or returning customer.</p>
      </div>

      {banner && <ErrorBanner message={banner} onDismiss={() => setBanner(null)} />}

      <div className="grid grid-cols-[1fr_360px] items-start gap-6">
        <div className="space-y-6">
          <Card className="p-6">
            <ol className="flex items-center gap-3">
              {steps.map((label, i) => {
                const n = i + 1;
                const done = step > n;
                const active = step === n;
                return (
                  <li key={label} className="flex items-center gap-3">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-medium ${
                        done
                          ? 'bg-success text-white'
                          : active
                            ? 'bg-primary text-white'
                            : 'bg-app text-muted border border-line'
                      }`}
                    >
                      {done ? <Check size={14} strokeWidth={2} /> : n}
                    </div>
                    <span
                      className={`text-[14px] ${active ? 'font-medium text-ink' : 'text-muted'}`}
                    >
                      {label}
                    </span>
                    {n < steps.length && <div className="h-px w-10 bg-line" />}
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card className="p-6">
            <h2 className="text-[16px]">1. Select vehicle</h2>
            {vehicles === null ? (
              <div className="mt-4 h-20 animate-pulse rounded-lg bg-app" />
            ) : selected ? (
              <div className="mt-4 flex items-center gap-4 rounded-lg border border-line bg-app p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-tint">
                  {(() => {
                    const Icon = TYPE_ICONS[selected.type];
                    return <Icon size={20} strokeWidth={1.5} className="text-primary" />;
                  })()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-ink">{vehicleTitle(selected)}</p>
                  <p className="text-[12px] text-muted">
                    {selected.vehicle_id} · {formatRs(selected.rate_per_day)}/day
                  </p>
                </div>
                <Button variant="secondary" onClick={() => setStep(1)}>
                  Change
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {available.length === 0 && (
                  <p className="text-[14px] text-muted">No vehicles are currently available.</p>
                )}
                {available.map((v) => {
                  const Icon = TYPE_ICONS[v.type];
                  return (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedId(v.id);
                        setStep(2);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg border border-line p-3 text-left transition-colors hover:border-primary hover:bg-primary-tint/40"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-tint">
                        <Icon size={18} strokeWidth={1.5} className="text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-ink">{vehicleTitle(v)}</p>
                        <p className="text-[12px] text-muted">{v.vehicle_id}</p>
                      </div>
                      <span className="tnum text-[14px] font-medium text-ink">
                        {formatRs(v.rate_per_day)}/day
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-[16px]">2. Customer details</h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Field
                label="Customer Name"
                placeholder="e.g. Priya Sharma"
                value={name}
                error={errors.name}
                onChange={(e) => setName(e.target.value)}
              />
              <Field
                label="Phone Number"
                placeholder="10-digit mobile number"
                value={phone}
                error={errors.phone}
                maxLength={10}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              />
              <Field
                label="Number of Days"
                helper="Rentals of 7+ days get a 10% discount"
                value={String(days)}
                readOnly
              />
            </div>
            <div className="mt-2">
              <Stepper value={days} onChange={setDays} />
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                disabled={!selected}
                onClick={() => {
                  if (validate()) setStep(3);
                }}
              >
                Review rental
              </Button>
            </div>
          </Card>
        </div>

        <div className="sticky top-24 space-y-4">
          <Card className="p-6">
            <h2 className="text-[16px]">Price Summary</h2>
            {price && selected ? (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-[14px]">
                  <span className="text-body">Rate per day</span>
                  <span className="tnum font-medium text-ink">{formatRs(price.ratePerDay)}</span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-body">Days</span>
                  <span className="tnum font-medium text-ink">{price.days}</span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-body">Subtotal</span>
                  <span className="tnum font-medium text-ink">{formatRs(price.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-body">{price.discountLabel}</span>
                  <span className="tnum font-medium text-success">
                    {price.discount > 0 ? `-${formatRs(price.discount)}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-body">Insurance fee</span>
                  <span className="tnum font-medium text-ink">{formatRs(price.insurance)}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-[16px]">
                  <span className="font-semibold text-ink">Total</span>
                  <span className="tnum font-semibold text-ink">{formatRs(price.total)}</span>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-[14px] text-muted">Select a vehicle to see the price summary.</p>
            )}
          </Card>
          <Button className="w-full" disabled={!selected || submitting} onClick={confirm}>
            {submitting ? 'Confirming…' : 'Confirm Rental'}
          </Button>
          <p className="text-center text-[12px] text-muted">
            The customer pays the total at pickup. Rates include taxes.
          </p>
        </div>
      </div>
    </div>
  );
}
