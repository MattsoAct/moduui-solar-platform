/**
 * Service Registry
 * Advanced dependency injection with lifecycle management and service registration
 */

export type ServiceLifecycle = 'singleton' | 'transient' | 'scoped';

export interface ServiceDefinition<T = any> {
  factory: () => T;
  lifecycle: ServiceLifecycle;
  dependencies?: string[];
}

export interface ServiceMetadata {
  name: string;
  lifecycle: ServiceLifecycle;
  dependencies: string[];
  createdAt?: Date;
  lastAccessed?: Date;
  accessCount: number;
}

/**
 * Service Registry for advanced dependency injection
 */
export class ServiceRegistry {
  private services = new Map<string, ServiceDefinition>();
  private instances = new Map<string, any>();
  private metadata = new Map<string, ServiceMetadata>();
  private scopedInstances = new Map<string, Map<string, any>>();
  private currentScope?: string;

  /**
   * Register a service with the registry
   */
  public register<T>(
    name: string,
    factory: () => T,
    lifecycle: ServiceLifecycle = 'singleton',
    dependencies: string[] = []
  ): void {
    this.services.set(name, {
      factory,
      lifecycle,
      dependencies,
    });

    this.metadata.set(name, {
      name,
      lifecycle,
      dependencies,
      accessCount: 0,
    });
  }

  /**
   * Resolve a service by name
   */
  public resolve<T>(name: string): T {
    const definition = this.services.get(name);
    if (!definition) {
      throw new Error(`Service '${name}' is not registered`);
    }

    // Update metadata
    const metadata = this.metadata.get(name)!;
    metadata.accessCount++;
    metadata.lastAccessed = new Date();

    switch (definition.lifecycle) {
      case 'singleton':
        return this.resolveSingleton<T>(name, definition);
      
      case 'transient':
        return this.resolveTransient<T>(name, definition);
      
      case 'scoped':
        return this.resolveScoped<T>(name, definition);
      
      default:
        throw new Error(`Unknown lifecycle: ${definition.lifecycle}`);
    }
  }

  /**
   * Resolve singleton instance
   */
  private resolveSingleton<T>(name: string, definition: ServiceDefinition<T>): T {
    if (!this.instances.has(name)) {
      const instance = this.createInstance(definition);
      this.instances.set(name, instance);
      
      const metadata = this.metadata.get(name)!;
      metadata.createdAt = new Date();
    }
    
    return this.instances.get(name);
  }

  /**
   * Resolve transient instance (always creates new)
   */
  private resolveTransient<T>(name: string, definition: ServiceDefinition<T>): T {
    return this.createInstance(definition);
  }

  /**
   * Resolve scoped instance
   */
  private resolveScoped<T>(name: string, definition: ServiceDefinition<T>): T {
    if (!this.currentScope) {
      throw new Error('No active scope for scoped service resolution');
    }

    if (!this.scopedInstances.has(this.currentScope)) {
      this.scopedInstances.set(this.currentScope, new Map());
    }

    const scopeInstances = this.scopedInstances.get(this.currentScope)!;
    
    if (!scopeInstances.has(name)) {
      const instance = this.createInstance(definition);
      scopeInstances.set(name, instance);
    }

    return scopeInstances.get(name);
  }

  /**
   * Create instance with dependency injection
   */
  private createInstance<T>(definition: ServiceDefinition<T>): T {
    // Resolve dependencies first
    const dependencies = definition.dependencies?.map(dep => this.resolve(dep)) || [];
    
    // Create instance
    const instance = definition.factory();
    
    // If instance has an init method, call it with dependencies
    if (instance && typeof (instance as any).init === 'function') {
      (instance as any).init(...dependencies);
    }

    return instance;
  }

  /**
   * Start a new scope
   */
  public startScope(scopeId: string): void {
    this.currentScope = scopeId;
    if (!this.scopedInstances.has(scopeId)) {
      this.scopedInstances.set(scopeId, new Map());
    }
  }

  /**
   * End current scope and cleanup scoped instances
   */
  public endScope(scopeId?: string): void {
    const targetScope = scopeId || this.currentScope;
    
    if (targetScope && this.scopedInstances.has(targetScope)) {
      const scopeInstances = this.scopedInstances.get(targetScope)!;
      
      // Cleanup instances that have dispose method
      for (const [name, instance] of scopeInstances) {
        if (instance && typeof instance.dispose === 'function') {
          instance.dispose();
        }
      }
      
      this.scopedInstances.delete(targetScope);
    }

    if (this.currentScope === targetScope) {
      this.currentScope = undefined;
    }
  }

  /**
   * Check if service is registered
   */
  public isRegistered(name: string): boolean {
    return this.services.has(name);
  }

  /**
   * Get service metadata
   */
  public getMetadata(name: string): ServiceMetadata | undefined {
    return this.metadata.get(name);
  }

  /**
   * Get all registered service names
   */
  public getRegisteredServices(): string[] {
    return Array.from(this.services.keys());
  }

  /**
   * Get service statistics
   */
  public getStatistics(): {
    totalServices: number;
    singletonInstances: number;
    activeScopes: number;
    totalAccesses: number;
  } {
    const totalAccesses = Array.from(this.metadata.values())
      .reduce((sum, meta) => sum + meta.accessCount, 0);

    return {
      totalServices: this.services.size,
      singletonInstances: this.instances.size,
      activeScopes: this.scopedInstances.size,
      totalAccesses,
    };
  }

  /**
   * Clear all instances (useful for testing)
   */
  public clear(): void {
    // Dispose singleton instances
    for (const [name, instance] of this.instances) {
      if (instance && typeof instance.dispose === 'function') {
        instance.dispose();
      }
    }

    // Dispose scoped instances
    for (const [scopeId, scopeInstances] of this.scopedInstances) {
      for (const [name, instance] of scopeInstances) {
        if (instance && typeof instance.dispose === 'function') {
          instance.dispose();
        }
      }
    }

    this.instances.clear();
    this.scopedInstances.clear();
    this.currentScope = undefined;

    // Reset metadata access counts
    for (const metadata of this.metadata.values()) {
      metadata.accessCount = 0;
      metadata.createdAt = undefined;
      metadata.lastAccessed = undefined;
    }
  }

  /**
   * Dispose all resources
   */
  public async dispose(): Promise<void> {
    // Dispose all instances
    const disposePromises: Promise<void>[] = [];

    // Dispose singletons
    for (const [name, instance] of this.instances) {
      if (instance && typeof instance.dispose === 'function') {
        const result = instance.dispose();
        if (result instanceof Promise) {
          disposePromises.push(result);
        }
      }
    }

    // Dispose scoped instances
    for (const [scopeId, scopeInstances] of this.scopedInstances) {
      for (const [name, instance] of scopeInstances) {
        if (instance && typeof instance.dispose === 'function') {
          const result = instance.dispose();
          if (result instanceof Promise) {
            disposePromises.push(result);
          }
        }
      }
    }

    await Promise.all(disposePromises);

    // Clear all data
    this.services.clear();
    this.instances.clear();
    this.metadata.clear();
    this.scopedInstances.clear();
    this.currentScope = undefined;
  }
}