import type { Vehicle, VehicleType } from './types';

export function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

export function formatRentalNo(no: number): string {
  return `#${String(no).padStart(4, '0')}`;
}

export function vehicleTitle(v: Pick<Vehicle, 'brand' | 'model'>): string {
  return `${v.brand} ${v.model}`;
}

export const TYPE_LABELS: Record<VehicleType, string> = {
  car: 'Car',
  bike: 'Bike',
  truck: 'Truck',
};

export const SPEC_SUFFIX: Record<VehicleType, string> = {
  car: ' seats',
  bike: ' cc',
  truck: ' tons',
};
