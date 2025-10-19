import { createProjectByIdRoutes } from '@/frameworks/web/utils/ApiRouteFactory'

const routes = createProjectByIdRoutes()

export const GET = routes.GET
export const PUT = routes.PUT
export const DELETE = routes.DELETE