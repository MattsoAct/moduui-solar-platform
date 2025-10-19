import { NextRequest, NextResponse } from 'next/server'
import { notificationService } from '@/lib/notificationService'
import { NotificationData } from '@/lib/notifications'
import { verifyAuth } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // Verify authentication (admin only for manual notifications)
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // For now, allow any authenticated user. In production, restrict to admin users
    // if (authResult.user.role !== 'ADMIN') {
    //   return NextResponse.json(
    //     { error: 'Admin access required' },
    //     { status: 403 }
    //   )
    // }

    const body = await request.json()
    const notificationData: NotificationData = body

    // Validate required fields
    if (!notificationData.userId || !notificationData.email || !notificationData.templateId) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, email, templateId' },
        { status: 400 }
      )
    }

    // Send notification
    const results = await notificationService.sendNotification(notificationData)

    return NextResponse.json({
      success: true,
      results
    })

  } catch (error) {
    console.error('Notification sending error:', error)
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    )
  }
}

// Get notification templates
export async function GET() {
  try {
    const { NOTIFICATION_TEMPLATES } = await import('@/lib/notifications')
    
    // Return template metadata (without actual templates for security)
    const templates = Object.entries(NOTIFICATION_TEMPLATES).map(([id, template]) => ({
      id,
      name: template.name,
      variables: template.variables
    }))

    return NextResponse.json({
      success: true,
      templates
    })

  } catch (error) {
    console.error('Error fetching templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}