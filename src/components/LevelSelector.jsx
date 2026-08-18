import React from 'react';

export default function LevelSelector({ levels, currentLevel, onSelectLevel }) {
  return (
    <div className="level-selector" id="levelSelector">
      {levels.map(level => (
        <button
          key={level}
          className={`level-btn ${level === currentLevel ? 'active' : ''}`}
          onClick={() => onSelectLevel(level)}
        >
          {level}
        </button>
      ))}
    </div>
  );
}
