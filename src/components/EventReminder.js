import React, { useState, useEffect } from 'react';

const EventReminder = ({ events = [], interestedEvents = [] }) => {
  const [upcomingEvent, setUpcomingEvent] = useState(null);

  useEffect(() => {
    if (interestedEvents.length > 0) {
      const interested = events.filter(e => interestedEvents.includes(e.id));
      if (interested.length > 0) {
        setUpcomingEvent(interested[0]);
      }
    }
  }, [interestedEvents, events]);

  if (!upcomingEvent) return null;

  return (
    <div className="event-reminder">
      <div className="reminder-icon">🔔</div>
      <div className="reminder-content">
        <h4>Upcoming Event!</h4>
        <p className="reminder-title">{upcomingEvent.title}</p>
        <p className="reminder-date">📅 {upcomingEvent.date}</p>
        <p className="reminder-location">📍 {upcomingEvent.location}</p>
      </div>
    </div>
  );
};

export default EventReminder;
