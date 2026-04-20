import React from 'react';
import './RecipeCard.css';

const RecipeCard = ({ recipe, isFavorite, onToggleFavorite, isExpanded, onToggleDetails }) => {
  // Extract ingredients that are not empty string or null
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe[`strIngredient${i}`];
    const measure = recipe[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== '') {
      ingredients.push(`${measure ? measure + ' ' : ''}${ingredient}`);
    }
  }

  // Handle long instructions
  const instructions = recipe.strInstructions || '';
  const formattedInstructions = instructions.split('\r\n').filter(p => p.trim() !== '');

  return (
    <div className="recipe-card">
      <div className="card-image-wrapper">
        <img 
          src={recipe.strMealThumb} 
          alt={recipe.strMeal} 
          className="recipe-image"
          loading="lazy"
        />
        <div className="badge-tag">{recipe.strCategory}</div>
        <button 
          className={`favorite-btn ${isFavorite ? 'is-favorite' : ''}`}
          onClick={() => onToggleFavorite(recipe)}
          aria-label="Toggle Favorite"
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>
      
      <div className="card-content">
        <h3 className="recipe-title">{recipe.strMeal}</h3>
        <div className="recipe-meta">
          <span>{recipe.strArea} Origin</span>
        </div>
        
        <button 
          className={`details-btn ${isExpanded ? 'active' : ''}`}
          onClick={() => onToggleDetails(recipe.idMeal)}
        >
          {isExpanded ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {isExpanded && (
        <div className="recipe-details">
          <h4>Ingredients</h4>
          <ul className="ingredients-list">
            {ingredients.map((ing, idx) => (
              <li key={idx}>{ing}</li>
            ))}
          </ul>
          
          <h4>Instructions</h4>
          <div className="instructions">
            {formattedInstructions.map((para, idx) => (
              <p key={idx} style={{ marginBottom: '1rem' }}>{para}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeCard;
