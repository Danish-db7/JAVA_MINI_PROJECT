import { BaseRepository } from './core';
import { RentalError as RentalErrorType } from './core';
import type { Entity, IRepository } from './core';
import type { Rental, RentalWithVehicle, Vehicle } from './types';

function mapVehicle(row: Record<string, unknown>): Vehicle {
  return row as unknown as Vehicle;
}

function mapRental(row: Record<string, unknown>): Rental {
  return row as unknown as Rental;
}

/**
 * Java equivalent: `public class VehicleRepository extends BaseRepository<Vehicle>`
 * Inherits findAll/update; adds its own create.
 */
export class VehicleRepository extends BaseRepository<Vehicle> {
  protected get tableName(): string {
    return 'vehicles';
  }

  protected toDomain(row: Record<string, unknown>): Vehicle {
    return mapVehicle(row);
  }

  async create(vehicle: Omit<Vehicle, 'id' | 'created_at'>): Promise<Vehicle> {
    const { data, error } = await this.client()
      .from('vehicles')
      .insert(vehicle)
      .select()
      .maybeSingle();
    if (error) throw new RentalErrorType(error.message);
    if (!data) throw new RentalErrorType('Vehicle could not be created');
    return mapVehicle(data as Record<string, unknown>);
  }
}

/**
 * Java equivalent: `public class RentalRepository extends BaseRepository<Rental>`
 * Demonstrates METHOD OVERRIDING: `findAll` is overridden to join vehicle data,
 * while still reusing the base class's error handling pattern.
 */
export class RentalRepository extends BaseRepository<Rental> implements IRepository<Rental> {
  protected get tableName(): string {
    return 'rentals';
  }

  protected toDomain(row: Record<string, unknown>): Rental {
    return mapRental(row);
  }

  override async findAll(): Promise<RentalWithVehicle[]> {
    const { data, error } = await this.client()
      .from('rentals')
      .select('*, vehicle:vehicles(id, vehicle_id, brand, model, type)')
      .order('rental_no', { ascending: false });
    if (error) throw new RentalErrorType(error.message);
    return (data ?? []) as unknown as RentalWithVehicle[];
  }

  async create(rental: Omit<Rental, 'id' | 'created_at' | 'rental_no'>): Promise<Rental> {
    const rentalNo = await this.nextRentalNo();
    const { data, error } = await this.client()
      .from('rentals')
      .insert({ ...rental, rental_no: rentalNo })
      .select()
      .maybeSingle();
    if (error) throw new RentalErrorType(error.message);
    if (!data) throw new RentalErrorType('Rental could not be created');
    return mapRental(data as Record<string, unknown>);
  }

  private async nextRentalNo(): Promise<number> {
    const { data, error } = await this.client()
      .from('rentals')
      .select('rental_no')
      .order('rental_no', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new RentalErrorType(error.message);
    return ((data?.rental_no as number | undefined) ?? 0) + 1;
  }
}

