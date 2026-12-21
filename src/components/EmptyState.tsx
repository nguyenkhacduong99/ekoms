import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { CloudAlert } from 'lucide-react';
import { GradientButton } from './GradientButton';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: { label: string; onClick: () => void; icon?: ReactNode };
  compact?: boolean;
}

/** Friendly prompt shown when a section has no data yet — always paired with the action that fills it. */
export function EmptyState({ icon: Icon, title, description, action, compact }: EmptyStateProps) {
  return (
    <div className={compact ? 'empty empty--compact' : 'empty'}>
      <span className="empty-icon" aria-hidden>
        <Icon size={compact ? 20 : 24} strokeWidth={1.8} />
      </span>
      <div className="stack-sm" style={{ alignItems: 'center' }}>
        <p className="empty-title">{title}</p>
        {description ? <p className="t-caption">{description}</p> : null}
      </div>
      {action ? (
        <GradientButton variant="soft" size="sm" icon={action.icon} onClick={action.onClick}>
          {action.label}
        </GradientButton>
      ) : null}
    </div>
  );
}

export function ErrorState({ message, onRetry, secondary }: { message?: string; onRetry: () => void; secondary?: { label: string; onClick: () => void } }) {
  return (
    <div className="empty" role="alert">
      <span className="empty-icon empty-icon--danger" aria-hidden>
        <CloudAlert size={24} strokeWidth={1.8} />
      </span>
      <div className="stack-sm" style={{ alignItems: 'center' }}>
        <p className="empty-title">Không thể mở dữ liệu của bạn</p>
        <p className="t-caption">{message ?? 'Đã xảy ra lỗi không mong muốn.'}</p>
      </div>
      <div className="row wrap" style={{ justifyContent: 'center' }}>
        <GradientButton size="sm" onClick={onRetry}>Thử lại</GradientButton>
        {secondary ? <GradientButton size="sm" variant="ghost" onClick={secondary.onClick}>{secondary.label}</GradientButton> : null}
      </div>
    </div>
  );
}
