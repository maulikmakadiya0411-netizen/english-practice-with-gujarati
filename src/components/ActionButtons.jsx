import React from 'react';

export default function ActionButtons({ 
  onHint, 
  onCheck, 
  onNext, 
  showNext, 
  feedbackMsg, 
  feedbackType,
  isChecking,
  hintLevel
}) {
  return (
    <>
      <div className="actions">
        <button 
          className="secondary-btn" 
          onClick={onHint} 
          disabled={hintLevel >= 3} 
          style={{ opacity: hintLevel >= 3 ? 0.5 : 1 }}
        >
          Get Hint
        </button>
        {!showNext ? (
          <button className="primary-btn" onClick={onCheck} disabled={isChecking}>
            {isChecking ? 'Checking...' : 'Check Answer'}
          </button>
        ) : (
          <button className="primary-btn" style={{ background: '#4f46e5' }} onClick={onNext}>Next Question</button>
        )}
      </div>

      {feedbackMsg && (
        <div className={`feedback show ${feedbackType}`}>
          {feedbackMsg}
        </div>
      )}
    </>
  );
}
