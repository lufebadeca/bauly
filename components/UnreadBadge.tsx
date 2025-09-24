// components/UnreadBadge.tsx
import { cn } from "@/lib/utils";

interface UnreadBadgeProps {
  count: number;
  className?: string;
  variant?: 'floating' | 'inline';
}

export function UnreadBadge({ 
  count, 
  className,
  variant = 'floating' // Valor por defecto para mantener compatibilidad
}: UnreadBadgeProps) {
  if (count === 0) return null;
  
  return (
    <span 
      className={cn(
        "flex items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white",
        variant === 'floating' 
          ? "absolute -top-1 -right-1 h-5 w-5" 
          : "inline-flex h-5 min-w-5 px-1",
        className
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}