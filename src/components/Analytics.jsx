import { useEffect, useRef, useMemo } from 'react';
import Chart from 'chart.js/auto';
import { Target, CheckCircle2, Clock, TrendingUp, Flame, BarChart3, PieChart } from 'lucide-react';

export default function Analytics({ tasks, theme }) {
  const trendRef = useRef(null);
  const distRef = useRef(null);
  const trendChart = useRef(null);
  const distChart = useRef(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Last 7 days trend
    const trend = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      trend[d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })] = 0;
    }
    tasks.forEach(t => {
      if (t.completed && t.completedAt) {
        const key = new Date(t.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (trend[key] !== undefined) trend[key]++;
      }
    });

    // Daily streak
    let streak = 0;
    const dayMs = 86400000;
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    for (let i = 0; i < 365; i++) {
      const dayStart = todayStart - i * dayMs;
      const dayEnd = dayStart + dayMs;
      const hasCompletion = tasks.some(t =>
        t.completed && t.completedAt &&
        new Date(t.completedAt).getTime() >= dayStart &&
        new Date(t.completedAt).getTime() < dayEnd
      );
      if (hasCompletion) streak++;
      else break;
    }

    return { total, completed, pending, rate, trend, streak };
  }, [tasks]);

  // SVG progress ring values
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (stats.rate / 100) * circumference;

  useEffect(() => {
    const isLight = theme === 'light';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.04)';
    const labelColor = isLight ? '#475569' : '#64748b';
    const legendColor = isLight ? '#475569' : '#94a3b8';
    const linePointBorderColor = isLight ? '#ffffff' : '#0a0e1a';

    // Trend chart
    if (trendRef.current) {
      if (trendChart.current) trendChart.current.destroy();
      const ctx = trendRef.current.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 0, 280);
      gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
      gradient.addColorStop(1, 'rgba(99, 102, 241, 0.01)');

      trendChart.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: Object.keys(stats.trend),
          datasets: [{
            label: 'Completed',
            data: Object.values(stats.trend),
            borderColor: '#818cf8',
            backgroundColor: gradient,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#818cf8',
            pointBorderColor: linePointBorderColor,
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointHoverBackgroundColor: '#c7d2fe',
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 1, color: labelColor, font: { size: 11 } },
              grid: { color: gridColor },
              border: { display: false }
            },
            x: {
              ticks: { color: labelColor, font: { size: 11 } },
              grid: { display: false },
              border: { display: false }
            }
          }
        }
      });
    }

    // Distribution chart
    if (distRef.current) {
      if (distChart.current) distChart.current.destroy();
      distChart.current = new Chart(distRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Completed', 'Pending'],
          datasets: [{
            data: [stats.completed, stats.pending],
            backgroundColor: ['#6366f1', '#f59e0b'],
            borderColor: ['rgba(99,102,241,0.3)', 'rgba(245,158,11,0.3)'],
            borderWidth: 2,
            hoverOffset: 8,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: legendColor,
                font: { size: 12, family: 'Inter' },
                padding: 20,
                usePointStyle: true,
                pointStyleWidth: 10,
              }
            }
          }
        }
      });
    }

    return () => {
      if (trendChart.current) trendChart.current.destroy();
      if (distChart.current) distChart.current.destroy();
    };
  }, [stats, theme]);

  return (
    <div className="analytics-page">
      {/* Stats row */}
      <div className="analytics-stats-row">
        <div className="analytics-stat glass-panel animate-fade-in-up delay-1 indigo">
          <div className="analytics-stat-icon stat-icon-wrap indigo"><Target size={20} /></div>
          <div className="analytics-stat-label">Total Tasks</div>
          <div className="analytics-stat-value">{stats.total}</div>
        </div>

        <div className="analytics-stat glass-panel animate-fade-in-up delay-2 emerald">
          <div className="analytics-stat-icon stat-icon-wrap emerald"><CheckCircle2 size={20} /></div>
          <div className="analytics-stat-label">Completed</div>
          <div className="analytics-stat-value" style={{ color: 'var(--accent-emerald)' }}>{stats.completed}</div>
        </div>

        <div className="analytics-stat glass-panel animate-fade-in-up delay-3 amber">
          <div className="analytics-stat-icon stat-icon-wrap amber"><Clock size={20} /></div>
          <div className="analytics-stat-label">Pending</div>
          <div className="analytics-stat-value" style={{ color: 'var(--accent-amber)' }}>{stats.pending}</div>
        </div>

        <div className="analytics-stat glass-panel animate-fade-in-up delay-4 violet">
          <div className="analytics-stat-icon stat-icon-wrap violet"><TrendingUp size={20} /></div>
          <div className="analytics-stat-label">Completion Rate</div>
          <div className="progress-ring-container">
            <svg className="progress-ring" width="96" height="96" viewBox="0 0 96 96">
              <circle className="progress-ring-bg" cx="48" cy="48" r={radius} strokeWidth="7" />
              <circle
                className="progress-ring-fill"
                cx="48" cy="48" r={radius}
                strokeWidth="7"
                stroke="url(#ring-gradient)"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ animation: 'progress-fill 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
              />
              <defs>
                <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="progress-ring-text">{stats.rate}%</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-card glass-panel animate-fade-in-up delay-3">
          <div className="chart-card-title">
            <BarChart3 size={18} />
            Productivity Trend
          </div>
          <div className="chart-canvas-wrap trend">
            <canvas ref={trendRef} />
          </div>
        </div>

        <div className="chart-card glass-panel animate-fade-in-up delay-4">
          <div className="chart-card-title">
            <PieChart size={18} />
            Task Distribution
          </div>
          <div className="chart-canvas-wrap distribution">
            <canvas ref={distRef} />
          </div>
        </div>
      </div>

      {/* Streak */}
      <div className="streak-card glass-panel animate-fade-in-up delay-5">
        <div className="streak-icon">
          <Flame size={28} />
        </div>
        <div className="streak-info">
          <h4>Daily Streak</h4>
          <div className="streak-value">
            <em>{stats.streak}</em> {stats.streak === 1 ? 'day' : 'days'} in a row
          </div>
        </div>
      </div>
    </div>
  );
}
