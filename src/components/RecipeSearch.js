import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./RecipeSearch.css";

function RecipeSearch() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [showList, setShowList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  // Fetch API once
  const fetchRecipes = async () => {
    setLoading(true);
    const res = await axios.get("https://dummyjson.com/recipes");
    setRecipes(res.data.recipes);
    setFiltered(res.data.recipes);
    setLoading(false);
  };

  // Click outside close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowList(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  
  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const result = recipes.filter((r) =>
        r.name.toLowerCase().includes(value.toLowerCase())
      );
      setFiltered(result);
      setActiveIndex(-1);
    }, 300);
  };


  const handleKeyDown = (e) => {
    if (!showList) return;

    if (e.key === "ArrowDown") {
      setActiveIndex((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      setSearch(filtered[activeIndex].name);
      setShowList(false);
    }
  };
  const highlightText = (text, search) => {
  if (!search) return text;
  const parts = text.split(new RegExp(`(${search})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === search.toLowerCase() ? (
      <span key={i} style={{ color: "gray" }}>{part}</span>
    ) : (
      part
    )
  );
};


  return (
    <div className="container" ref={wrapperRef}>
      <h2 className="title">Recipe List</h2>

      <div className="inputWrapper">
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onFocus={() => {
            setShowList(true);
            if (!recipes.length) fetchRecipes();
          }}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          className="input"
        />

        

        <span className="searchIcon">🔍</span>
      </div>

      {showList && (
        <div className="dropdown">
          {loading && <p className="msg">Loading...</p>}

          {!loading && filtered.length === 0 && (
            <p className="msg">No recipes found</p>
          )}

          {filtered.map((recipe, index) => (
  <div
    key={recipe.id}
    className={`card ${index === activeIndex ? "active" : ""}`}
    onMouseEnter={() => setActiveIndex(index)}
    onClick={() => {
      setSearch(recipe.name);
      setShowList(false);
    }}
  >
    <img src={recipe.image} alt="" className="image" />
    <div>
      <strong>{highlightText(recipe.name, search)}</strong>
      <p className="meta">
        ⭐ {recipe.rating} • {recipe.cuisine}
      </p>
    </div>
  </div>
))}

        </div>
      )}
    </div>
  );
}

export default RecipeSearch;
