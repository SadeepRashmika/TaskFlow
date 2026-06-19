import { useState, useMemo, useEffect, useRef } from 'react';
import { Plus, Sparkles, X, Send, ListChecks, Target, CheckCircle2, Clock3, TrendingUp, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import TaskItem from './TaskItem';

// Helper to get local YYYY-MM-DD date string
const getLocalTodayDate = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function Dashboard({ tasks, onAddTask, onToggleTask, onDeleteTask }) {
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Default selectedDate to local today
  const [selectedDate, setSelectedDate] = useState(() => getLocalTodayDate());
  const [dueDate, setDueDate] = useState(() => getLocalTodayDate());
  const [priority, setPriority] = useState('medium');

  const greetingDateRef = useRef(null);
  const navDateRef = useRef(null);

  // Sync default form dueDate with the active day selected
  useEffect(() => {
    setDueDate(selectedDate);
  }, [selectedDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({ title: title.trim(), description: description.trim(), dueDate, priority });
    setTitle('');
    setDescription('');
    setPriority('medium');
    setShowForm(false);
  };

  // Switch to previous day
  const handlePrevDay = () => {
    const parts = selectedDate.split('-');
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() - 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${year}-${month}-${day}`);
  };

  // Switch to next day
  const handleNextDay = () => {
    const parts = selectedDate.split('-');
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${year}-${month}-${day}`);
  };

  // Helper to format date nicely
  const formatSelectedDate = (dateStr) => {
    const todayStr = getLocalTodayDate();
    const parts = dateStr.split('-');
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    
    if (dateStr === todayStr) {
      return `Today, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
    }
    
    // Check if tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    if (dateStr === tomorrowStr) {
      return `Tomorrow, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
    }

    // Check if yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (dateStr === yesterdayStr) {
      return `Yesterday, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
    }

    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Only show tasks due on the selected date
  const activeDayTasks = useMemo(() => {
    return tasks.filter(t => t.dueDate === selectedDate);
  }, [tasks, selectedDate]);

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'pending': return activeDayTasks.filter(t => !t.completed);
      case 'completed': return activeDayTasks.filter(t => t.completed);
      default: return activeDayTasks;
    }
  }, [activeDayTasks, filter]);

  const stats = useMemo(() => {
    const total = activeDayTasks.length;
    const completed = activeDayTasks.filter(t => t.completed).length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, rate };
  }, [activeDayTasks]);

  const isToday = selectedDate === getLocalTodayDate();
  const pendingCount = activeDayTasks.filter(t => !t.completed).length;
  const filters = [
    { key: 'all', label: 'All', count: activeDayTasks.length },
    { key: 'pending', label: 'Pending', count: stats.pending },
    { key: 'completed', label: 'Completed', count: stats.completed },
  ];

  return (
    <div className="dashboard">
      {/* Left column */}
      <div className="dashboard-left">
        {/* Greeting */}
        <div className="dashboard-greeting animate-fade-in-up">
          <div 
            className="greeting-date clickable" 
            title="Click to select date"
            onClick={() => greetingDateRef.current?.showPicker()}
          >
            <Calendar size={14} className="greeting-date-icon" />
            <span>{formatSelectedDate(selectedDate)}</span>
            <input 
              ref={greetingDateRef}
              type="date" 
              className="greeting-date-picker" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select date"
            />
          </div>
          <h2 className="greeting-title">
            {isToday ? (
              <>Let's be <span>productive</span> today</>
            ) : (
              <>Tasks for <span>{new Date(selectedDate.split('-')[0], selectedDate.split('-')[1] - 1, selectedDate.split('-')[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></>
            )}
          </h2>
          <p className="greeting-summary">
            {pendingCount === 0
              ? 'All caught up! Add a task to get started.'
              : `You have ${pendingCount} task${pendingCount !== 1 ? 's' : ''} pending.`}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button
              className={`add-task-toggle ${showForm ? 'open' : ''}`}
              onClick={() => setShowForm(!showForm)}
              style={{ marginTop: 0 }}
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? 'Cancel' : 'New Task'}
            </button>
            
            <button 
              className="btn-date-today"
              disabled={isToday}
              onClick={() => setSelectedDate(getLocalTodayDate())}
            >
              Today
            </button>
          </div>
        </div>

        {/* Date Navigator Bar */}
        <div className="date-navigator-bar glass-panel animate-fade-in-up">
          <button className="btn-date-nav" onClick={handlePrevDay} aria-label="Previous day">
            <ChevronLeft size={18} />
          </button>
          <div className="date-nav-info" onClick={() => navDateRef.current?.showPicker()}>
            <Calendar size={16} className="date-nav-icon" />
            <span className="date-nav-label">{formatSelectedDate(selectedDate)}</span>
            <input 
              ref={navDateRef}
              type="date" 
              className="date-nav-picker" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select date"
            />
          </div>
          <button className="btn-date-nav" onClick={handleNextDay} aria-label="Next day">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="task-form-wrapper">
            <form className="task-form glass-panel animate-scale-in" onSubmit={handleSubmit}>
              <div className="task-form-header">
                <h3><Sparkles size={18} /> Create a task</h3>
                <button type="button" className="task-form-close" onClick={() => setShowForm(false)}>
                  <X size={18} />
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="task-title">Task Title</label>
                <input
                  id="task-title"
                  type="text"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-desc">Description</label>
                <textarea
                  id="task-desc"
                  placeholder="Add more details (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-date">Due Date</label>
                  <input
                    id="task-date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="high">🔴 High</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="low">🟢 Low</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-submit">
                  <Send size={16} />
                  Create Task
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="task-filters animate-fade-in-up delay-2">
          {filters.map((f) => (
            <button
              key={f.key}
              className={`filter-pill ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              <span className="filter-count">{f.count}</span>
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="task-list">
          {filteredTasks.length === 0 ? (
            <div className="empty-state glass-panel animate-fade-in-up delay-3">
              <div className="empty-icon">
                <Sparkles size={28} />
              </div>
              <h4>No tasks here</h4>
              <p>
                {filter === 'completed'
                  ? 'Complete a task and it will appear here.'
                  : "Tap 'New Task' to add your first one!"}
              </p>
            </div>
          ) : (
            filteredTasks.map((task, i) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggleTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </div>
      </div>

      {/* Right sidebar */}
      <div className="sidebar">
        <div className="stat-card glass-panel animate-fade-in-up delay-1">
          <div className="stat-icon-wrap indigo"><ListChecks size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{stats.total}</div>
          </div>
        </div>

        <div className="stat-card glass-panel animate-fade-in-up delay-2">
          <div className="stat-icon-wrap emerald"><CheckCircle2 size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Completed</div>
            <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>{stats.completed}</div>
          </div>
        </div>

        <div className="stat-card glass-panel animate-fade-in-up delay-3">
          <div className="stat-icon-wrap amber"><Clock3 size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Pending</div>
            <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>{stats.pending}</div>
          </div>
        </div>

        <div className="stat-card glass-panel animate-fade-in-up delay-4">
          <div className="stat-icon-wrap violet"><TrendingUp size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value">{stats.rate}%</div>
            <div className="stat-bar-track">
              <div className="stat-bar-fill" style={{ width: `${stats.rate}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
