import { useState } from 'react';
import { Bike, Car, Truck } from 'lucide-react';
import { GoWheelsService } from '@/lib/gowheels';
import { RentalError } from '@/lib/core';
import type { VehicleType } from '@/lib/types';
import { Button, Card, Field } from '@/components/ui';
import { ErrorBanner, useToast } from '@/components/Toast';
import { useRouter } from '@/components/AppShell';

const TYPE_META: Record<
  VehicleType,
  { label: string; icon: typeof Car; specLabel: string; specPlaceholder: string; specHelper: string }
> = {
  car: {
    label: 'Car',
    icon: Car,
    specLabel: 'Seats',
    specPlaceholder: 'e.g. 7',
    specHelper: 'Number of passenger seats',
  },
  bike: {
    label: 'Bike',
    icon: Bike,
    specLabel: 'Engine CC',
    specPlaceholder: 'e.g. 350',
    specHelper: 'Engine displacement in CC',
  },
  truck: {
    label: 'Truck',
    icon: Truck,
    specLabel: 'Capacity in tons',
    specPlaceholder: 'e.g. 2.5',
    specHelper: 'Maximum load capacity in tons',
  },
};

interface FormErrors {
  vehicleId?: string;
  brand?: string;
  model?: string;
  rate?: string;
  spec?: string;
}

export function AddVehicle() {
  const [type, setType] = useState<VehicleType>('car');
  const [vehicleId, setVehicleId] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [rate, setRate] = useState('');
  const [spec, setSpec] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const service = GoWheelsService.getInstance();
  const toast = useToast();
  const { navigate } = useRouter();
  const meta = TYPE_META[type];

  function validate(): boolean {
    const next: FormErrors = {};
    if (!vehicleId.trim()) next.vehicleId = 'Vehicle ID is required';
    if (!brand.trim()) next.brand = 'Brand is required';
    if (!model.trim()) next.model = 'Model is required';
    if (!rate.trim() || Number(rate) <= 0) next.rate = 'Enter a rate greater than 0';
    if (!spec.trim()) next.spec = `${meta.specLabel} is required`;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function save() {
    if (!validate()) return;
    setSaving(true);
    setBanner(null);
    try {
      await service.addVehicle({
        vehicleId: vehicleId.trim(),
        brand: brand.trim(),
        model: model.trim(),
        type,
        specLabel: meta.specLabel,
        specValue: spec.trim(),
        ratePerDay: Number(rate),
      });
      toast.success(`${brand.trim()} ${model.trim()} added to your fleet`);
      navigate({ name: 'vehicles' });
    } catch (err) {
      setBanner(
        err instanceof RentalError
          ? err.message
          : 'Something went wrong while saving the vehicle. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-[640px] space-y-6">
        <div>
          <h1 className="text-[24px]">Add Vehicle</h1>
          <p className="mt-1 text-[14px] text-body">Register a new vehicle in your fleet.</p>
        </div>

        {banner && <ErrorBanner message={banner} onDismiss={() => setBanner(null)} />}

        <Card className="p-6">
          <label className="mb-2 block text-[13px] font-medium text-ink">Vehicle Type</label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(TYPE_META) as VehicleType[]).map((t) => {
              const m = TYPE_META[t];
              const Icon = m.icon;
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                    active
                      ? 'border-primary bg-primary-tint shadow-[0_0_0_1px_#4F46E5]'
                      : 'border-line bg-white hover:border-muted'
                  }`}
                >
                  <Icon size={24} strokeWidth={1.5} className={active ? 'text-primary' : 'text-muted'} />
                  <span className={`text-[14px] font-medium ${active ? 'text-primary' : 'text-body'}`}>
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <Field
              label="Vehicle ID"
              placeholder="e.g. C103"
              value={vehicleId}
              error={errors.vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
            />
            <Field
              label="Brand"
              placeholder="e.g. Hyundai"
              value={brand}
              error={errors.brand}
              onChange={(e) => setBrand(e.target.value)}
            />
            <Field
              label="Model"
              placeholder="e.g. Creta"
              value={model}
              error={errors.model}
              onChange={(e) => setModel(e.target.value)}
            />
            <Field
              label="Rate per Day"
              prefix="Rs."
              placeholder="e.g. 2000"
              inputMode="numeric"
              value={rate}
              error={errors.rate}
              onChange={(e) => setRate(e.target.value.replace(/[^\d]/g, ''))}
            />
            <Field
              label={meta.specLabel}
              placeholder={meta.specPlaceholder}
              helper={meta.specHelper}
              value={spec}
              error={errors.spec}
              onChange={(e) => setSpec(e.target.value)}
            />
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-line pt-6">
            <Button variant="secondary" onClick={() => navigate({ name: 'vehicles' })}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save Vehicle'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
