import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cx } from '../lib/cx';

export interface GradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: mint gradient + dark ink · module: current module gradient · soft: tinted · ghost: text only */
  variant?: 'primary' | 'module' | 'soft' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  iconOnly?: boolean;
  loading?: boolean;
  block?: boolean;
  /** render as a router link */
  to?: string;
}

export const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(function GradientButton(
  { variant = 'primary', size = 'md', icon, iconOnly, loading, block, to, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const cls = cx('btn', `btn--${variant}`, `btn--${size}`, iconOnly && 'btn--icon', block && 'btn--block', 'pressable', className);
  const content = (
    <>
      {loading ? <Loader2 className="btn-spin" size={18} aria-hidden /> : icon}
      {iconOnly ? null : <span>{children}</span>}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} aria-label={iconOnly ? (rest['aria-label'] as string) : undefined}>
        {content}
      </Link>
    );
  }
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
});
