import React from 'react';

export default function Header({ 
  darkMode, toggleDarkMode, 
  shuffleEnabled, toggleShuffle, 
  delay, setDelay, 
  onImportJson, showResetBtn, onResetData 
}) {
  const handleJsonUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const customData = JSON.parse(e.target.result);
        if (typeof customData !== 'object' || Array.isArray(customData)) throw new Error('Invalid format');
        onImportJson(customData);
      } catch (err) {
        alert('Error: Invalid JSON format. Please use the specified format.');
        console.error(err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button className="shuffle-btn" onClick={toggleDarkMode} title="Toggle Dark Mode">
          {darkMode ? '☀️' : '🌙'}
        </button>
        <button 
          className={`shuffle-btn ${shuffleEnabled ? 'on' : ''}`} 
          onClick={toggleShuffle}
        >
          Shuffle: {shuffleEnabled ? 'ON' : 'OFF'}
        </button>
        <div className="control-pill">
          <span>Delay:</span>
          <input 
            type="range" 
            min="1" max="10" 
            value={delay} 
            onChange={(e) => setDelay(parseInt(e.target.value))} 
            style={{ width: '80px', cursor: 'pointer' }} 
          />
          <span>{delay}s</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <input 
          type="file" 
          id="jsonInput" 
          accept=".json" 
          style={{ display: 'none' }} 
          onChange={handleJsonUpload} 
        />
        <button 
          className="shuffle-btn" 
          onClick={() => document.getElementById('jsonInput').click()} 
          title="Upload JSON with format: { 'Level': [{q, options, answer, level}, ...] }"
        >
          Import JSON
        </button>
        {showResetBtn && (
          <button className="shuffle-btn" onClick={onResetData}>
            Reset to Default
          </button>
        )}
      </div>
    </div>
  );
}
