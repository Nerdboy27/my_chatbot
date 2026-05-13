import React from 'react';

const EventModal = ({ event, isOpen, onClose, onInterested }) => {
  if (!isOpen || !event) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">✕</button>
        
        <div className="modal-header">
          <h2>{event.title}</h2>
        </div>

        <div className="modal-body">
          {event.category && (
            <div className="modal-section">
              <h3>🏷️ Category</h3>
              <p>{event.category} · {event.attendees || 0} neighbors interested</p>
            </div>
          )}

          <div className="modal-section">
            <h3>📅 Date & Time</h3>
            <p>{event.date}</p>
          </div>

          <div className="modal-section">
            <h3>📍 Location</h3>
            <p>{event.location}</p>
          </div>

          <div className="modal-section">
            <h3>📝 Description</h3>
            <p>{event.description}</p>
          </div>

          {event.details && (
            <div className="modal-section">
              <h3>ℹ️ Additional Info</h3>
              <p>{event.details}</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => {
            onInterested(event.id);
            onClose();
          }}>
            ✓ Mark as Interested
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventModal;
