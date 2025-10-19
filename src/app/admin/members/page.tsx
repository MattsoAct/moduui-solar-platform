'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { FormStatusMessage } from '@/components/ui/AccessibleForm'
import { formatCurrency } from '@/utils/format'

interface Member {
  id: string
  memberNumber: string
  name: string
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  joinDate: string
  user: {
    email: string
    phoneNumber: string
    isVerified: boolean
  }
  investments: {
    id: string
    totalAmount: number
    status: string
  }[]
}

export default function MembersManagement() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'SUSPENDED'>('ALL')
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [processingMember, setProcessingMember] = useState<string | null>(null)

  useEffect(() => {
    loadMembers()
  }, [filter])

  const loadMembers = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/members?status=${filter}`)
      
      if (response.ok) {
        const data = await response.json()
        setMembers(data.members)
      } else {
        throw new Error('Failed to load members')
      }
    } catch (error) {
      console.error('Error loading members:', error)
      setMessage({ type: 'error', text: '조합원 목록을 불러오는데 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const updateMemberStatus = async (memberId: string, status: 'ACTIVE' | 'SUSPENDED', action: string) => {
    try {
      setProcessingMember(memberId)
      setMessage(null)

      const response = await fetch(`/api/admin/members/${memberId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: `조합원이 ${action}되었습니다.` })
        loadMembers() // Reload the list
      } else {
        throw new Error(`Failed to ${action.toLowerCase()} member`)
      }
    } catch (error) {
      console.error(`Error ${action.toLowerCase()} member:`, error)
      setMessage({ type: 'error', text: `조합원 ${action}에 실패했습니다.` })
    } finally {
      setProcessingMember(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      ACTIVE: 'bg-green-100 text-green-800 border-green-200',
      SUSPENDED: 'bg-red-100 text-red-800 border-red-200'
    }
    
    const labels = {
      PENDING: '승인 대기',
      ACTIVE: '활성',
      SUSPENDED: '정지'
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const filteredMembers = members.filter(member => {
    if (filter === 'ALL') return true
    return member.status === filter
  })

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <StaggerContainer className="mb-8">
            <StaggerItem>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
                    조합원 관리
                  </h1>
                  <p className="text-gray-600">
                    조합원 신청 검토 및 회원 상태 관리
                  </p>
                </div>
                <Button onClick={loadMembers} variant="outline">
                  새로고침
                </Button>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Filters */}
          <StaggerItem>
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2">
                  {(['ALL', 'PENDING', 'ACTIVE', 'SUSPENDED'] as const).map((status) => (
                    <Button
                      key={status}
                      variant={filter === status ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilter(status)}
                    >
                      {status === 'ALL' ? '전체' : 
                       status === 'PENDING' ? '승인 대기' :
                       status === 'ACTIVE' ? '활성' : '정지'}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Status Message */}
          {message && (
            <StaggerItem>
              <div className="mb-6">
                <FormStatusMessage
                  type={message.type}
                  message={message.text}
                  onDismiss={() => setMessage(null)}
                />
              </div>
            </StaggerItem>
          )}

          {/* Members List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <StaggerContainer className="space-y-4">
              {filteredMembers.length === 0 ? (
                <StaggerItem>
                  <Card>
                    <CardContent className="py-12 text-center">
                      <p className="text-gray-600">조건에 맞는 조합원이 없습니다.</p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ) : (
                filteredMembers.map((member) => (
                  <StaggerItem key={member.id}>
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4 mb-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {member.name}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  조합원번호: {member.memberNumber}
                                </p>
                              </div>
                              {getStatusBadge(member.status)}
                            </div>
                            
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">이메일:</span>
                                <p className="font-medium">{member.user.email}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">전화번호:</span>
                                <p className="font-medium">{member.user.phoneNumber}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">가입일:</span>
                                <p className="font-medium">
                                  {new Date(member.joinDate).toLocaleDateString('ko-KR')}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">본인인증:</span>
                                <p className={`font-medium ${member.user.isVerified ? 'text-green-600' : 'text-red-600'}`}>
                                  {member.user.isVerified ? '완료' : '미완료'}
                                </p>
                              </div>
                            </div>

                            {member.investments.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-gray-100">
                                <span className="text-sm text-gray-500">투자 현황:</span>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {member.investments.map((investment) => (
                                    <span
                                      key={investment.id}
                                      className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                    >
                                      {formatCurrency(Number(investment.totalAmount))} ({investment.status})
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col space-y-2 ml-4">
                            {member.status === 'PENDING' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => updateMemberStatus(member.id, 'ACTIVE', '승인')}
                                  disabled={processingMember === member.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  {processingMember === member.id ? (
                                    <LoadingSpinner size="sm" />
                                  ) : (
                                    '승인'
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateMemberStatus(member.id, 'SUSPENDED', '거절')}
                                  disabled={processingMember === member.id}
                                  className="border-red-300 text-red-600 hover:bg-red-50"
                                >
                                  거절
                                </Button>
                              </>
                            )}
                            
                            {member.status === 'ACTIVE' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateMemberStatus(member.id, 'SUSPENDED', '정지')}
                                disabled={processingMember === member.id}
                                className="border-red-300 text-red-600 hover:bg-red-50"
                              >
                                {processingMember === member.id ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  '정지'
                                )}
                              </Button>
                            )}
                            
                            {member.status === 'SUSPENDED' && (
                              <Button
                                size="sm"
                                onClick={() => updateMemberStatus(member.id, 'ACTIVE', '활성화')}
                                disabled={processingMember === member.id}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {processingMember === member.id ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  '활성화'
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))
              )}
            </StaggerContainer>
          )}
        </div>
      </div>
    </PageTransition>
  )
}