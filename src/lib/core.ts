import { supabase } from './supabase';

/**
 * Java equivalent: a marker entity contract, like `interface Entity { Long getId(); }`.
 */
export interface Entity {
  id: string;
}

/**
 * Java equivalent: `public interface IRepository<T> { List<T> findAll(); void update(...); }`
 * A pure contract — implementing classes must fulfil every member.
 */
export interface IRepository<T extends Entity> {
  findAll(): Promise<T[]>;
  update(id: string, patch: Partial<T>): Promise<void>;
}

/**
 * Java equivalent: `public class RentalError extends Exception { ... }`
 * A custom checked-style exception carrying domain meaning.
 */
export class RentalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RentalError';
  }
}

/**
 * Java equivalent:
 * `public abstract class BaseRepository<T extends Entity> implements IRepository<T>`
 *
 * Abstraction + generics: shared persistence plumbing lives here once;
 * subclasses only supply their table mapping (see abstract members below).
 */
export abstract class BaseRepository<T extends Entity> implements IRepository<T> {
  /** Java equivalent: `protected abstract String getTableName();` */
  protected abstract get tableName(): string;

  /** Java equivalent: `protected abstract T toDomain(Map<String, Object> row);` */
  protected abstract toDomain(row: Record<string, unknown>): T;

  /** Java equivalent: `protected final SupabaseClient client()` — encapsulated, not exported. */
  protected client() {
    return supabase;
  }

  async findAll(): Promise<T[]> {
    const { data, error } = await this.client().from(this.tableName).select('*');
    if (error) throw new RentalError(error.message);
    return (data ?? []).map((row) => this.toDomain(row as Record<string, unknown>));
  }

  async update(id: string, patch: Partial<T>): Promise<void> {
    const { error } = await this.client().from(this.tableName).update(patch).eq('id', id);
    if (error) throw new RentalError(error.message);
  }
}
