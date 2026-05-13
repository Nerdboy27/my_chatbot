import React from 'react';

const EventStats = ({ events = [], favorites = [], interestedEvents = [] }) => {
  const stats = [
    { label: 'Total Events', value: events.length, icon: '📅' },
    { label: 'Favorites', value: favorites.length, icon: '❤️' },
    { label: 'Interested', value: interestedEvents.length, icon: '✓' },
  ];

  return (
    <div className="event-stats">
      <h3>Quick Stats</h3>
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventStats;
