import { createInvestmentByIdRoutes } from '@/frameworks/web/utils/ApiRouteFactory'

const routes = createInvestmentByIdRoutes()

export const GET = routes.GET
export const PATCH = routes.PATCH