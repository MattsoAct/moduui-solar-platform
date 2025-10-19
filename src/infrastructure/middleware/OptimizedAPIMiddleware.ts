/**
 * Optimized API Middleware
 * 
 * Provides performance optimizations for API routes including caching,
 * compression, monitoring, and response optimization.
 */

import { NextRequest, NextResponse } from 'next/server';
import { apiMonitor, apiCache, responseCompression } from '../../lib/apiOptimization';

export interface APIOptimizationConfig {
  enableCaching?: boolean;
  enableCompression?: boolean;
  enableMonitoring?: boolean;
  cacheConfig?: {
    defaultTTL?: number;
    maxSize?: number;
    keyGenerator?: (req: NextRequest) => string;
  };
  compressionConfig?: {
    threshold?: number;
    level?: number;
  };
}

/**
 * Create optimized API handler wrapper
 */
export function withAPIOptimization(
  handler: (req: NextRequest) => Promise<NextResponse>,
  config: APIOptimizationConfig = {}
) {
  const {
    enableCaching = true,
    enableCompression = true,
    enableMonitoring = true,
    cacheConfig = {},
    compressionConfig = {}
  } = config;

  return async (req: NextRequest): Promise<NextResponse> => {
    const startTime = Date.now();
    const endpoint = req.nextUrl.pathname;
    const method = req.method;

    try {
      let response: NextResponse;

      // Check cache for GET requests
      if (enableCaching && method === 'GET') {
        const cacheKey = cacheConfig.keyGenerator 
          ? cacheConfig.keyGenerator(req)
          : `${method}:${endpoint}:${req.nextUrl.search}`;

        const cachedResponse = await getCachedResponse(cacheKey);
        if (cachedResponse) {
          // Add cache hit header
          cachedResponse.headers.set('X-Cache', 'HIT');
          
          if (enableMonitoring) {
            const responseTime = Date.now() - startTime;
            apiMonitor.recordRequest(endpoint, method, responseTime, cachedResponse.status);
          }
          
          return cachedResponse;
        }

        // Execute handler and cache response
        response = await handler(req);
        
        if (response.status === 200) {
          await setCachedResponse(
            cacheKey, 
            response.clone(), 
            cacheConfig.defaultTTL || 5 * 60 * 1000
          );
        }
        
        response.headers.set('X-Cache', 'MISS');
      } else {
        // Direct execution for non-GET requests
        response = await handler(req);
      }

      // Apply compression if enabled
      if (enableCompression) {
        response = await applyCompression(req, response, compressionConfig);
      }

      // Add performance headers
      const responseTime = Date.now() - startTime;
      response.headers.set('X-Response-Time', `${responseTime}ms`);
      response.headers.set('X-Powered-By', 'Clean Architecture API');

      // Add security headers
      response.headers.set('X-Content-Type-Options', 'nosniff');
      response.headers.set('X-Frame-Options', 'DENY');
      response.headers.set('X-XSS-Protection', '1; mode=block');

      // Record metrics
      if (enableMonitoring) {
        apiMonitor.recordRequest(endpoint, method, responseTime, response.status);
        
        // Log slow requests
        if (responseTime > 1000) {
          console.warn(`Slow API request: ${method} ${endpoint} took ${responseTime}ms`);
        }
      }

      return response;

    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      if (enableMonitoring) {
        apiMonitor.recordRequest(endpoint, method, responseTime, 500);
      }

      console.error(`API Error in ${method} ${endpoint}:`, error);
      
      return NextResponse.json(
        { 
          error: 'Internal Server Error',
          message: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
        },
        { 
          status: 500,
          headers: {
            'X-Response-Time': `${responseTime}ms`,
            'X-Error': 'true'
          }
        }
      );
    }
  };
}

/**
 * Get cached response
 */
async function getCachedResponse(cacheKey: string): Promise<NextResponse | null> {
  try {
    // In a real implementation, this would use Redis or another cache store
    // For now, we'll use the in-memory cache
    const cached = (apiCache as any).cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      // Reconstruct NextResponse from cached data
      return new NextResponse(cached.data.body, {
        status: cached.data.status,
        headers: cached.data.headers
      });
    }
    
    return null;
  } catch (error) {
    console.warn('Cache retrieval failed:', error);
    return null;
  }
}

/**
 * Set cached response
 */
async function setCachedResponse(
  cacheKey: string, 
  response: NextResponse, 
  ttl: number
): Promise<void> {
  try {
    // Extract response data for caching
    const body = await response.text();
    const headers: Record<string, string> = {};
    
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const cacheData = {
      body,
      status: response.status,
      headers
    };

    // Store in cache
    (apiCache as any).cache.set(cacheKey, {
      data: cacheData,
      timestamp: Date.now(),
      ttl,
      hits: 0
    });
  } catch (error) {
    console.warn('Cache storage failed:', error);
  }
}

/**
 * Apply response compression
 */
async function applyCompression(
  req: NextRequest,
  response: NextResponse,
  config: { threshold?: number; level?: number }
): Promise<NextResponse> {
  const contentType = response.headers.get('content-type') || '';
  const acceptEncoding = req.headers.get('accept-encoding') || '';
  
  // Get content length
  const body = await response.text();
  const contentLength = Buffer.byteLength(body, 'utf8');

  // Check if compression should be applied
  if (responseCompression.shouldCompress(contentType, contentLength, acceptEncoding)) {
    // In a real implementation, you would use zlib to compress the response
    // For now, we'll just add the appropriate headers
    const compressedResponse = new NextResponse(body, {
      status: response.status,
      headers: response.headers
    });
    
    compressedResponse.headers.set('Content-Encoding', 'gzip');
    compressedResponse.headers.set('Vary', 'Accept-Encoding');
    
    return compressedResponse;
  }

  // Return original response with body restored
  return new NextResponse(body, {
    status: response.status,
    headers: response.headers
  });
}

/**
 * Rate limiting middleware
 */
export function withRateLimit(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options: {
    windowMs?: number;
    maxRequests?: number;
    keyGenerator?: (req: NextRequest) => string;
  } = {}
) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    maxRequests = 100,
    keyGenerator = (req) => req.ip || 'anonymous'
  } = options;

  const requests = new Map<string, { count: number; resetTime: number }>();

  return async (req: NextRequest): Promise<NextResponse> => {
    const key = keyGenerator(req);
    const now = Date.now();
    
    let requestData = requests.get(key);
    
    if (!requestData || now > requestData.resetTime) {
      requestData = { count: 0, resetTime: now + windowMs };
      requests.set(key, requestData);
    }

    requestData.count++;

    if (requestData.count > maxRequests) {
      return NextResponse.json(
        { error: 'Too Many Requests', retryAfter: Math.ceil((requestData.resetTime - now) / 1000) },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((requestData.resetTime - now) / 1000).toString(),
            'X-RateLimit-Limit': maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': requestData.resetTime.toString()
          }
        }
      );
    }

    const response = await handler(req);
    
    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', maxRequests.toString());
    response.headers.set('X-RateLimit-Remaining', (maxRequests - requestData.count).toString());
    response.headers.set('X-RateLimit-Reset', requestData.resetTime.toString());

    return response;
  };
}

/**
 * Request validation middleware
 */
export function withValidation<T>(
  handler: (req: NextRequest, validatedData: T) => Promise<NextResponse>,
  validator: (data: any) => { isValid: boolean; data?: T; errors?: string[] }
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      let requestData: any;

      if (req.method === 'GET') {
        // Parse query parameters
        requestData = Object.fromEntries(req.nextUrl.searchParams.entries());
      } else {
        // Parse JSON body
        requestData = await req.json();
      }

      const validation = validator(requestData);
      
      if (!validation.isValid) {
        return NextResponse.json(
          { 
            error: 'Validation Error',
            details: validation.errors || ['Invalid request data']
          },
          { status: 400 }
        );
      }

      return handler(req, validation.data!);
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid request format' },
        { status: 400 }
      );
    }
  };
}

/**
 * CORS middleware
 */
export function withCORS(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options: {
    origin?: string | string[];
    methods?: string[];
    allowedHeaders?: string[];
    credentials?: boolean;
  } = {}
) {
  const {
    origin = '*',
    methods = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders = ['Content-Type', 'Authorization'],
    credentials = false
  } = options;

  return async (req: NextRequest): Promise<NextResponse> => {
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': Array.isArray(origin) ? origin.join(', ') : origin,
          'Access-Control-Allow-Methods': methods.join(', '),
          'Access-Control-Allow-Headers': allowedHeaders.join(', '),
          'Access-Control-Allow-Credentials': credentials.toString(),
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    const response = await handler(req);

    // Add CORS headers to response
    response.headers.set('Access-Control-Allow-Origin', Array.isArray(origin) ? origin.join(', ') : origin);
    response.headers.set('Access-Control-Allow-Credentials', credentials.toString());

    return response;
  };
}