document.body.addEventListener("click", () => {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Navigation & Routing Logic
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.tool-section');
    const toolCards = document.querySelectorAll('.tool-card');

    function navigateTo(targetId) {
        // Update URL hash without triggering another hashchange if possible, 
        // but simple assignment is fine.
        window.location.hash = targetId;
        updateUI(targetId);
    }

    function updateUI(targetId) {
        // Default to home if not found
        if (!document.getElementById(targetId)) targetId = 'home';

        // Update Sections
        sections.forEach(s => {
            s.classList.remove('active');
            if (s.id === targetId) s.classList.add('active');
        });

        // Update Nav Links
        navLinks.forEach(l => {
            l.classList.remove('active');
            if (l.getAttribute('data-target') === targetId) {
                l.classList.add('active');
                // Update Theme
                const theme = l.getAttribute('data-theme') || 'default';
                document.body.setAttribute('data-theme', theme);
            }
        });
    }

    // Listen for Hash Changes
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1) || 'home';
        updateUI(hash);
    });

    // Initial Load
    const initialHash = window.location.hash.substring(1) || 'home';
    updateUI(initialHash);

    // Sidebar Clicks
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const targetId = link.getAttribute('data-target');
            navigateTo(targetId);
        });
    });

    // Dashboard Card Clicks
    toolCards.forEach(card => {
        card.addEventListener('click', () => {
            const targetId = card.getAttribute('data-target');
            navigateTo(targetId);
        });
    });

    // Helper: Format Time
    function formatTime(ms) {
        const date = new Date(ms);
        const m = date.getUTCHours() * 60 + date.getUTCMinutes();
        const s = date.getUTCSeconds();
        const msVal = Math.floor(date.getUTCMilliseconds() / 10);
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(msVal).padStart(2, '0')}`;
    }

    // Helper: Audio Beep
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playBeep(freq = 1000, duration = 0.1, type = 'sine') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = freq;
        osc.type = type;
        gain.gain.value = 0.1;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
        setTimeout(() => osc.stop(), duration * 1000);
    }

    // --- Stopwatch Logic ---
    let swStartTime = 0;
    let swElapsedTime = 0;
    let swInterval;
    const swDisplay = document.getElementById('sw-display');
    const swStartBtn = document.getElementById('sw-start');
    const swStopBtn = document.getElementById('sw-stop');
    const swResetBtn = document.getElementById('sw-reset');

    swStartBtn.addEventListener('click', () => {
        swStartTime = Date.now() - swElapsedTime;
        swInterval = setInterval(() => {
            swElapsedTime = Date.now() - swStartTime;
            swDisplay.textContent = formatTime(swElapsedTime);
        }, 10);
        swStartBtn.disabled = true;
        swStopBtn.disabled = false;
        swResetBtn.disabled = true;
    });

    swStopBtn.addEventListener('click', () => {
        clearInterval(swInterval);
        swStartBtn.disabled = false;
        swStopBtn.disabled = true;
        swResetBtn.disabled = false;
    });

    swResetBtn.addEventListener('click', () => {
        swElapsedTime = 0;
        swDisplay.textContent = "00:00.00";
        swResetBtn.disabled = true;
    });

    // --- Countdown Logic ---
    let cdInterval;
    let cdTotalSeconds = 0;
    const cdDisplay = document.getElementById('cd-display');
    const cdStartBtn = document.getElementById('cd-start');
    const cdStopBtn = document.getElementById('cd-stop');
    const cdResetBtn = document.getElementById('cd-reset');
    const cdInputs = {
        h: document.getElementById('cd-hours'),
        m: document.getElementById('cd-minutes'),
        s: document.getElementById('cd-seconds')
    };

    function formatCountdown(totalSec) {
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    cdStartBtn.addEventListener('click', () => {
        if (!cdInterval) {
            const h = parseInt(cdInputs.h.value) || 0;
            const m = parseInt(cdInputs.m.value) || 0;
            const s = parseInt(cdInputs.s.value) || 0;

            if (cdTotalSeconds === 0) {
                cdTotalSeconds = h * 3600 + m * 60 + s;
            }

            if (cdTotalSeconds > 0) {
                cdDisplay.textContent = formatCountdown(cdTotalSeconds);
                cdInterval = setInterval(() => {
                    cdTotalSeconds--;
                    cdDisplay.textContent = formatCountdown(cdTotalSeconds);
                    if (cdTotalSeconds <= 0) {
                        clearInterval(cdInterval);
                        cdInterval = null;
                        playBeep(800, 0.5, 'square');
                        alert("Time's up!");
                        cdStartBtn.disabled = false;
                        cdStopBtn.disabled = true;
                    }
                }, 1000);
                cdStartBtn.disabled = true;
                cdStopBtn.disabled = false;
            }
        }
    });

    cdStopBtn.addEventListener('click', () => {
        clearInterval(cdInterval);
        cdInterval = null;
        cdStartBtn.disabled = false;
        cdStopBtn.disabled = true;
    });

    cdResetBtn.addEventListener('click', () => {
        clearInterval(cdInterval);
        cdInterval = null;
        cdTotalSeconds = 0;
        cdDisplay.textContent = "00:00:00";
        cdInputs.h.value = '';
        cdInputs.m.value = '';
        cdInputs.s.value = '';
        cdStartBtn.disabled = false;
        cdStopBtn.disabled = true;
    });

    // Countdown Presets
    document.querySelectorAll('.btn-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            const seconds = parseInt(btn.getAttribute('data-time'));
            cdInputs.h.value = 0;
            cdInputs.m.value = Math.floor(seconds / 60);
            cdInputs.s.value = 0;
            cdTotalSeconds = seconds;
            cdDisplay.textContent = formatCountdown(cdTotalSeconds);
        });
    });

    // --- Split Lap Timer Logic ---
    let slStartTime = 0;
    let slElapsedTime = 0;
    let slInterval;
    let slLapCount = 0;
    const slDisplay = document.getElementById('sl-display');
    const slStartBtn = document.getElementById('sl-start');
    const slLapBtn = document.getElementById('sl-lap');
    const slStopBtn = document.getElementById('sl-stop');
    const slResetBtn = document.getElementById('sl-reset');
    const slLapsContainer = document.getElementById('sl-laps');

    slStartBtn.addEventListener('click', () => {
        slStartTime = Date.now() - slElapsedTime;
        slInterval = setInterval(() => {
            slElapsedTime = Date.now() - slStartTime;
            slDisplay.textContent = formatTime(slElapsedTime);
        }, 10);
        slStartBtn.disabled = true;
        slLapBtn.disabled = false;
        slStopBtn.disabled = false;
        slResetBtn.disabled = true;
    });

    slLapBtn.addEventListener('click', () => {
        slLapCount++;
        const lapTime = formatTime(slElapsedTime);
        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        lapItem.innerHTML = `<span>Lap ${slLapCount}</span><span>${lapTime}</span>`;
        slLapsContainer.prepend(lapItem);
    });

    slStopBtn.addEventListener('click', () => {
        clearInterval(slInterval);
        slStartBtn.disabled = false;
        slLapBtn.disabled = true;
        slStopBtn.disabled = true;
        slResetBtn.disabled = false;
    });

    slResetBtn.addEventListener('click', () => {
        slElapsedTime = 0;
        slLapCount = 0;
        slDisplay.textContent = "00:00.00";
        slLapsContainer.innerHTML = '';
        slResetBtn.disabled = true;
    });

    // --- Interval Timer Logic ---
    let intInterval;
    let intWorkTime = 30;
    let intRestTime = 10;
    let intRounds = 5;
    let intCurrentRound = 1;
    let intIsWork = true;
    let intTimeLeft = 0;

    const intDisplay = document.getElementById('int-display');
    const intStatus = document.getElementById('int-status');
    const intStartBtn = document.getElementById('int-start');
    const intStopBtn = document.getElementById('int-stop');
    const intResetBtn = document.getElementById('int-reset');
    const intInputs = {
        work: document.getElementById('int-work'),
        rest: document.getElementById('int-rest'),
        rounds: document.getElementById('int-rounds')
    };

    function updateIntervalDisplay() {
        const m = Math.floor(intTimeLeft / 60);
        const s = intTimeLeft % 60;
        intDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    intStartBtn.addEventListener('click', () => {
        if (!intInterval) {
            if (intTimeLeft === 0 && intCurrentRound === 1 && intIsWork) {
                // Initial start
                intWorkTime = parseInt(intInputs.work.value) || 30;
                intRestTime = parseInt(intInputs.rest.value) || 10;
                intRounds = parseInt(intInputs.rounds.value) || 5;
                intTimeLeft = intWorkTime;
            }

            intStatus.textContent = intIsWork ? `Work - Round ${intCurrentRound}/${intRounds}` : `Rest - Round ${intCurrentRound}/${intRounds}`;
            intStatus.style.color = intIsWork ? 'var(--success-color)' : 'var(--accent-color)';

            intInterval = setInterval(() => {
                intTimeLeft--;
                updateIntervalDisplay();

                if (intTimeLeft < 0) {
                    playBeep(600, 0.3);
                    if (intIsWork) {
                        intIsWork = false;
                        intTimeLeft = intRestTime;
                        intStatus.textContent = `Rest - Round ${intCurrentRound}/${intRounds}`;
                        intStatus.style.color = 'var(--accent-color)';
                        // Visual Cue for Rest
                        document.body.setAttribute('data-theme', 'orange');
                    } else {
                        intIsWork = true;
                        intCurrentRound++;
                        if (intCurrentRound > intRounds) {
                            clearInterval(intInterval);
                            intInterval = null;
                            intStatus.textContent = "Finished!";
                            intStatus.style.color = 'white';
                            playBeep(800, 0.5, 'square');
                            intStartBtn.disabled = false;
                            intStopBtn.disabled = true;
                            return;
                        }
                        intTimeLeft = intWorkTime;
                        intStatus.textContent = `Work - Round ${intCurrentRound}/${intRounds}`;
                        intStatus.style.color = 'var(--success-color)';
                        // Visual Cue for Work
                        document.body.setAttribute('data-theme', 'green');
                    }
                    updateIntervalDisplay();
                }
            }, 1000);

            intStartBtn.disabled = true;
            intStopBtn.disabled = false;
        }
    });

    intStopBtn.addEventListener('click', () => {
        clearInterval(intInterval);
        intInterval = null;
        intStartBtn.disabled = false;
        intStopBtn.disabled = true;
    });

    intResetBtn.addEventListener('click', () => {
        clearInterval(intInterval);
        intInterval = null;
        intCurrentRound = 1;
        intIsWork = true;
        intTimeLeft = 0;
        intDisplay.textContent = "00:00";
        intStatus.textContent = "Ready";
        intStatus.style.color = 'white';
        intStartBtn.disabled = false;
        intStopBtn.disabled = true;
    });

    // --- Digital Clock Logic ---
    function updateClock() {
        const now = new Date();
        document.getElementById('clock-time').textContent = now.toLocaleTimeString('en-US', { hour12: false });
        document.getElementById('clock-date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Check alarms
        checkAlarms(now);
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- Alarm Clock Logic ---
    let alarms = JSON.parse(localStorage.getItem('alarms')) || [];

    const alarmHour = document.getElementById('alarm-hour');
    const alarmMinute = document.getElementById('alarm-minute');
    const alarmAmpm = document.getElementById('alarm-ampm');
    const alarmList = document.getElementById('alarm-list');
    const alarmSetBtn = document.getElementById('alarm-set');

    // Convert 12h → 24h
    function convertTo24(h, ampm) {
        h = parseInt(h);
        if (ampm === "PM" && h !== 12) return h + 12;
        if (ampm === "AM" && h === 12) return 0;
        return h;
}

alarmSetBtn.addEventListener('click', () => {
    const h = alarmHour.value;
    const m = alarmMinute.value;
    const ampm = alarmAmpm.value;

    if (!h || !m) return alert("Please enter a valid time.");

    const h24 = convertTo24(h, ampm);
    const timeFormatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    const storageFormat = `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

    alarms.push({ display: timeFormatted, time24: storageFormat });
    localStorage.setItem('alarms', JSON.stringify(alarms));
    renderAlarms();
});

function renderAlarms() {
    alarmList.innerHTML = "";
    
    alarms.forEach((a, i) => {
        const item = document.createElement("div");
        item.className = "alarm-item";

        item.innerHTML = `
            <span>${a.display}</span>
            <button class="btn danger" onclick="deleteAlarm(${i})">Delete</button>
        `;

        alarmList.appendChild(item);
    });
}

window.deleteAlarm = (i) => {
    alarms.splice(i, 1);
    localStorage.setItem('alarms', JSON.stringify(alarms));
    renderAlarms();
};

// Check alarms every second
function checkAlarms(now) {
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const current = `${h}:${m}`;

    alarms.forEach(a => {
        if (a.time24 === current && now.getSeconds() === 0) {
            playBeep(1000, 1);
            alert(`Alarm: ${a.display}`);
        }
    });
}

renderAlarms();

    // Initial render
    renderAlarms();

    window.removeAlarm = (index) => {
        alarms.splice(index, 1);
        renderAlarms();
    };

    function checkAlarms(now) {
        const currentTime = now.toTimeString().substring(0, 5);
        if (alarms.includes(currentTime) && now.getSeconds() === 0) {
            playBeep(1000, 1, 'sawtooth');
            alert(`Alarm for ${currentTime}!`);
        }
    }

    // --- Metronome Logic ---
    let metroInterval;
    let metroBpm = 60;
    let isMetroRunning = false;
    const metroSlider = document.getElementById('metro-slider');
    const metroVal = document.getElementById('metro-bpm-val');
    const metroStart = document.getElementById('metro-start');
    const metroStop = document.getElementById('metro-stop');
    const metroVisual = document.getElementById('metro-visual');

    function playClick() {
        playBeep(1000, 0.05);
        metroVisual.classList.add('active');
        setTimeout(() => metroVisual.classList.remove('active'), 100);
    }

    metroSlider.addEventListener('input', (e) => {
        metroBpm = e.target.value;
        metroVal.textContent = metroBpm;
        if (isMetroRunning) {
            clearInterval(metroInterval);
            metroInterval = setInterval(playClick, 60000 / metroBpm);
        }
    });

    metroStart.addEventListener('click', () => {
        isMetroRunning = true;
        playClick();
        metroInterval = setInterval(playClick, 60000 / metroBpm);
        metroStart.disabled = true;
        metroStop.disabled = false;
    });

    metroStop.addEventListener('click', () => {
        isMetroRunning = false;
        clearInterval(metroInterval);
        metroStart.disabled = false;
        metroStop.disabled = true;
    });

    // --- Chess Clock Logic ---
    let chessTime1 = 300; // 5 mins
    let chessTime2 = 300;
    let activePlayer = 1;
    let chessInterval;
    let isChessRunning = false;

    const chessTimer1 = document.getElementById('chess-timer-1');
    const chessTimer2 = document.getElementById('chess-timer-2');
    const chessSwitch = document.getElementById('chess-switch');
    const chessReset = document.getElementById('chess-reset');
    const chessInput = document.getElementById('chess-input');
    const chessIncInput = document.getElementById('chess-inc');
    const chessPresetSelect = document.getElementById('chess-preset');
    const customInputs = document.querySelectorAll('.custom-chess-input');
    let chessIncrement = 0;

    chessPresetSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'custom') {
            customInputs.forEach(el => el.style.display = 'flex');
        } else {
            customInputs.forEach(el => el.style.display = 'none');
            const [mins, inc] = val.split('|').map(Number);
            chessTime1 = mins * 60;
            chessTime2 = mins * 60;
            chessIncrement = inc;
            updateChessDisplay();
        }
    });

    function updateChessDisplay() {
        const m1 = Math.floor(chessTime1 / 60);
        const s1 = chessTime1 % 60;
        chessTimer1.textContent = `${String(m1).padStart(2, '0')}:${String(s1).padStart(2, '0')}`;

        const m2 = Math.floor(chessTime2 / 60);
        const s2 = chessTime2 % 60;
        chessTimer2.textContent = `${String(m2).padStart(2, '0')}:${String(s2).padStart(2, '0')}`;
    }

    chessSwitch.addEventListener('click', () => {
        if (!isChessRunning) {
            isChessRunning = true;
            chessInterval = setInterval(() => {
                if (activePlayer === 1) {
                    chessTime1--;
                    if (chessTime1 <= 0) clearInterval(chessInterval);
                } else {
                    chessTime2--;
                    if (chessTime2 <= 0) clearInterval(chessInterval);
                }
                updateChessDisplay();
            }, 1000);
        }

        // Apply Increment to the player who JUST finished their turn
        if (isChessRunning) {
            if (activePlayer === 1) {
                chessTime1 += chessIncrement;
            } else {
                chessTime2 += chessIncrement;
            }
            updateChessDisplay();
        }

        activePlayer = activePlayer === 1 ? 2 : 1;

        if (activePlayer === 1) {
            chessTimer1.classList.add('active-turn');
            chessTimer2.classList.remove('active-turn');
        } else {
            chessTimer2.classList.add('active-turn');
            chessTimer1.classList.remove('active-turn');
        }
    });

    chessReset.addEventListener('click', () => {
        clearInterval(chessInterval);
        isChessRunning = false;

        const val = chessPresetSelect.value;
        if (val === 'custom') {
            const mins = parseInt(chessInput.value) || 5;
            chessIncrement = parseInt(chessIncInput.value) || 0;
            chessTime1 = mins * 60;
            chessTime2 = mins * 60;
        } else {
            const [mins, inc] = val.split('|').map(Number);
            chessTime1 = mins * 60;
            chessTime2 = mins * 60;
            chessIncrement = inc;
        }

        activePlayer = 1;
        updateChessDisplay();
        chessTimer1.classList.add('active-turn');
        chessTimer2.classList.remove('active-turn');
    });

    updateChessDisplay();
});
