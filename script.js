// Language translations
const langText = {
    en: {
        title: "Pomodoro Timer",
        work: "Work",
        break: "Break",
        start: "Start",
        pause: "Pause",
        reset: "Reset",
        session: "Session"
    },
    bn: {
        title: "পোমোডোরো টাইমার",
        work: "কাজ",
        break: "বিরতি",
        start: "শুরু",
        pause: "থামান",
        reset: "রিসেট",
        session: "সেশন"
    }
};

// Timer configuration
let workDuration = 25 * 60;   // 25 minutes
let breakDuration = 5 * 60;   // 5 minutes
let longBreakDuration = 15 * 60; // 15 minutes
let currentDuration = workDuration;
let isWork = true;
let timerInterval = null;
let currentSession = 1;
let totalSessions = 4;
let currentLanguage = 'en';

// DOM Elements
const title = document.getElementById('title');
const modeLabel = document.getElementById('modeLabel');
const timeDisplay = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const languageSelect = document.getElementById('language');
const sessionCount = document.getElementById('sessionCount');

// Bell made with the Web Audio API, so the app needs no sound file or network
let audioContext = null;

function prepareBell() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext = audioContext || new AudioContextClass();
    audioContext.resume();
}

function playBell() {
    if (!audioContext) return;
    const start = audioContext.currentTime;
    [880, 1320].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const time = start + index * 0.25;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 1);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(time);
        oscillator.stop(time + 1);
    });
}

// Update UI text based on selected language
function updateLanguage() {
    currentLanguage = languageSelect.value;
    title.textContent = langText[currentLanguage].title;
    modeLabel.textContent = isWork ? langText[currentLanguage].work : langText[currentLanguage].break;
    startBtn.textContent = langText[currentLanguage].start;
    pauseBtn.textContent = langText[currentLanguage].pause;
    resetBtn.textContent = langText[currentLanguage].reset;
    sessionCount.textContent = `${langText[currentLanguage].session}: ${currentSession}/${totalSessions}`;
}

// Format time as MM:SS
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Update timer display
function updateDisplay() {
    timeDisplay.textContent = formatTime(currentDuration);
}

// Switch between work and break modes
function switchMode() {
    isWork = !isWork;
    modeLabel.textContent = isWork ? langText[currentLanguage].work : langText[currentLanguage].break;
    modeLabel.classList.toggle('break');
    
    if (isWork) {
        currentDuration = workDuration;
        currentSession++;
        if (currentSession > totalSessions) {
            currentSession = 1;
        }
        sessionCount.textContent = `${langText[currentLanguage].session}: ${currentSession}/${totalSessions}`;
    } else {
        currentDuration = currentSession === totalSessions ? longBreakDuration : breakDuration;
    }
    
    updateDisplay();
}

// Start timer
function startTimer() {
    if (timerInterval) return;

    prepareBell();

    // Count from the clock: browsers slow down intervals in background tabs
    const endTime = Date.now() + currentDuration * 1000;

    timerInterval = setInterval(() => {
        currentDuration = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        updateDisplay();
        
        if (currentDuration <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            playBell();
            switchMode();
        }
    }, 250);
}

// Pause timer
function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

// Reset timer
function resetTimer() {
    pauseTimer();
    isWork = true;
    currentSession = 1;
    currentDuration = workDuration;
    modeLabel.textContent = langText[currentLanguage].work;
    modeLabel.classList.remove('break');
    sessionCount.textContent = `${langText[currentLanguage].session}: ${currentSession}/${totalSessions}`;
    updateDisplay();
}

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
languageSelect.addEventListener('change', updateLanguage);

// Initialize
updateLanguage();
updateDisplay(); 