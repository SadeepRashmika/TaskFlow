import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, LayoutDashboard, BarChart3, LogOut, Sun, Moon } from 'lucide-react';
import './App.css';

import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  
  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('dtm_theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dtm_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Load saved session
  useEffect(() => {
    const savedUser = localStorage.getItem('dtm_user');
    if (savedUser) {
      setUser(savedUser);
      const saved = localStorage.getItem(`dtm_tasks_${savedUser}`);
      if (saved) setTasks(JSON.parse(saved));
    }
  }, []);

  // Persist tasks
  useEffect(() => {
    if (user) {
      localStorage.setItem(`dtm_tasks_${user}`, JSON.stringify(tasks));
    }
  }, [tasks, user]);

  const handleLogin = (username) => {
    setUser(username);
    localStorage.setItem('dtm_user', username);
    localStorage.setItem('dtm_last_user', username);
    const saved = localStorage.getItem(`dtm_tasks_${username}`);
    setTasks(saved ? JSON.parse(saved) : []);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setTasks([]);
    localStorage.removeItem('dtm_user');
  };

  const addTask = (taskData) => {
    const newTask = {
      id: crypto.randomUUID(),
      ...taskData,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTask = (id) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        const completing = !task.completed;
        if (completing) {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ffffff'],
          });
        }
        return {
          ...task,
          completed: completing,
          completedAt: completing ? new Date().toISOString() : null,
        };
      }
      return task;
    }));
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <header className="app-header animate-fade-in">
        <div className="header-brand">
          <div className="brand-icon">
            <Sparkles size={20} color="white" />
          </div>
          <span className="brand-text">TaskFlow</span>
        </div>

        <div className="header-nav">
          <div className="nav-pills">
            <button
              className={`nav-pill ${view === 'dashboard' ? 'active' : ''}`}
              onClick={() => setView('dashboard')}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </button>
            <button
              className={`nav-pill ${view === 'analytics' ? 'active' : ''}`}
              onClick={() => setView('analytics')}
            >
              <BarChart3 size={16} />
              Analytics
            </button>
          </div>

          <div className="header-user">
            <button
              className="btn-theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="user-avatar">{user.charAt(0)}</div>
            <button
              className="btn-logout"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {view === 'dashboard' ? (
          <Dashboard
            tasks={tasks}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
          />
        ) : (
          <Analytics tasks={tasks} theme={theme} />
        )}
      </main>
    </div>
  );
}

export default App;
