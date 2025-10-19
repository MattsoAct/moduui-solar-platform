'use client'

import { motion } from 'framer-motion'
import { ReactNode, useState } from 'react'
import { cn } from '@/lib/utils'

interface InteractiveCardProps {
  children: ReactNode
  className?: string
  hoverScale?: number
  tapScale?: number
  glowEffect?: boolean
  tiltEffect?: boolean
  onClick?: () => void
}

export function InteractiveCard({
  children,
  className = '',
  hoverScale = 1.02,
  tapScale = 0.98,
  glowEffect = false,
  tiltEffect = false,
  onClick
}: InteractiveCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      className={cn(
        'relative cursor-pointer',
        glowEffect && 'transition-shadow duration-300',
        className
      )}
      whileHover={{ 
        scale: hoverScale,
        rotateX: tiltEffect ? 5 : 0,
        rotateY: tiltEffect ? 5 : 0
      }}
      whileTap={{ scale: tapScale }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        perspective: 1000
      }}
    >
      {glowEffect && (
        <motion.div
          className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-0 blur-xl"
          animate={{
            opacity: isHovered ? 0.3 : 0,
            scale: isHovered ? 1.1 : 1
          }}
          transition={{ duration: 0.3 }}
        />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  )
}

export function FloatingCard({
  children,
  className = '',
  floatHeight = 10,
  duration = 3
}: {
  children: ReactNode
  className?: string
  floatHeight?: number
  duration?: number
}) {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -floatHeight, 0]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    >
      {children}
    </motion.div>
  )
}