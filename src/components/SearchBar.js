import React from 'react';

const SearchBar = ({ searchTerm, onSearchChange, onSort, sortBy, category, categories, onCategoryChange }) => {
  return (
    <div className="search-container">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search events by title or location..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
          aria-label="Search events"
        />
      </div>
      <div className="sort-wrapper">
        <label htmlFor="category-select">Category:</label>
        <select
          id="category-select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="sort-select"
          aria-label="Filter events by category"
        >
          {categories.map(item => (
            <option key={item} value={item}>
              {item === 'all' ? 'All' : item}
            </option>
          ))}
        </select>
      </div>

      <div className="sort-wrapper">
        <label htmlFor="sort-select">Sort by:</label>
        <select
          id="sort-select"
          value={sortBy}
          onChange={(e) => onSort(e.target.value)}
          className="sort-select"
          aria-label="Sort events"
        >
          <option value="date">Date</option>
          <option value="title">Title A-Z</option>
          <option value="location">Location</option>
          <option value="popular">Popular</option>
        </select>
      </div>
    </div>
  );
};

export default SearchBar;
