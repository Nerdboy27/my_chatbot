import React from 'react';

const EventCard = ({ event, onInterested, isInterested, isFavorite, onToggleFavorite, onViewDetails }) => {
  return (
    <div className="event-card">
      <div className="event-card-header">
        <h3 className="event-title">{event.title}</h3>
        <button
          className={`favorite-btn ${isFavorite ? 'favorited' : ''}`}
          onClick={() => onToggleFavorite(event.id)}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>

      <div className="event-meta-row">
        {event.category && <span className={`event-pill category-${event.category.toLowerCase()}`}>{event.category}</span>}
        <span className="event-pill muted">{event.attendees || 0} interested nearby</span>
      </div>

      <div className="event-details">
        <div className="event-info-item">
          <span className="info-icon">📆</span>
          <span>{event.date}</span>
        </div>
        <div className="event-info-item">
          <span className="info-icon">📍</span>
          <span>{event.location}</span>
        </div>
      </div>

      <p className="event-description">{event.description}</p>

      <div className="event-actions">
        <button
          className={`btn btn-primary ${isInterested ? 'btn-confirmed' : ''}`}
          onClick={() => onInterested(event.id)}
          disabled={isInterested}
        >
          {isInterested ? '✓ Interested' : '✓ Interested'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => onViewDetails(event)}
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default EventCard;
