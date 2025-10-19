import { NextRequest, NextResponse } from 'next/server';
import { withRequestScope } from '../middleware/RequestScopeMiddleware';
import { 
  createInvestmentController, 
  createUserController, 
  createProjectController,
  createDashboardController
} from '../di/EnhancedContainer';
import { randomUUID } from 'crypto';

/**
 * API Route Factory
 * Simplifies creation of API routes with automatic DI and error handling
 */
export class ApiRouteFactory {
  /**
   * Create investment API routes
   */
  public static createInvestmentRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.getUserInvestments(request);
      }),

      POST: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.createInvestment(request);
      })
    };
  }

  /**
   * Create investment by ID API routes
   */
  public static createInvestmentByIdRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.getInvestmentById(request, params);
      }),

      PATCH: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.updateInvestmentStatus(request, params);
      })
    };
  }

  /**
   * Create project API routes
   */
  public static createProjectRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createProjectController(requestId);
        return controller.getProjects(request);
      }),

      POST: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createProjectController(requestId);
        return controller.createProject(request);
      })
    };
  }

  /**
   * Create project by ID API routes
   */
  public static createProjectByIdRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createProjectController(requestId);
        return controller.getProjectById(request, params);
      }),

      PUT: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createProjectController(requestId);
        return controller.updateProject(request, params);
      }),

      DELETE: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createProjectController(requestId);
        return controller.deleteProject(request, params);
      })
    };
  }

  /**
   * Create user API routes
   */
  public static createUserRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createUserController(requestId);
        return controller.getUserProfile(request, params);
      }),

      PUT: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createUserController(requestId);
        return controller.updateUserProfile(request, params);
      })
    };
  }

  /**
   * Create user verification API routes
   */
  public static createUserVerificationRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createUserController(requestId);
        return controller.getUserVerificationStatus(request, params);
      }),

      PATCH: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createUserController(requestId);
        return controller.updateUserVerificationStatus(request, params);
      })
    };
  }

  /**
   * Create user investment summary API routes
   */
  public static createUserInvestmentSummaryRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createUserController(requestId);
        return controller.getUserInvestmentSummary(request, params);
      })
    };
  }

  /**
   * Create admin investment API routes
   */
  public static createAdminInvestmentRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.getAdminInvestments(request);
      })
    };
  }

  /**
   * Create admin investment by ID API routes
   */
  public static createAdminInvestmentByIdRoutes() {
    return {
      PUT: withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.updateInvestmentStatus(request, params);
      })
    };
  }

  /**
   * Create dashboard investment API routes
   */
  public static createDashboardInvestmentRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.getDashboardInvestments(request);
      })
    };
  }

  /**
   * Create dashboard summary API routes
   */
  public static createDashboardSummaryRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createDashboardController(requestId);
        return controller.getDashboardSummary(request);
      })
    };
  }

  /**
   * Create dashboard profile API routes
   */
  public static createDashboardProfileRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createDashboardController(requestId);
        return controller.getUserProfile(request);
      }),

      PUT: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createDashboardController(requestId);
        return controller.updateUserProfile(request);
      })
    };
  }

  /**
   * Create dashboard dividends API routes
   */
  public static createDashboardDividendsRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createDashboardController(requestId);
        return controller.getDividendHistory(request);
      })
    };
  }

  /**
   * Generic route creator with custom handler
   */
  public static createRoute<T extends any[]>(
    handler: (request: NextRequest, ...args: T) => Promise<NextResponse>
  ) {
    return withRequestScope(handler);
  }

  /**
   * Create CRUD routes for a resource
   */
  public static createCrudRoutes<T>(config: {
    controllerFactory: (requestId: string) => T;
    methods: {
      list?: keyof T;
      create?: keyof T;
      get?: keyof T;
      update?: keyof T;
      delete?: keyof T;
    };
  }) {
    const routes: Record<string, any> = {};

    if (config.methods.list) {
      routes.GET = withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = config.controllerFactory(requestId);
        const method = controller[config.methods.list!] as Function;
        return method.call(controller, request);
      });
    }

    if (config.methods.create) {
      routes.POST = withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = config.controllerFactory(requestId);
        const method = controller[config.methods.create!] as Function;
        return method.call(controller, request);
      });
    }

    return routes;
  }

  /**
   * Create resource by ID routes
   */
  public static createResourceByIdRoutes<T>(config: {
    controllerFactory: (requestId: string) => T;
    methods: {
      get?: keyof T;
      update?: keyof T;
      delete?: keyof T;
    };
  }) {
    const routes: Record<string, any> = {};

    if (config.methods.get) {
      routes.GET = withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = config.controllerFactory(requestId);
        const method = controller[config.methods.get!] as Function;
        return method.call(controller, request, params);
      });
    }

    if (config.methods.update) {
      routes.PUT = withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = config.controllerFactory(requestId);
        const method = controller[config.methods.update!] as Function;
        return method.call(controller, request, params);
      });
    }

    if (config.methods.delete) {
      routes.DELETE = withRequestScope(async (request: NextRequest, { params }: { params: { id: string } }) => {
        const requestId = randomUUID();
        const controller = config.controllerFactory(requestId);
        const method = controller[config.methods.delete!] as Function;
        return method.call(controller, request, params);
      });
    }

    return routes;
  }
}

// Export convenience functions
export const { 
  createInvestmentRoutes,
  createInvestmentByIdRoutes,
  createProjectRoutes,
  createProjectByIdRoutes,
  createUserRoutes,
  createUserVerificationRoutes,
  createUserInvestmentSummaryRoutes,
  createAdminInvestmentRoutes,
  createAdminInvestmentByIdRoutes,
  createDashboardInvestmentRoutes,
  createDashboardSummaryRoutes,
  createDashboardProfileRoutes,
  createDashboardDividendsRoutes,
  createRoute,
  createCrudRoutes,
  createResourceByIdRoutes
} = ApiRouteFactory;