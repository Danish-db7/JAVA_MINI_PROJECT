export type VehicleType = 'car' | 'bike' | 'truck';
export type VehicleStatus = 'available' | 'rented';
export type RentalStatus = 'active' | 'returned';

export interface Vehicle {
  id: string;
  vehicle_id: string;
  brand: string;
  model: string;
  type: VehicleType;
  spec_label: string;
  spec_value: string;
  rate_per_day: number;
  status: VehicleStatus;
  created_at: string;
}

export interface Rental {
  id: string;
  rental_no: number;
  vehicle_id: string;
  customer_name: string;
  customer_phone: string;
  days: number;
  rate_per_day: number;
  discount: number;
  insurance: number;
  total: number;
  status: RentalStatus;
  created_at: string;
}

export interface RentalWithVehicle extends Rental {
  vehicle: Pick<Vehicle, 'id' | 'vehicle_id' | 'brand' | 'model' | 'type'> | null;
}

export interface PriceBreakdown {
  ratePerDay: number;
  days: number;
  subtotal: number;
  discount: number;
  discountLabel: string;
  insurance: number;
  total: number;
}
