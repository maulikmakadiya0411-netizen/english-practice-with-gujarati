import React from 'react';

export default function QuizStats({ currentQ, totalQ, score, progressPercentage }) {
  return (
    <>
      <div className="stats">
        <span>Question {currentQ + 1} of {totalQ}</span>
        <span>Score: {score}</span>
      </div>
      
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
    </>
  );
}
