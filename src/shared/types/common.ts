/**
 * Common types used across the Clean Architecture layers
 */

// Base Entity interface
export interface Entity<T> {
  getId(): T;
  equals(other: Entity<T>): boolean;
}

// Base Value Object interface
export interface ValueObject<T> {
  getValue(): T;
  equals(other: ValueObject<T>): boolean;
}

// Generic Result type for error handling
export type Result<T, E = Error> = Success<T> | Failure<E>;

export class Success<T> {
  constructor(public readonly value: T) {}
  
  isSuccess(): this is Success<T> {
    return true;
  }
  
  isFailure(): this is Failure<never> {
    return false;
  }
}

export class Failure<E> {
  constructor(public readonly error: E) {}
  
  isSuccess(): this is Success<never> {
    return false;
  }
  
  isFailure(): this is Failure<E> {
    return true;
  }
}

// Use Case interface
export interface UseCase<TRequest, TResponse> {
  execute(request: TRequest): Promise<Result<TResponse>>;
}

// Repository base interface
export interface Repository<T, ID> {
  findById(id: ID): Promise<T | null>;
  save(entity: T): Promise<void>;
  delete(id: ID): Promise<void>;
}

// Domain Event interface
export interface DomainEvent {
  readonly occurredOn: Date;
  readonly eventType: string;
}

// Aggregate Root interface
export interface AggregateRoot<T> extends Entity<T> {
  getUncommittedEvents(): DomainEvent[];
  markEventsAsCommitted(): void;
}