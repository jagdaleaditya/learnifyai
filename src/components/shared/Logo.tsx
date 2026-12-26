import { cn } from '@/lib/utils';

type LogoProps = { className?: string; compact?: boolean; light?: boolean };

export function Logo({ className, compact, light }: LogoProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2.5', className)}>
      <img src={import.meta.env.BASE_URL + 'favicon.svg?v=2'} width="38" height="38"
        alt={compact ? 'LearnifyAI' : ''} className="rounded-xl dark:ring-1 dark:ring-white/20" />
      {!compact && (
        <span className={cn('text-[21px] font-bold leading-none tracking-[-0.05em]', light && 'text-white')}>
          Learnify<span className="brand-ai">AI</span>
        </span>
      )}
    </span>
  );
}
