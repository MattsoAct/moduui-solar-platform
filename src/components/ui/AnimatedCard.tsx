'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface AnimatedCardProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  hover?: boolean
}

export function AnimatedCard({ 
  children, 
  className, 
  delay = 0, 
  direction = 'up',
  hover = true 
}: AnimatedCardProps) {
  const directionVariants = {
    up: { y: 50, opacity: 0 },
    down: { y: -50, opacity: 0 },
    left: { x: 50, opacity: 0 },
    right: { x: -50, opacity: 0 }
  }

  return (
    <motion.div
      initial={directionVariants[direction]}
      whileInView={{ x: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        duration: 0.6, 
        delay,
        ease: [0.25, 0.25, 0, 1]
      }}
      whileHover={hover ? { 
        y: -8, 
        transition: { duration: 0.2 } 
      } : undefined}
      className={cn(
        "rounded-lg bg-white shadow-sm border transition-shadow duration-300",
        hover && "hover:shadow-xl",
        className
      )}
    >
      {children}
    </motion.div>
  )
}