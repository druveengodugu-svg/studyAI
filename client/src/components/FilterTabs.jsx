const FILTER_OPTIONS = ["All", "Pending", "In-Progress", "Completed"];

const FilterTabs = ({ selectedFilter = "All", onFilterChange }) => {
  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
      {FILTER_OPTIONS.map((filterOption) => {
        const isActive = selectedFilter === filterOption;
        return (
          <button
            key={filterOption}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={isActive ? "filter-tab active" : "filter-tab"}
            onClick={() => onFilterChange(filterOption)}
          >
            {filterOption}
          </button>
        );
      })}
    </div>
  );
};

export default FilterTabs;
