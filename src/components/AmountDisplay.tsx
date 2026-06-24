interface AmountDisplayProps {
  amount: number | undefined | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function AmountDisplay({ amount, className = '', size = 'md' }: AmountDisplayProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-3xl',
  };

  // Handle undefined, null, or NaN values
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;

  const formatted = new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);

  return (
    <span className={`font-semibold ${sizeClasses[size]} ${className}`}>
      {formatted}
    </span>
  );
}
