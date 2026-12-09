import { RentalError } from './core';
import { RentalRepository, VehicleRepository } from './repositories';
import { PricingPolicyFactory } from './pricing';
import type { PricingPolicy } from './pricing';
import type { Entity } from './core';
import type { Rental, RentalWithVehicle, Vehicle, VehicleType } from './types';

/**
 * Java equivalent:
 *
 *   public final class GoWheelsService {
 *     private static final GoWheelsService INSTANCE = new GoWheelsService();
 *     private GoWheelsService() { }                 // private constructor
 *     public static GoWheelsService getInstance() { return INSTANCE; }
 *   }
 *
 * SINGLETON pattern: the ONLY entry point the UI is allowed to use.
 * Encapsulation: screens never touch repositories or the database directly.
 */
export class GoWheelsService {
  private static instance: GoWheelsService | null = null;

  private readonly vehicles = new VehicleRepository();
  private readonly rentals = new RentalRepository();

  /** Java equivalent: `private GoWheelsService() { }` */
  private constructor() {}

  static getInstance(): GoWheelsService {
    if (!GoWheelsService.instance) {
      GoWheelsService.instance = new GoWheelsService();
    }
    return GoWheelsService.instance;
  }

  /** Polymorphism: the policy chosen at runtime depends on the vehicle's type. */
  private policyFor(type: VehicleType): PricingPolicy {
    return PricingPolicyFactory.forType(type);
  }

  async getVehicles(): Promise<Vehicle[]> {
    return this.vehicles.findAll();
  }

  async addVehicle(input: {
    vehicleId: string;
    brand: string;
    model: string;
    type: VehicleType;
    specLabel: string;
    specValue: string;
    ratePerDay: number;
  }): Promise<Vehicle> {
    try {
      return await this.vehicles.create({
        vehicle_id: input.vehicleId,
        brand: input.brand,
        model: input.model,
        type: input.type,
        spec_label: input.specLabel,
        spec_value: input.specValue,
        rate_per_day: input.ratePerDay,
        status: 'available',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('duplicate key')) {
        throw new RentalError(`Vehicle ID "${input.vehicleId}" already exists`);
      }
      throw new RentalError(message);
    }
  }

  async getRentals(): Promise<RentalWithVehicle[]> {
    return this.rentals.findAll();
  }

  async createRental(input: {
    vehicle: Vehicle;
    customerName: string;
    customerPhone: string;
    days: number;
  }): Promise<Rental> {
    const { vehicle } = input;
    // Re-check availability at the moment of booking (prevents double-booking).
    const fresh = (await this.vehicles.findAll()).find((v) => v.id === vehicle.id);
    if (!fresh || fresh.status === 'rented') {
      throw new RentalError(
        `${vehicle.brand} ${vehicle.model} (${vehicle.vehicle_id}) is already rented out`
      );
    }
    const price = this.policyFor(vehicle.type).calculate(vehicle.rate_per_day, input.days);
    const rental = await this.rentals.create({
      vehicle_id: vehicle.id,
      customer_name: input.customerName,
      customer_phone: input.customerPhone,
      days: input.days,
      rate_per_day: vehicle.rate_per_day,
      discount: price.discount,
      insurance: price.insurance,
      total: price.total,
      status: 'active',
    });
    await this.vehicles.update(vehicle.id, { status: 'rented' });
    return rental;
  }

  async returnVehicle(rental: RentalWithVehicle): Promise<void> {
    await this.rentals.update(rental.id, { status: 'returned' });
    if (rental.vehicle_id) {
      await this.vehicles.update(rental.vehicle_id, { status: 'available' });
    }
  }
}

/** Type re-export kept for convenience of consumers (Java-like import surface). */
export type { Entity };
