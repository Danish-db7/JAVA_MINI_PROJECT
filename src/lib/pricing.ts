import { RentalError as RentalErrorType } from './core';
import type { PriceBreakdown, VehicleType } from './types';

/**
 * Java equivalent:
 * `public abstract class PricingPolicy` with a `final` template method.
 *
 * Template-method pattern: `calculate()` is the fixed algorithm; each vehicle
 * type supplies only its insurance rate through the abstract step below.
 */
export abstract class PricingPolicy {
  /** Java equivalent: `protected static final int LONG_RENT_THRESHOLD = 7;` */
  protected static readonly LONG_RENT_THRESHOLD = 7;
  protected static readonly LONG_RENT_RATE = 0.1;

  /** Java equivalent: `public abstract VehicleType getVehicleType();` */
  abstract get vehicleType(): VehicleType;

  /** Java equivalent: `protected abstract int insurancePerDay();` */
  protected abstract insurancePerDay(): number;

  calculate(ratePerDay: number, days: number): PriceBreakdown {
    const subtotal = ratePerDay * days;
    const qualifies = days >= PricingPolicy.LONG_RENT_THRESHOLD;
    const discount = qualifies ? Math.round(subtotal * PricingPolicy.LONG_RENT_RATE) : 0;
    const insurance = this.insurancePerDay() * days;
    return {
      ratePerDay,
      days,
      subtotal,
      discount,
      discountLabel: qualifies ? 'Long-rental discount (10%)' : 'Long-rental discount',
      insurance,
      total: subtotal - discount + insurance,
    };
  }
}

/** Java equivalent: `public class CarPricingPolicy extends PricingPolicy { ... }` */
export class CarPricingPolicy extends PricingPolicy {
  get vehicleType(): VehicleType {
    return 'car';
  }
  protected insurancePerDay(): number {
    return 150;
  }
}

export class BikePricingPolicy extends PricingPolicy {
  get vehicleType(): VehicleType {
    return 'bike';
  }
  protected insurancePerDay(): number {
    return 50;
  }
}

export class TruckPricingPolicy extends PricingPolicy {
  get vehicleType(): VehicleType {
    return 'truck';
  }
  protected insurancePerDay(): number {
    return 300;
  }
}

/**
 * Java equivalent: a static factory — `PricingPolicyFactory.forType("car")`.
 * Callers depend on the abstract `PricingPolicy`, never on concrete classes
 * (polymorphism / dependency on abstraction).
 */
export class PricingPolicyFactory {
  private static readonly policies: readonly PricingPolicy[] = [
    new CarPricingPolicy(),
    new BikePricingPolicy(),
    new TruckPricingPolicy(),
  ];

  static forType(type: VehicleType): PricingPolicy {
    const policy = PricingPolicyFactory.policies.find((p) => p.vehicleType === type);
    if (!policy) throw new RentalErrorType(`No pricing policy for vehicle type "${type}"`);
    return policy;
  }
}

