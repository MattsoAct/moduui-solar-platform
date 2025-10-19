import { NextRequest } from 'next/server'
import { GET as getProjectsHandler, POST as createProjectHandler } from '@/app/api/projects/route'
import { GET as getProjectHandler } from '@/app/api/projects/[id]/route'
import { prisma } from '@/lib/prisma'

// Mock Prisma
jest.mock('@/lib/prisma');
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Projects API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/projects', () => {
    it('should return list of projects with pagination', async () => {
      const mockProjects = [
        { ...global.mockProject, id: 'project-1' },
        { ...global.mockProject, id: 'project-2' },
      ]

      mockPrisma.project.findMany.mockResolvedValue(mockProjects)
      mockPrisma.project.count.mockResolvedValue(2)

      const request = new NextRequest('http://localhost:3000/api/projects?page=1&limit=10')

      const response = await getProjectsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.projects).toHaveLength(2)
      expect(data.pagination.total).toBe(2)
      expect(data.pagination.page).toBe(1)
    })

    it('should filter projects by status', async () => {
      const recruitingProjects = [
        { ...global.mockProject, status: 'RECRUITING' }
      ]

      mockPrisma.project.findMany.mockResolvedValue(recruitingProjects)
      mockPrisma.project.count.mockResolvedValue(1)

      const request = new NextRequest('http://localhost:3000/api/projects?status=RECRUITING')

      const response = await getProjectsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.projects).toHaveLength(1)
      expect(data.projects[0].status).toBe('RECRUITING')
    })

    it('should search projects by name', async () => {
      const searchResults = [
        { ...global.mockProject, name: '서울 태양광 프로젝트' }
      ]

      mockPrisma.project.findMany.mockResolvedValue(searchResults)
      mockPrisma.project.count.mockResolvedValue(1)

      const request = new NextRequest('http://localhost:3000/api/projects?search=서울')

      const response = await getProjectsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.projects[0].name).toContain('서울')
    })
  })

  describe('GET /api/projects/[id]', () => {
    it('should return project details', async () => {
      const projectWithDetails = {
        ...global.mockProject,
        investments: [],
        _count: { investments: 0 }
      }

      mockPrisma.project.findUnique.mockResolvedValue(projectWithDetails)

      const request = new NextRequest('http://localhost:3000/api/projects/test-project-id')

      const response = await getProjectHandler(request, { params: { id: 'test-project-id' } })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.project.id).toBe('test-project-id')
      expect(data.project.investments).toBeDefined()
    })

    it('should return 404 for non-existent project', async () => {
      mockPrisma.project.findUnique.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/projects/non-existent')

      const response = await getProjectHandler(request, { params: { id: 'non-existent' } })
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.error).toBeDefined()
    })
  })

  describe('POST /api/projects', () => {
    it('should create new project with admin authorization', async () => {
      const projectData = {
        name: '새로운 태양광 프로젝트',
        description: '프로젝트 설명',
        location: '부산시 해운대구',
        capacity: 2000,
        expectedReturn: 6.0,
        minInvestment: 500000,
        maxInvestment: 5000000,
        targetAmount: 100000000
      }

      // Mock admin user
      const jwt = require('jsonwebtoken')
      jest.spyOn(jwt, 'verify').mockReturnValue({ userId: 'admin-user-id', role: 'ADMIN' })

      mockPrisma.user.findUnique.mockResolvedValue({
        ...global.mockUser,
        id: 'admin-user-id',
        role: 'ADMIN'
      })

      mockPrisma.project.create.mockResolvedValue({
        ...global.mockProject,
        ...projectData,
        id: 'new-project-id'
      })

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify(projectData),
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token'
        }
      })

      const response = await createProjectHandler(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.project.name).toBe(projectData.name)
    })

    it('should reject project creation without admin role', async () => {
      const projectData = {
        name: '새로운 프로젝트',
        description: '설명'
      }

      // Mock regular user
      const jwt = require('jsonwebtoken')
      jest.spyOn(jwt, 'verify').mockReturnValue({ userId: 'regular-user-id' })

      mockPrisma.user.findUnique.mockResolvedValue({
        ...global.mockUser,
        role: 'USER'
      })

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify(projectData),
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer user-token'
        }
      })

      const response = await createProjectHandler(request)
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.error).toBeDefined()
    })
  })
})