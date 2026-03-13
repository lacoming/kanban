export function getDeadlineStatus(deadline: string): 'green' | 'orange' | 'red' | 'expired' {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours < 0) return 'expired';
  if (diffHours < 24) return 'red';
  if (diffHours < 72) return 'orange';
  return 'green';
}

export function formatTimeLeft(deadline: string): string {
  const now = new Date();
  const dl = new Date(deadline);
  const diffMs = dl.getTime() - now.getTime();

  if (diffMs < 0) {
    const absDiff = Math.abs(diffMs);
    const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((absDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `просрочено ${days}д ${hours}ч`;
    return `просрочено ${hours}ч`;
  }

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) return `${days}д ${hours}ч`;
  if (hours > 0) return `${hours}ч ${minutes}м`;
  return `${minutes}м`;
}

export const STATUS_COLORS = {
  green: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  orange: { bg: 'bg-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400' },
  red: { bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-400' },
  expired: { bg: 'bg-red-500/30', text: 'text-red-300', dot: 'bg-red-500' },
};
