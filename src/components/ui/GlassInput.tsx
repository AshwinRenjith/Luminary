import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "bg-glass-bg border-b border-glass-border text-white text-center text-4xl font-serif placeholder:text-white/20 focus:outline-none focus:border-white/60 transition-all duration-500 bg-transparent py-4 w-full max-w-md",
          className
        )}
        {...props}
      />
    );
  }
);
