import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface DashboardStats {
  totalInvestmentAmount: number
  totalDividends: number
  activeInvestments: number
  totalDocuments: number
}

interface RecentInvestment {
  id: string
  projectName: string
  amount: number
  status: string
  investmentDate: string
  expectedMonthlyReturn: number
}

interface RecentDividend {
  id: string
  projectName: string
  amount: number
  paymentDate: string
  status: string
}

interface DashboardData {
  user: any
  stats: DashboardStats
  recentInvestments: RecentInvestment[]
  recentDividends: RecentDividend[]
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const fetchDashboardData = async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('대시보드 데이터를 불러오는데 실패했습니다')
      }

      const dashboardData = await response.json()
      setData(dashboardData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [token])

  return {
    data,
    loading,
    error,
    refetch: fetchDashboardData
  }
}

interface InvestmentHistoryParams {
  page?: number
  limit?: number
  status?: string
  projectId?: string
}

interface Investment {
  id: string
  project: {
    id: string
    name: string
    location: string
    capacityKw: number
    expectedReturnRate: number
    status: string
  }
  fixedContribution: number
  memberLoan: number
  totalAmount: number
  expectedMonthlyReturn: number
  investmentDate: string
  status: string
  totalDividends: number
  lastDividendDate: string | null
  dividendCount: number
  createdAt: string
}

interface InvestmentHistoryData {
  investments: Investment[]
  pagination: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export function useInvestmentHistory(params: InvestmentHistoryParams = {}) {
  const [data, setData] = useState<InvestmentHistoryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const fetchInvestmentHistory = async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const searchParams = new URLSearchParams()
      if (params.page) searchParams.set('page', params.page.toString())
      if (params.limit) searchParams.set('limit', params.limit.toString())
      if (params.status) searchParams.set('status', params.status)
      if (params.projectId) searchParams.set('projectId', params.projectId)

      const response = await fetch(`/api/dashboard/investments?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('투자 내역을 불러오는데 실패했습니다')
      }

      const investmentData = await response.json()
      setData(investmentData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvestmentHistory()
  }, [token, params.page, params.limit, params.status, params.projectId])

  return {
    data,
    loading,
    error,
    refetch: fetchInvestmentHistory
  }
}

interface DividendHistoryParams {
  page?: number
  limit?: number
  year?: string
  month?: string
  status?: string
}

interface Dividend {
  id: string
  amount: number
  taxAmount: number
  netAmount: number
  paymentDate: string
  status: string
  bankTransactionId: string | null
  project: {
    id: string
    name: string
    location: string
    capacityKw: number
  }
  investment: {
    id: string
    totalAmount: number
    investmentDate: string
  }
  createdAt: string
}

interface DividendHistoryData {
  dividends: Dividend[]
  yearlyTotals: Record<string, { total: number, tax: number, net: number }>
  pagination: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export function useDividendHistory(params: DividendHistoryParams = {}) {
  const [data, setData] = useState<DividendHistoryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const fetchDividendHistory = async () => {
    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const searchParams = new URLSearchParams()
      if (params.page) searchParams.set('page', params.page.toString())
      if (params.limit) searchParams.set('limit', params.limit.toString())
      if (params.year) searchParams.set('year', params.year)
      if (params.month) searchParams.set('month', params.month)
      if (params.status) searchParams.set('status', params.status)

      const response = await fetch(`/api/dashboard/dividends?${searchParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('배당금 내역을 불러오는데 실패했습니다')
      }

      const dividendData = await response.json()
      setData(dividendData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDividendHistory()
  }, [token, params.page, params.limit, params.year, params.month, params.status])

  return {
    data,
    loading,
    error,
    refetch: fetchDividendHistory
  }
}