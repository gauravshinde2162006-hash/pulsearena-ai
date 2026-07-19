import React from 'react';
import { GlassCard } from '../../components/ui/GlassCard';
import { MetricCard } from '../../components/ui/MetricCard';
import { Award, Users, CheckCircle, Zap } from 'lucide-react';
import { useVolunteerStore } from '../../stores';
import './VolunteerAI.css';

export default function VolunteerAI() {
  const {
    totalVolunteers,
    activeVolunteers,
    completionRate,
    avgResponseTime,
    leaderboard,
    activeTasks
  } = useVolunteerStore();

  return (
    <div className="page-container fade-in">
      <header className="page-header">
        <div>
          <h1 className="page-title text-display">Volunteer Coordination AI</h1>
          <p className="page-subtitle">Dynamic task dispatch and gamified workforce management</p>
        </div>
      </header>

      <div className="volunteer-grid-top">
        <MetricCard
          title="Active Volunteers"
          value={`${activeVolunteers} / ${totalVolunteers}`}
          icon={Users}
          color="primary"
        />
        
        <MetricCard
          title="Completion Rate"
          value={`${(completionRate * 100).toFixed(0)}%`}
          trend="up"
          trendValue="+2%"
          icon={CheckCircle}
          color="success"
        />

        <MetricCard
          title="Avg Response Time"
          value={`${avgResponseTime}m`}
          trend="down"
          trendValue="-0.5m"
          icon={Zap}
          color="info"
        />
      </div>

      <div className="volunteer-grid-main">
        {/* Active Tasks Board */}
        <GlassCard className="tasks-card">
          <h3 className="card-title">Live Dispatch Board</h3>
          
          {activeTasks.length === 0 ? (
            <div className="empty-state">No active tasks. System is optimal.</div>
          ) : (
            <div className="tasks-list">
              {activeTasks.map(task => (
                <div key={task.id} className="task-item glass-subtle hover-lift">
                  <div className="task-header">
                    <span className="task-location">{task.location}</span>
                    <span className={`task-priority badge badge-${task.priority === 'high' ? 'danger' : 'info'}`}>
                      {task.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="task-desc">{task.description}</p>
                  <div className="task-footer">
                    <span className="task-assignee">Assigned to: Volunteer {task.volunteerId}</span>
                    <span className="task-time">Just now</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Gamified Leaderboard */}
        <GlassCard className="leaderboard-card" variant="heavy">
          <div className="leaderboard-header">
            <Award size={24} className="text-gradient" />
            <h3 className="card-title" style={{ margin: 0 }}>Top Performers</h3>
          </div>
          
          <div className="leaderboard-list">
            {leaderboard.slice(0, 8).map((v, i) => (
              <div key={v.id} className={`leaderboard-row rank-${i + 1}`}>
                <div className="rank-badge">{i + 1}</div>
                <div className="leaderboard-info">
                  <span className="volunteer-name">{v.name}</span>
                  <span className="volunteer-role">{v.role}</span>
                </div>
                <div className="leaderboard-score">
                  <span className="score-val text-gradient">{v.score}</span>
                  <span className="score-label">pts</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
