import type { ReactNode } from 'react';
import { Check, Star, Trash2 } from 'lucide-react';
import type { Task } from '../data/types';
import { MODULES } from '../data/modules';
import { actions } from '../data/store';
import { useToast } from './Toast';
import { cx } from '../lib/cx';

/** A checkable task line used for priorities and lists. */
export function TaskRow({ task, index, showModule = true, allowDelete, extra }: { task: Task; index?: number; showModule?: boolean; allowDelete?: boolean; extra?: ReactNode }) {
  const toast = useToast();
  const M = MODULES[task.module];
  return (
    <li className={cx('task-row', task.done && 'is-done')} data-module={task.module}>
      <button className={cx('check check--lg pressable', task.done && 'is-checked')} onClick={() => actions.toggleTask(task.id)} role="checkbox" aria-checked={task.done} aria-label={`Hoàn thành: ${task.title}`}>
        <Check size={16} strokeWidth={3} aria-hidden />
      </button>
      <div className="grow">
        <p className="task-title">
          {index !== undefined ? <span className="task-index tabular" aria-hidden>{index + 1}</span> : null}
          {task.title}
        </p>
        {showModule && task.module !== 'today' ? <p className="t-micro task-meta"><M.icon size={12} aria-hidden /> {M.label}{task.time ? ` · ${task.time}` : ''}</p> : null}
        {extra}
      </div>
      {allowDelete ? (
        <div className="row task-actions" style={{ gap: 2 }}>
          <button className="icon-btn icon-btn--sm pressable" onClick={() => actions.updateTask(task.id, { priority: !task.priority })} aria-pressed={task.priority} aria-label={task.priority ? 'Bỏ ưu tiên' : 'Đánh dấu ưu tiên'}>
            <Star size={16} fill={task.priority ? 'currentColor' : 'none'} />
          </button>
          <button
            className="icon-btn icon-btn--sm pressable"
            onClick={() => { actions.deleteTask(task.id); toast('Đã xóa việc', () => actions.restoreTask(task)); }}
            aria-label={`Xóa: ${task.title}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ) : null}
    </li>
  );
}
