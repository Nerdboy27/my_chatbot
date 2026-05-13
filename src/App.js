import React, { useState, useEffect } from 'react';
import ChatBot from './components/ChatBot';
import EventsList from './components/EventsList';
import Calendar from './components/Calendar';
import EventStats from './components/EventStats';
import EventReminder from './components/EventReminder';
import QuickActions from './components/QuickActions';
import Notifications from './components/Notifications';
import './App.css';

// ---------- Helper: Fetch Events (Simulated API) ----------
const fetchEventsAPI = () => {
  // Simulating an API call to a neighborhood events endpoint
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          title: "🌳 Community Garden Planting",
          date: "May 20, 2026 - 9:00 AM",
          location: "Maple Park",
          category: "Volunteer",
          attendees: 18,
          description: "Help plant flowers and vegetables. Bring gloves!",
          details: "All ages welcome. Tools provided. Refreshments available. Sign up by May 18th.",
        },
        {
          id: 2,
          title: "🎨 Outdoor Movie Night",
          date: "May 25, 2026 - 7:30 PM",
          location: "Oak Street Playground",
          category: "Family",
          attendees: 42,
          description: "Showing 'Encanto'. Bring blankets and snacks.",
          details: "Free admission. Movie starts at dusk. Arrive early for good seating.",
        },
        {
          id: 3,
          title: "🧹 Neighborhood Clean-up",
          date: "June 2, 2026 - 8:00 AM",
          location: "Main Street & 5th Ave",
          category: "Volunteer",
          attendees: 27,
          description: "Gloves and bags provided. Coffee afterwards.",
          details: "Highly needed! Help us keep our neighborhood beautiful. Coffee & donuts for volunteers.",
        },
        {
          id: 4,
          title: "🚲 Bike Safety Workshop",
          date: "June 10, 2026 - 2:00 PM",
          location: "Community Center",
          category: "Workshop",
          attendees: 15,
          description: "Free helmet check and safety tips for kids.",
          details: "Expert instructors. Free helmets available. For ages 5-16. Parents welcome.",
        },
        {
          id: 5,
          title: "🍔 Summer BBQ & Block Party",
          date: "June 15, 2026 - 5:00 PM",
          location: "Central Plaza",
          category: "Social",
          attendees: 64,
          description: "Food, games, and community fun for all ages!",
          details: "Live music, activities for kids, potluck welcome. Bring your family and friends!",
        },
        {
          id: 6,
          title: "📚 Community Book Club",
          date: "June 20, 2026 - 6:30 PM",
          location: "Neighborhood Library",
          category: "Culture",
          attendees: 11,
          description: "Monthly meeting - June selection: 'The Midnight Library'",
          details: "New members welcome! Books provided. Coffee & snacks included.",
        },
      ]);
    }, 500);
  });
};

// ---------- Main App Component ----------
function App() {
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [interestedEvents, setInterestedEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showAddEventForm, setShowAddEventForm] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    category: 'Social',
    description: '',
    details: '',
  });
  const GEMINI_API_KEY = "your_api_key";  // Replace with your actual key

  useEffect(() => {
    // Fetch events
    fetchEventsAPI().then(data => {
      setEvents(data);
      setLoadingEvents(false);
    });
   }, []);

  const addNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleAddEvent = () => {
    setShowAddEventForm(true);
  };

  const handleSyncCalendar = () => {
    addNotification('📅 Calendar synced successfully!', 'success');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Neighborhood Events Planner',
        text: `Check out ${events.length} upcoming neighborhood events.`,
        url: window.location.href,
      }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(window.location.href);
    addNotification('📤 Page link copied to clipboard!', 'success');
  };

  const toggleFavorite = (eventId) => {
    setFavorites(prev =>
      prev.includes(eventId)
        ? prev.filter(id => id !== eventId)
        : [...prev, eventId]
    );
  };

  const markInterested = (eventId) => {
    setInterestedEvents(prev =>
      prev.includes(eventId) ? prev : [...prev, eventId]
    );
    addNotification('✓ Added to your interested list.', 'success');
  };

  const formatEventDate = () => {
    const parsedDate = new Date(`${newEvent.date}T${newEvent.time || '12:00'}`);
    if (Number.isNaN(parsedDate.getTime())) return '';
    return parsedDate.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).replace(' at ', ' - ');
  };

  const submitNewEvent = (event) => {
    event.preventDefault();
    const formattedDate = formatEventDate();
    if (!newEvent.title.trim() || !formattedDate || !newEvent.location.trim()) {
      addNotification('Please add a title, date, time, and location.', 'warning');
      return;
    }

    const createdEvent = {
      id: Date.now(),
      title: newEvent.title.trim(),
      date: formattedDate,
      location: newEvent.location.trim(),
      category: newEvent.category,
      attendees: 1,
      description: newEvent.description.trim() || 'Community event details will be shared soon.',
      details: newEvent.details.trim(),
    };

    setEvents(prev => [createdEvent, ...prev]);
    setInterestedEvents(prev => [...prev, createdEvent.id]);
    setNewEvent({
      title: '',
      date: '',
      time: '',
      location: '',
      category: 'Social',
      description: '',
      details: '',
    });
    setShowAddEventForm(false);
    addNotification('🎉 Event added and marked as interested!', 'success');
  };

  const pages = [
    { id: 'dashboard', label: 'Dashboard', icon: '✦' },
    { id: 'events', label: 'Events', icon: '📅' },
    { id: 'assistant', label: 'AI Assistant', icon: '🤖' },
    { id: 'community', label: 'Community', icon: '🏘️' },
  ];

  const renderPage = () => {
    if (activePage === 'events') {
      return (
        <div className="page-shell page-events">
          <section className="events-section">
            <EventsList
              events={events}
              loading={loadingEvents}
              favorites={favorites}
              interestedEvents={interestedEvents}
              onToggleFavorite={toggleFavorite}
              onInterested={markInterested}
            />
          </section>
          <aside className="sidebar-left">
            <div className="sidebar-content">
              <Calendar events={events} />
              <EventStats
                events={events}
                favorites={favorites}
                interestedEvents={interestedEvents}
              />
              <QuickActions
                onAddEvent={handleAddEvent}
                onSyncCalendar={handleSyncCalendar}
                onShare={handleShare}
              />
            </div>
          </aside>
        </div>
      );
    }

    if (activePage === 'assistant') {
      return (
        <div className="page-shell page-assistant">
          <section className="ai-hero-card">
            <div>
              <span className="page-kicker">AI co-planner</span>
              <h2>Ask the robot planner to design better neighborhood events.</h2>
              <p>Use voice input, quick prompts, and spoken replies to brainstorm ideas, checklists, promotion plans, and family-friendly activities.</p>
              <div className="ai-feature-strip">
                <span>Voice replies</span>
                <span>Planning prompts</span>
                <span>Offline fallback tips</span>
              </div>
            </div>
            <img className="robot-img robot-img-float" src="/assets/robot-assistant.svg" alt="Friendly robot event assistant" />
          </section>
          <aside className="chat-section assistant-chat">
            <EventReminder events={events} interestedEvents={interestedEvents} />
            <ChatBot apiKey={GEMINI_API_KEY} />
          </aside>
        </div>
      );
    }

    if (activePage === 'community') {
      return (
        <div className="page-shell page-community">
          <section className="community-visual-card">
            <div>
              <span className="page-kicker">Community board</span>
              <h2>Bring neighbors, volunteers, families, and organizers into one colorful plan.</h2>
              <p>Track what is coming up, who is interested, and which events need more attention before the big day.</p>
            </div>
            <img className="robot-img community-robot-img" src="/assets/robot-community.svg" alt="Robots planning community events on a map" />
          </section>
          <section className="feature-grid">
            <article className="feature-card">
              <span>01</span>
              <h3>Volunteer Missions</h3>
              <p>Use clean-up, gardening, and safety events to rally helpers with clear dates and locations.</p>
            </article>
            <article className="feature-card">
              <span>02</span>
              <h3>Family Moments</h3>
              <p>Highlight movie nights, workshops, and kid-friendly activities with bright, scannable cards.</p>
            </article>
            <article className="feature-card">
              <span>03</span>
              <h3>Smart Reminders</h3>
              <p>Interested events feed the reminder panel, so the site feels personal and useful.</p>
            </article>
          </section>
        </div>
      );
    }

    return (
      <div className="page-shell page-dashboard">
        <section className="dashboard-hero-card">
          <div className="dashboard-copy">
            <span className="page-kicker">Live neighborhood hub</span>
            <h2>Plan events with color, motion, robots, and a smarter community dashboard.</h2>
            <p>Jump between events, AI planning, and community insights. Favorites and interested events stay connected across every page.</p>
            <div className="dashboard-actions">
              <button className="btn btn-primary" onClick={() => setActivePage('events')}>Explore Events</button>
              <button className="btn btn-secondary" onClick={() => setActivePage('assistant')}>Talk to AI</button>
            </div>
          </div>
          <img className="robot-img dashboard-robot-img" src="/assets/robot-assistant.svg" alt="Robot assistant with event planning cards" />
        </section>
        <section className="dashboard-widgets">
          <Calendar events={events} />
          <EventStats events={events} favorites={favorites} interestedEvents={interestedEvents} />
          <QuickActions onAddEvent={handleAddEvent} onSyncCalendar={handleSyncCalendar} onShare={handleShare} />
        </section>
      </div>
    );
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="hero-scene" aria-hidden="true">
          <div className="scene-orbit">
            <span className="scene-tile tile-one"></span>
            <span className="scene-tile tile-two"></span>
            <span className="scene-tile tile-three"></span>
          </div>
          <div className="mini-neighborhood">
            <span className="mini-house house-one"></span>
            <span className="mini-house house-two"></span>
            <span className="mini-house house-three"></span>
            <span className="mini-tree tree-one"></span>
            <span className="mini-tree tree-two"></span>
          </div>
        </div>
        <div className="header-content">
          <h1 className="app-title">🏘️ Neighborhood Events Planner</h1>
          <p className="app-subtitle">Organize, discover, and chat with AI to bring your community together</p>
          <div className="hero-metrics" aria-label="Neighborhood event summary">
            <span>{events.length} events</span>
            <span>{interestedEvents.length} interested</span>
            <span>{favorites.length} favorites</span>
          </div>
          <nav className="page-nav" aria-label="Main pages">
            {pages.map(page => (
              <button
                key={page.id}
                className={`page-nav-btn ${activePage === page.id ? 'active' : ''}`}
                onClick={() => setActivePage(page.id)}
                type="button"
              >
                <span>{page.icon}</span>
                {page.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">
        <div className="container page-container" key={activePage}>
          {renderPage()}
        </div>
      </main>

      {/* Notifications Container */}
      <div className="notifications-container">
        {notifications.map(notif => (
          <Notifications
            key={notif.id}
            message={notif.message}
            type={notif.type}
            onClose={() => removeNotification(notif.id)}
          />
        ))}
      </div>

      {showAddEventForm && (
        <div className="modal-overlay" onClick={() => setShowAddEventForm(false)}>
          <form className="modal-content add-event-form" onSubmit={submitNewEvent} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setShowAddEventForm(false)} aria-label="Close modal">✕</button>
            <div className="modal-header">
              <h2>Add Neighborhood Event</h2>
            </div>
            <div className="modal-body form-grid">
              <label>
                Event title
                <input value={newEvent.title} onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))} required />
              </label>
              <label>
                Category
                <select value={newEvent.category} onChange={(e) => setNewEvent(prev => ({ ...prev, category: e.target.value }))}>
                  <option>Social</option>
                  <option>Volunteer</option>
                  <option>Workshop</option>
                  <option>Family</option>
                  <option>Culture</option>
                </select>
              </label>
              <label>
                Date
                <input type="date" value={newEvent.date} onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))} required />
              </label>
              <label>
                Time
                <input type="time" value={newEvent.time} onChange={(e) => setNewEvent(prev => ({ ...prev, time: e.target.value }))} required />
              </label>
              <label className="full-span">
                Location
                <input value={newEvent.location} onChange={(e) => setNewEvent(prev => ({ ...prev, location: e.target.value }))} required />
              </label>
              <label className="full-span">
                Short description
                <textarea value={newEvent.description} onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))} rows="3" />
              </label>
              <label className="full-span">
                Extra details
                <textarea value={newEvent.details} onChange={(e) => setNewEvent(prev => ({ ...prev, details: e.target.value }))} rows="3" />
              </label>
            </div>
            <div className="modal-footer">
              <button type="submit" className="btn btn-primary">Add Event</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddEventForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <footer className="app-footer">
        <p>© 2026 Neighborhood Planner | Built with ❤️ by Community</p>
      </footer>
    </div>
  );
}

export default App;
