import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('skeleton-shimmer rounded-[24px] bg-white/60', className)}
      {...props}
    />
  );
}

export { Skeleton };
