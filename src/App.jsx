import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import LevelSelector from './components/LevelSelector';
import QuizStats from './components/QuizStats';
import QuestionCard from './components/QuestionCard';
import ActionButtons from './components/ActionButtons';
import defaultQuestions from './data/questions.json';

const STATE_KEY = 'learnEnglishQuizState';
const CUSTOM_DATA_KEY = 'learnEnglishCustomData';

function shuffleArray(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

function getSimilarity(s1, s2) {
  const normalize = (str) => str.toLowerCase()
    .replace(/'m/g, " am").replace(/'re/g, " are").replace(/'s/g, " is")
    .replace(/n't/g, " not").replace(/'ve/g, " have").replace(/'ll/g, " will")
    .replace(/[.,!?]/g, "").trim().split(/\s+/);
  
  const words1 = normalize(s1);
  const words2 = normalize(s2);
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  if (set1.size + set2.size === 0) return 0;
  return (2 * intersection.size) / (set1.size + set2.size);
}

async function checkGrammar(text) {
  try {
    const response = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ text: text, language: 'en-US' })
    });
    const data = await response.json();
    // Filter out the uppercase sentence start rule
    return data.matches ? data.matches.filter(match => 
      match.rule.id !== 'UPPERCASE_SENTENCE_START' && 
      !match.message.toLowerCase().includes('uppercase letter')
    ) : [];
  } catch (error) {
    return null;
  }
}

export default function App() {
  const [allData, setAllData] = useState(defaultQuestions);
  const [currentLevel, setCurrentLevel] = useState('Easy');
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  
  const [isShuffleEnabled, setIsShuffleEnabled] = useState(true);
  const [nextQuestionDelay, setNextQuestionDelay] = useState(4);
  const [darkMode, setDarkMode] = useState(false);
  
  const [inputValue, setInputValue] = useState('');
  const [isInputDisabled, setIsInputDisabled] = useState(false);
  
  const [hintVisible, setHintVisible] = useState(false);
  const [hintText, setHintText] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackType, setFeedbackType] = useState(''); // 'correct' or 'incorrect'
  const [showNext, setShowNext] = useState(false);
  const [isFirstAttempt, setIsFirstAttempt] = useState(true);
  
  const [isFinished, setIsFinished] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // Initialize
  useEffect(() => {
    const customDataStr = localStorage.getItem(CUSTOM_DATA_KEY);
    let initialData = defaultQuestions;
    if (customDataStr) {
      try {
        initialData = JSON.parse(customDataStr);
        setAllData(initialData);
      } catch (e) {
        console.error(e);
      }
    }

    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) document.body.classList.add('dark-mode');

    const savedStateStr = localStorage.getItem(STATE_KEY);
    if (savedStateStr) {
      try {
        const state = JSON.parse(savedStateStr);
        setCurrentLevel(state.currentLevelName || Object.keys(initialData)[0]);
        setIsShuffleEnabled(state.isShuffleEnabled ?? true);
        setNextQuestionDelay(state.nextQuestionDelay || 4);
        setQuestions(state.questions || []);
        setCurrentQIndex(state.currentQ || 0);
        setScore(state.score || 0);
        
        if (state.currentQ >= (state.questions?.length || 0)) {
          setIsFinished(true);
        }
      } catch (e) {
        console.error(e);
        initLevel(Object.keys(initialData)[0], initialData, true);
      }
    } else {
      initLevel(Object.keys(initialData)[0], initialData, true);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (darkMode) document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
  }, [darkMode]);

  const saveState = useCallback((overrides = {}) => {
    const state = {
      currentLevelName: currentLevel,
      isShuffleEnabled,
      nextQuestionDelay,
      questions,
      currentQ: currentQIndex,
      score,
      ...overrides
    };
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  }, [currentLevel, isShuffleEnabled, nextQuestionDelay, questions, currentQIndex, score]);

  const initLevel = (levelName, data = allData, shuffle = isShuffleEnabled) => {
    const levelQuestions = data[levelName] || [];
    const newQuestions = shuffle ? shuffleArray(levelQuestions) : [...levelQuestions];
    setCurrentLevel(levelName);
    setQuestions(newQuestions);
    setCurrentQIndex(0);
    setScore(0);
    setIsFinished(false);
    resetUI();
    saveState({ currentLevelName: levelName, questions: newQuestions, currentQ: 0, score: 0 });
  };

  const resetUI = () => {
    setInputValue('');
    setIsInputDisabled(false);
    setHintVisible(false);
    setHintText('');
    setHintLevel(0);
    setIsFirstAttempt(true);
    setFeedbackMsg('');
    setShowNext(false);
    setIsChecking(false);
  };

  const handleSelectLevel = (level) => {
    initLevel(level);
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
  };

  const handleToggleShuffle = () => {
    const newShuffle = !isShuffleEnabled;
    setIsShuffleEnabled(newShuffle);
    initLevel(currentLevel, allData, newShuffle);
  };

  const handleDelayChange = (val) => {
    setNextQuestionDelay(val);
    saveState({ nextQuestionDelay: val });
  };

  const handleImportJson = (data) => {
    setAllData(data);
    localStorage.setItem(CUSTOM_DATA_KEY, JSON.stringify(data));
    initLevel(Object.keys(data)[0], data, isShuffleEnabled);
  };

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to reset to default questions?')) {
      localStorage.removeItem(CUSTOM_DATA_KEY);
      setAllData(defaultQuestions);
      initLevel(Object.keys(defaultQuestions)[0], defaultQuestions, isShuffleEnabled);
    }
  };

  const showHint = () => {
    const q = questions[currentQIndex];
    if (!q) return;
    const fullAnswer = q.options[q.answer];
    const words = fullAnswer.split(' ');
    
    const newHintLevel = hintLevel + 1;
    setHintLevel(newHintLevel);
    
    let text = '';
    if (newHintLevel === 1) {
      text = words.map(w => w[0] + '_'.repeat(w.length - 1)).join(' ');
    } else if (newHintLevel === 2) {
      text = words.map(w => w.slice(0, 2) + '_'.repeat(Math.max(0, w.length - 2))).join(' ');
    } else {
      text = fullAnswer;
    }
    
    setHintText(`Hint: ${text}`);
    setHintVisible(true);
  };

  const checkAnswer = async () => {
    if (showNext) return;
    const q = questions[currentQIndex];
    if (!q) return;
    
    const correctAnswerText = q.options[q.answer];
    
    const userTyped = inputValue.trim();
    if (!userTyped) return;

    setIsChecking(true);
      setFeedbackMsg('Checking grammar and translation...');
      setFeedbackType('show');
      
      const similarity = getSimilarity(userTyped, correctAnswerText);
      const grammarMatches = await checkGrammar(userTyped);
      
      setIsChecking(false);

      const isMeaningClose = similarity > 0.6;
      const isGrammarCorrect = grammarMatches && grammarMatches.length === 0;

      if (userTyped.toLowerCase().replace(/[.,!?]/g, "") === correctAnswerText.toLowerCase().replace(/[.,!?]/g, "")) {
        showSuccess(isFirstAttempt ? 'Perfect! Correct translation and grammar.' : 'Good! Now you can proceed.');
      } else if (isMeaningClose && isGrammarCorrect) {
        showSuccess('Great! Your sentence matches the meaning and the grammar is perfect.');
      } else if (isMeaningClose && grammarMatches) {
        const errorMsg = grammarMatches[0].message;
        setFeedbackMsg(`Meaning is correct, but there's a grammar error: "${errorMsg}"`);
        setFeedbackType('incorrect');
        setIsFirstAttempt(false);
      } else {
        setFeedbackMsg(
          <>
            <div style={{marginBottom: '8px'}}>That doesn't quite match the meaning of the Gujarati sentence.</div>
            <div style={{fontSize: '14px', opacity: 0.8}}>Expected: "{correctAnswerText}"</div>
          </>
        );
        setFeedbackType('incorrect');
        setIsFirstAttempt(false);
      }
  };

  const showSuccess = (message) => {
    setFeedbackMsg(message);
    setFeedbackType('correct');
    
    let newScore = score;
    if (isFirstAttempt) {
      newScore += 1;
      setScore(newScore);
    }
    
    setIsInputDisabled(true);
    setShowNext(true);
    
    saveState({ score: newScore, currentQ: currentQIndex });
    
    if (nextQuestionDelay > 0) {
      setTimeout(() => {
        handleNextQuestion();
      }, nextQuestionDelay * 1000);
    }
  };

  const handleNextQuestion = () => {
    const nextQ = currentQIndex + 1;
    if (nextQ < questions.length) {
      setCurrentQIndex(nextQ);
      resetUI();
      saveState({ currentQ: nextQ });
    } else {
      setIsFinished(true);
      saveState({ currentQ: nextQ });
    }
  };

  // Keyboard shortcut (Enter)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        if (showNext) {
          handleNextQuestion();
        } else {
          checkAnswer();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isReady) return null;

  return (
    <div className="container">
      <Header 
        darkMode={darkMode} toggleDarkMode={toggleDarkMode}
        shuffleEnabled={isShuffleEnabled} toggleShuffle={handleToggleShuffle}
        delay={nextQuestionDelay} setDelay={handleDelayChange}
        onImportJson={handleImportJson}
        showResetBtn={!!localStorage.getItem(CUSTOM_DATA_KEY)}
        onResetData={handleResetData}
      />

      {isFinished ? (
        <div style={{ textAlign: 'center', background: 'var(--card-bg, #fff)', padding: '40px', borderRadius: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '12px' }}>Practice Finished!</h2>
          <p style={{ fontSize: '20px', color: '#64748b' }}>Your final score is: <strong>{score} / {questions.length}</strong></p>
          <button className="primary-btn" style={{ marginTop: '20px' }} onClick={() => initLevel(currentLevel)}>Restart Level</button>
        </div>
      ) : (
        <>
          <LevelSelector 
            levels={Object.keys(allData)} 
            currentLevel={currentLevel} 
            onSelectLevel={handleSelectLevel} 
          />
          
          <QuizStats 
            currentQ={currentQIndex} 
            totalQ={questions.length} 
            score={score} 
            progressPercentage={(currentQIndex / questions.length) * 100} 
          />
          
          <div className="animate-fade">
            <QuestionCard 
              questionText={questions[currentQIndex]?.q}
              inputValue={inputValue}
              setInputValue={setInputValue}
              isInputDisabled={isInputDisabled}
              hintVisible={hintVisible}
              hintText={hintText}
            />
            <ActionButtons 
              onHint={showHint}
              onCheck={checkAnswer}
              onNext={handleNextQuestion}
              showNext={showNext}
              feedbackMsg={feedbackMsg}
              feedbackType={feedbackType}
              isChecking={isChecking}
              hintLevel={hintLevel}
            />
          </div>
        </>
      )}
    </div>
  );
}
