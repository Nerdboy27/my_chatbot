import React from 'react';

const QuickActions = ({ onAddEvent, onSyncCalendar, onShare }) => {
  return (
    <div className="quick-actions">
      <h3>Quick Actions</h3>
      <div className="actions-grid">
        <button className="action-btn" onClick={onAddEvent} title="Add new event">
          <span className="action-icon">➕</span>
          <span className="action-label">Add Event</span>
        </button>
        <button className="action-btn" onClick={onSyncCalendar} title="Sync with calendar">
          <span className="action-icon">🔄</span>
          <span className="action-label">Sync</span>
        </button>
        <button className="action-btn" onClick={onShare} title="Share events">
          <span className="action-icon">📤</span>
          <span className="action-label">Share</span>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
