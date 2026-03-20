import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const value = e.target.value;
    // Giới hạn độ dài để tránh DoS (backend cũng validate)
    if (value.length <= 100) {
      setSearchQuery(value);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    const trimmedQuery = searchQuery.trim();
    
    if (!trimmedQuery) {
      return;
    }

    // Encode URL để tránh injection (backend sẽ validate và sanitize)
    const encodedQuery = encodeURIComponent(trimmedQuery);
    navigate(`/search?q=${encodedQuery}`);
    setSearchQuery("");
    setIsFocused(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(e);
    }
  };

  // Click outside để đóng search bar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="search-bar-container" ref={searchInputRef}>
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          className={`search-input ${isFocused ? "focused" : ""}`}
          placeholder="Tìm kiếm quần áo..."
          value={searchQuery}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          maxLength={100}
          autoComplete="off"
        />
        <button type="submit" className="search-button" aria-label="Search">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
        </button>
      </form>
    </div>
  );
};

export default SearchBar;

