import { Check, Trash2, Calendar, Clock, Flag } from 'lucide-react';

export default function TaskItem({ task, onToggle, onDelete }) {
  const parseLocalDate = (dateString) => {
    if (!dateString) return null;
    const parts = dateString.split('-');
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const taskDate = parseLocalDate(task.dueDate);
  const isOverdue = !task.completed && taskDate && taskDate < today;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    let date;
    if (dateString.includes('T') || dateString.includes('Z') || dateString.includes(':')) {
      date = new Date(dateString);
    } else {
      date = parseLocalDate(dateString);
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === now.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const priority = task.priority || 'default';
  const priorityClass = `priority-${priority}`;

  return (
    <div className={`task-card glass-panel animate-fade-in-up ${priorityClass} ${task.completed ? 'is-completed' : ''}`}>
      <div
        className="task-check"
        onClick={() => onToggle(task.id)}
        role="button"
        tabIndex={0}
        aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onToggle(task.id); }}
      >
        {task.completed && <Check size={14} strokeWidth={3} color="white" />}
      </div>

      <div className="task-body">
        <div className="task-title">{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}

        <div className="task-meta">
          {task.dueDate && (
            <span className={`task-meta-tag ${isOverdue ? 'overdue' : ''}`}>
              <Calendar size={13} />
              {formatDate(task.dueDate)}
            </span>
          )}
          {task.completed && task.completedAt && (
            <span className="task-meta-tag">
              <Clock size={13} />
              Done {formatDate(task.completedAt)}
            </span>
          )}
          {priority !== 'default' && (
            <span className={`priority-badge ${priority}`}>
              <Flag size={11} />
              {priority}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions-group">
        <button
          className="btn-task-action"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
