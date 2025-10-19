import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProjectCard } from '@/components/projects/ProjectCard'

// Mock Next.js router
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

describe('ProjectCard Component', () => {
  const mockProject = {
    id: 'project-1',
    name: '안산 태양광 발전소 A',
    description: '경기도 안산시에 위치한 1MW 규모의 태양광 발전소입니다.',
    location: '경기도 안산시',
    capacity: 1000,
    targetAmount: 1000000000,
    currentAmount: 650000000,
    expectedReturn: 0.06,
    status: 'RECRUITING' as const,
    startDate: new Date('2024-03-01'),
    endDate: new Date('2024-12-31'),
    images: ['image1.jpg', 'image2.jpg'],
    investorCount: 45
  }

  beforeEach(() => {
    mockPush.mockClear()
  })

  it('renders project information correctly', () => {
    render(<ProjectCard project={mockProject} />)
    
    expect(screen.getByText('안산 태양광 발전소 A')).toBeInTheDocument()
    expect(screen.getByText('경기도 안산시')).toBeInTheDocument()
    expect(screen.getByText('1,000 kW')).toBeInTheDocument()
    expect(screen.getByText('6.0%')).toBeInTheDocument()
    expect(screen.getByText('45명')).toBeInTheDocument()
  })

  it('displays funding progress correctly', () => {
    render(<ProjectCard project={mockProject} />)
    
    // 65% progress (650M / 1000M)
    expect(screen.getByText('65%')).toBeInTheDocument()
    expect(screen.getByText('650,000,000원')).toBeInTheDocument()
    expect(screen.getByText('1,000,000,000원')).toBeInTheDocument()
    
    // Progress bar should reflect 65%
    const progressBar = screen.getByRole('progressbar')
    expect(progressBar).toHaveAttribute('aria-valuenow', '65')
  })

  it('shows correct status badge', () => {
    const { rerender } = render(<ProjectCard project={mockProject} />)
    
    expect(screen.getByText('모집중')).toBeInTheDocument()
    expect(screen.getByText('모집중')).toHaveClass('bg-green-100')

    rerender(<ProjectCard project={{ ...mockProject, status: 'FUNDED' }} />)
    expect(screen.getByText('모집완료')).toBeInTheDocument()

    rerender(<ProjectCard project={{ ...mockProject, status: 'OPERATING' }} />)
    expect(screen.getByText('운영중')).toBeInTheDocument()

    rerender(<ProjectCard project={{ ...mockProject, status: 'COMPLETED' }} />)
    expect(screen.getByText('완료')).toBeInTheDocument()
  })

  it('navigates to project detail on click', async () => {
    const user = userEvent.setup()
    render(<ProjectCard project={mockProject} />)
    
    const card = screen.getByRole('article')
    await user.click(card)
    
    expect(mockPush).toHaveBeenCalledWith('/projects/project-1')
  })

  it('navigates to project detail on Enter key', () => {
    render(<ProjectCard project={mockProject} />)
    
    const card = screen.getByRole('article')
    card.focus()
    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' })
    
    expect(mockPush).toHaveBeenCalledWith('/projects/project-1')
  })

  it('shows investment button for recruiting projects', () => {
    render(<ProjectCard project={mockProject} />)
    
    const investButton = screen.getByText('투자하기')
    expect(investButton).toBeInTheDocument()
    expect(investButton).toHaveClass('bg-blue-600')
  })

  it('disables investment button for non-recruiting projects', () => {
    render(<ProjectCard project={{ ...mockProject, status: 'FUNDED' }} />)
    
    const button = screen.getByText('모집완료')
    expect(button).toBeInTheDocument()
    expect(button).toBeDisabled()
  })

  it('handles missing optional data gracefully', () => {
    const minimalProject = {
      ...mockProject,
      description: '',
      images: [],
      investorCount: 0
    }
    
    render(<ProjectCard project={minimalProject} />)
    
    expect(screen.getByText('안산 태양광 발전소 A')).toBeInTheDocument()
    expect(screen.getByText('0명')).toBeInTheDocument()
  })

  it('formats dates correctly', () => {
    render(<ProjectCard project={mockProject} />)
    
    expect(screen.getByText('2024.03.01')).toBeInTheDocument()
    expect(screen.getByText('2024.12.31')).toBeInTheDocument()
  })

  it('shows project image with fallback', () => {
    render(<ProjectCard project={mockProject} />)
    
    const image = screen.getByRole('img')
    expect(image).toHaveAttribute('src', expect.stringContaining('image1.jpg'))
    expect(image).toHaveAttribute('alt', '안산 태양광 발전소 A')
  })

  it('handles image loading error', () => {
    render(<ProjectCard project={{ ...mockProject, images: [] }} />)
    
    const image = screen.getByRole('img')
    expect(image).toHaveAttribute('src', expect.stringContaining('placeholder'))
  })

  it('calculates remaining days correctly', () => {
    const futureProject = {
      ...mockProject,
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    }
    
    render(<ProjectCard project={futureProject} />)
    
    expect(screen.getByText(/30일 남음/)).toBeInTheDocument()
  })

  it('shows expired status for past projects', () => {
    const pastProject = {
      ...mockProject,
      endDate: new Date(Date.now() - 24 * 60 * 60 * 1000) // Yesterday
    }
    
    render(<ProjectCard project={pastProject} />)
    
    expect(screen.getByText('모집종료')).toBeInTheDocument()
  })

  it('supports compact layout', () => {
    render(<ProjectCard project={mockProject} compact />)
    
    const card = screen.getByRole('article')
    expect(card).toHaveClass('compact')
    
    // In compact mode, some details might be hidden
    expect(screen.queryByText(mockProject.description)).not.toBeInTheDocument()
  })

  it('shows favorite button when enabled', async () => {
    const handleFavorite = jest.fn()
    const user = userEvent.setup()
    
    render(<ProjectCard project={mockProject} showFavorite onFavorite={handleFavorite} />)
    
    const favoriteButton = screen.getByRole('button', { name: /즐겨찾기/ })
    expect(favoriteButton).toBeInTheDocument()
    
    await user.click(favoriteButton)
    expect(handleFavorite).toHaveBeenCalledWith('project-1')
  })

  it('prevents event bubbling on favorite button click', async () => {
    const handleFavorite = jest.fn()
    const user = userEvent.setup()
    
    render(<ProjectCard project={mockProject} showFavorite onFavorite={handleFavorite} />)
    
    const favoriteButton = screen.getByRole('button', { name: /즐겨찾기/ })
    await user.click(favoriteButton)
    
    expect(handleFavorite).toHaveBeenCalled()
    expect(mockPush).not.toHaveBeenCalled() // Card click should not trigger
  })

  it('shows loading state', () => {
    render(<ProjectCard project={mockProject} loading />)
    
    const card = screen.getByRole('article')
    expect(card).toHaveClass('animate-pulse')
    
    // Content should be replaced with skeleton
    expect(screen.queryByText('안산 태양광 발전소 A')).not.toBeInTheDocument()
  })

  it('handles very long project names', () => {
    const longNameProject = {
      ...mockProject,
      name: '매우 긴 프로젝트 이름을 가진 태양광 발전소 프로젝트 A호 1단계 사업'
    }
    
    render(<ProjectCard project={longNameProject} />)
    
    const title = screen.getByText(longNameProject.name)
    expect(title).toBeInTheDocument()
    expect(title).toHaveClass('truncate') // Should be truncated
  })

  it('shows risk indicator for high-risk projects', () => {
    const highRiskProject = {
      ...mockProject,
      riskLevel: 'HIGH' as const
    }
    
    render(<ProjectCard project={highRiskProject} />)
    
    expect(screen.getByText('고위험')).toBeInTheDocument()
    expect(screen.getByText('고위험')).toHaveClass('bg-red-100')
  })

  it('is accessible', () => {
    render(<ProjectCard project={mockProject} />)
    
    const card = screen.getByRole('article')
    expect(card).toHaveAttribute('tabindex', '0')
    expect(card).toHaveAttribute('aria-label', expect.stringContaining('안산 태양광 발전소 A'))
    
    const progressBar = screen.getByRole('progressbar')
    expect(progressBar).toHaveAttribute('aria-label', '펀딩 진행률')
    expect(progressBar).toHaveAttribute('aria-valuenow', '65')
    expect(progressBar).toHaveAttribute('aria-valuemin', '0')
    expect(progressBar).toHaveAttribute('aria-valuemax', '100')
  })

  it('supports custom onClick handler', async () => {
    const customClick = jest.fn()
    const user = userEvent.setup()
    
    render(<ProjectCard project={mockProject} onClick={customClick} />)
    
    const card = screen.getByRole('article')
    await user.click(card)
    
    expect(customClick).toHaveBeenCalledWith(mockProject)
    expect(mockPush).not.toHaveBeenCalled() // Custom handler should override default
  })
})