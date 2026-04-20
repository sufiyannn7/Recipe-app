import React, { useState, useEffect } from 'react';
import './App.css';
import RecipeCard from './components/RecipeCard';

function App() {
  const [query, setQuery] = useState('veg');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    // Load favorites from local storage
    const saved = localStorage.getItem('recipeFavorites');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [expandedId, setExpandedId] = useState(null);
  const [filterVegetarian, setFilterVegetarian] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    fetchRecipes(query);
  }, [query]);

  // Persist favorites whenever it changes
  useEffect(() => {
    localStorage.setItem('recipeFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const fetchRecipes = async (searchQuery) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${searchQuery}`);
      const data = await response.json();
      
      if (data.meals) {
        setRecipes(data.meals);
      } else {
        setRecipes([]);
      }
    } catch (err) {
      setError('Failed to fetch recipes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim() !== '') {
      setShowFavorites(false);
      setQuery(searchInput);
      setSearchInput('');
    }
  };

  const handleToggleFavorite = (recipe) => {
    setFavorites(prevFavorites => {
      const isFav = prevFavorites.some(fav => fav.idMeal === recipe.idMeal);
      if (isFav) {
        return prevFavorites.filter(fav => fav.idMeal !== recipe.idMeal);
      } else {
        return [...prevFavorites, recipe];
      }
    });
  };

  const handleToggleDetails = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  // Filter recipes based on vegetarian toggle
  const baseRecipes = showFavorites ? favorites : recipes;
  const displayedRecipes = baseRecipes.filter(recipe => {
    if (!filterVegetarian) return true;
    // Check if category matches Vegetarian or Vegan
    return recipe.strCategory === 'Vegetarian' || recipe.strCategory === 'Vegan';
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            🍲 <span>Recipe Finder</span>
          </div>
          
          <form className="search-form" onSubmit={handleSearchSubmit}>
            <input 
              type="text" 
              className="search-input"
              placeholder="Search by ingredient or name (e.g., Veg, Chicken)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="search-btn">Find</button>
          </form>
        </div>
      </header>

      <div className="controls-bar">
        <label className="filter-toggle" aria-label="Toggle Vegetarian Only">
          <input 
            type="checkbox" 
            checked={filterVegetarian}
            onChange={(e) => setFilterVegetarian(e.target.checked)}
          />
          <div className="toggle-switch"></div>
          <span>Vegetarian Only</span>
        </label>
        
        <div className="stats">
          <button 
            className={`view-favorites-btn ${showFavorites ? 'active' : ''}`}
            onClick={() => setShowFavorites(!showFavorites)}
          >
            {showFavorites ? 'Show All' : 'View Favorites'}
          </button>
          <div className="favorites-count">
            ❤️ <strong>{favorites.length}</strong> {favorites.length === 1 ? 'Favorite' : 'Favorites'}
          </div>
        </div>
      </div>

      <main>
        {loading && (
          <div className="status-message">
            <div className="spinner"></div>
            <h3>Finding delicious recipes...</h3>
          </div>
        )}

        {error && !loading && (
          <div className="status-message">
            <div className="status-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && displayedRecipes.length === 0 && (
          <div className="status-message">
            <div className="status-icon">{showFavorites ? '❤️' : '🍳'}</div>
            <h3>{showFavorites ? 'No favorites yet' : 'No recipes found'}</h3>
            <p>
              {showFavorites
                ? "Start adding some recipes to your favorites!"
                : filterVegetarian 
                  ? "We couldn't find any vegetarian recipes for that search." 
                  : "Try searching for a different ingredient or meal name."}
            </p>
          </div>
        )}

        {!loading && !error && displayedRecipes.length > 0 && (
          <div className="recipe-grid">
            {displayedRecipes.map(recipe => (
              <RecipeCard 
                key={recipe.idMeal}
                recipe={recipe}
                isFavorite={favorites.some(fav => fav.idMeal === recipe.idMeal)}
                onToggleFavorite={handleToggleFavorite}
                isExpanded={expandedId === recipe.idMeal}
                onToggleDetails={handleToggleDetails}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
