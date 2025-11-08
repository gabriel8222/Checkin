import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const spinnerVariants = cva(
  'animate-spin rounded-full border-solid border-t-transparent',
  {
    variants: {
      size: {
        sm: 'h-4 w-4 border-2',
        default: 'h-6 w-6 border-2',
        lg: 'h-8 w-8 border-3',
        xl: 'h-12 w-12 border-4',
      },
      color: {
        default: 'border-neutral-300 border-t-primary',
        white: 'border-white/20 border-t-white',
        primary: 'border-primary/20 border-t-primary',
      },
    },
    defaultVariants: {
      size: 'default',
      color: 'default',
    },
  }
)

export interface LoadingSpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  text?: string
  fullScreen?: boolean
}

const LoadingSpinner = React.forwardRef<HTMLDivElement, LoadingSpinnerProps>(
  ({ className, size, color, text, fullScreen = false, ...props }, ref) => {
    const content = (
      <div className="flex flex-col items-center justify-center space-y-3">
        <div
          ref={ref}
          className={cn(spinnerVariants({ size, color, className }))}
          {...props}
        />
        {text && (
          <p className="text-sm text-neutral-600 animate-pulse">{text}</p>
        )}
      </div>
    )

    if (fullScreen) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          {content}
        </div>
      )
    }

    return content
  }
)
LoadingSpinner.displayName = 'LoadingSpinner'

export { LoadingSpinner, spinnerVariants } 