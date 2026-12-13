import { useEffect, useState } from "react";

const DEBOUNCE_DELAY_MS = 300;

const SearchBar = ({ searchValue = "", onSearchChange }) => {
  const [inputValue, setInputValue] = useState(searchValue);

  // Debounce search input: wait 300ms after the user stops typing before updating parent state
  useEffect(() => {
    const timerId = setTimeout(() => {
      onSearchChange(inputValue);
    }, DEBOUNCE_DELAY_MS);

    // Cancel pending timer if inputValue changes before 300ms or on unmount
    return () => clearTimeout(timerId);
  }, [inputValue, onSearchChange]);

  const handleClear = () => {
    setInputValue("");
    onSearchChange("");
  };

  return (
    <div className="search-bar">
      <input
        id="search-tasks"
        type="search"
        className="search-input"
        placeholder="Search tasks by title or subject..."
        aria-label="Search tasks by title or subject"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
      />
      {inputValue !== "" ? (
        <button
          type="button"
          className="clear-search-btn"
          onClick={handleClear}
        >
          Clear
        </button>
      ) : null}
    </div>
  );
};

export default SearchBar;
