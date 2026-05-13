import React, { useState } from 'react';
import EventCard from './EventCard';
import SearchBar from './SearchBar';
import EventModal from './EventModal';

const parseEventDate = (event) => {
  const dateText = event.date?.split(' - ')[0] || event.date;
  const parsed = new Date(dateText);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
};

const EventsList = ({
  events,
  loading,
  favorites,
  interestedEvents,
  onToggleFavorite,
  onInterested,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [category, setCategory] = useState('all');
  const [showTab, setShowTab] = useState('all'); // 'all', 'favorites', 'interested'

  const filterAndSort = () => {
    const query = searchTerm.toLowerCase();
    let filtered = events.filter(event => {
      const matchesSearch =
        event.title.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.category?.toLowerCase().includes(query);

      const matchesCategory = category === 'all' || event.category === category;
      return matchesSearch && matchesCategory;
    });

    if (showTab === 'favorites') {
      filtered = filtered.filter(e => favorites.includes(e.id));
    } else if (showTab === 'interested') {
      filtered = filtered.filter(e => interestedEvents.includes(e.id));
    }

    filtered.sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'location') {
        return a.location.localeCompare(b.location);
      } else if (sortBy === 'popular') {
        return (b.attendees || 0) - (a.attendees || 0);
      }
      return parseEventDate(a) - parseEventDate(b);
    });

    return filtered;
  };

  const filteredEvents = filterAndSort();
  const categories = ['all', ...Array.from(new Set(events.map(event => event.category).filter(Boolean)))];

  return (
    <div className="events-container">
      <div className="events-header">
        <h2>📅 Upcoming Events</h2>
      </div>

      <SearchBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSort={setSortBy}
        sortBy={sortBy}
        category={category}
        categories={categories}
        onCategoryChange={setCategory}
      />

      <div className="events-tabs">
        <button
          className={`tab ${showTab === 'all' ? 'active' : ''}`}
          onClick={() => setShowTab('all')}
        >
          All Events {events.length > 0 && `(${events.length})`}
        </button>
        <button
          className={`tab ${showTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setShowTab('favorites')}
        >
          ❤️ Favorites {favorites.length > 0 && `(${favorites.length})`}
        </button>
        <button
          className={`tab ${showTab === 'interested' ? 'active' : ''}`}
          onClick={() => setShowTab('interested')}
        >
          ✓ Interested {interestedEvents.length > 0 && `(${interestedEvents.length})`}
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-state">
          <p>📌 No events found. Try adjusting your search!</p>
        </div>
      ) : (
        <div className="event-grid">
          {filteredEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              onInterested={onInterested}
              isInterested={interestedEvents.includes(event.id)}
              isFavorite={favorites.includes(event.id)}
              onToggleFavorite={onToggleFavorite}
              onViewDetails={setSelectedEvent}
            />
          ))}
        </div>
      )}

      <EventModal
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onInterested={onInterested}
      />
    </div>
  );
};

export default EventsList;
