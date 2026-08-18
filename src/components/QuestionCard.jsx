import React, { useEffect, useRef } from 'react';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import DragDropArea from './DragDropArea';

export default function QuestionCard({ 
  questionText, 
  inputValue, 
  setInputValue, 
  isInputDisabled,
  hintVisible,
  hintText
}) {
  const { isRecording, error, toggleVoice, isSupported } = useSpeechRecognition((transcript) => {
    setInputValue(transcript);
  });

  const inputRef = useRef(null);

  useEffect(() => {
    if (!isInputDisabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isInputDisabled, questionText]);

  return (
    <div className="question-card">
      <div className="question-text">{questionText || "Loading questions..."}</div>
      
      <div className="input-area">
        <div className="input-wrapper">
          <input 
            type="text" 
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type the English translation here..." 
            autoComplete="off"
            disabled={isInputDisabled}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                // Handled globally or pass a callback
              }
            }}
          />
          {isSupported && (
            <button 
              className={`voice-btn ${isRecording ? 'recording' : ''}`} 
              title="Speak to type" 
              onClick={toggleVoice}
              disabled={isInputDisabled}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" y1="19" x2="12" y2="23"></line>
                <line x1="8" y1="23" x2="16" y2="23"></line>
              </svg>
            </button>
          )}
        </div>
        
        {hintVisible && (
          <div className="hint-box show">
            {hintText}
          </div>
        )}
      </div>
    </div>
  );
}
