import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'

// Get user notification preferences
export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Return default preferences for now
    const preferences = {
      email: true,
      sms: true,
      marketing: false,
      investment: true,
      dividend: true,
      system: true
    }

    return NextResponse.json({
      success: true,
      preferences
    })

  } catch (error) {
    console.error('Error fetching notification preferences:', error)
    return NextResponse.json(
      { error: 'Failed to fetch preferences' },
      { status: 500 }
    )
  }
}

// Update user notification preferences
export async function PUT(request: NextRequest) {
  try {
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate preferences
    const requiredFields = ['email', 'sms', 'marketing', 'investment', 'dividend', 'system']
    for (const field of requiredFields) {
      if (typeof body[field] !== 'boolean') {
        return NextResponse.json(
          { error: `Invalid value for ${field}. Must be boolean.` },
          { status: 400 }
        )
      }
    }

    // For now, just return the updated preferences
    const preferences = {
      userId: authResult.user.id,
      ...body
    }

    return NextResponse.json({
      success: true,
      preferences
    })

  } catch (error) {
    console.error('Error updating notification preferences:', error)
    return NextResponse.json(
      { error: 'Failed to update preferences' },
      { status: 500 }
    )
  }
}