// ================= STATE MANAGEMENT =================
let subjects = JSON.parse(localStorage.getItem('attendanceData')) || [];
let drinks = JSON.parse(localStorage.getItem('caffeineData')) || [];
let cafProfile = JSON.parse(localStorage.getItem('caffeineProfile')) || { smoker: false, meds: false, sick: false, sensitivity: 'normal' };

let editingId = null; 
let selectedHolidays = new Set(); 
const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function saveData() {
    localStorage.setItem('attendanceData', JSON.stringify(subjects));
    localStorage.setItem('caffeineData', JSON.stringify(drinks));
    localStorage.setItem('caffeineProfile', JSON.stringify(cafProfile));
}

// ================= RESET FUNCTIONS =================
function resetAttendance() {
    if(confirm("Delete ALL attendance data?")) {
        subjects = []; 
        saveData(); 
        renderSubjects(); 
        cancelEdit(); 
        renderImpact();
    }
}
function resetCaffeine() {
    if(confirm("Delete ALL caffeine history?")) {
        drinks = []; 
        saveData(); 
        updateCaffeine();
    }
}

// ================= UI HELPERS =================
function updateDateDisplay() {
    const now = new Date();
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    document.getElementById('dateDisplay').innerHTML = `<i class="fas fa-calendar-alt"></i> ${now.toLocaleDateString('en-US', options)}`;
}

function toggleModal(id, show) { 
    document.getElementById(id).style.display = show ? 'block' : 'none'; 
    if(id === 'surveyModal' && show) loadSurveyUI();
}
window.onclick = function(e) { 
    if (e.target.classList.contains('modal')) e.target.style.display = 'none';
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active-tab'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).classList.add('active-tab');
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => {
        if(btn.onclick.toString().includes(tabId)) btn.classList.add('active');
    });
    if(tabId === 'holiday') { initHolidayControls(); renderCalendar(); }
    if(tabId === 'stability') { renderStability(); }
}

// ================= BIOLOGICAL CALIBRATION =================
function loadSurveyUI() {
    document.getElementById('surSmoker').checked = cafProfile.smoker;
    document.getElementById('surMeds').checked = cafProfile.meds;
    document.getElementById('surSick').checked = cafProfile.sick;
    document.getElementById('surSens').value = cafProfile.sensitivity || 'normal';
}

function saveSurvey() {
    cafProfile.smoker = document.getElementById('surSmoker').checked;
    cafProfile.meds = document.getElementById('surMeds').checked;
    cafProfile.sick = document.getElementById('surSick').checked;
    cafProfile.sensitivity = document.getElementById('surSens').value;
    saveData();
    toggleModal('surveyModal', false); // Fix: Explicit ID
    document.getElementById('surveyModal').style.display = 'none';
    updateCaffeine(); 
}

function resetSurvey() {
    if(confirm("Reset biological profile to default?")) {
        cafProfile = { smoker: false, meds: false, sick: false, sensitivity: 'normal' };
        saveData();
        loadSurveyUI();
        updateCaffeine();
    }
}

function getHalfLife() {
    let h = 5.7; // Base
    if(cafProfile.smoker) h *= 0.5; 
    if(cafProfile.meds) h *= 2.0;   
    if(cafProfile.sick) h *= 1.3;
    if(cafProfile.sensitivity === 'high') h *= 1.5; 
    if(cafProfile.sensitivity === 'low') h *= 0.75; 
    return h;
}

function renderMetaTable() {
    const tbody = document.getElementById('metaTableBody');
    let html = `<tr><td>Base Half-Life</td><td>5.7 hours (Standard)</td></tr>`;
    if(cafProfile.smoker) html += `<tr><td>Smoker</td><td class="text-green">Accelerated (x0.5 duration)</td></tr>`;
    if(cafProfile.meds) html += `<tr><td>Medication</td><td class="text-red">Slowed significantly (x2.0 duration)</td></tr>`;
    if(cafProfile.sick) html += `<tr><td>Sickness</td><td class="text-red">Suppressed (x1.3 duration)</td></tr>`;
    if(cafProfile.sensitivity === 'high') html += `<tr><td>High Sensitivity</td><td class="text-red">Slow Metabolism (x1.5 duration)</td></tr>`;
    if(cafProfile.sensitivity === 'low') html += `<tr><td>Low Sensitivity</td><td class="text-green">Fast Metabolism (x0.75 duration)</td></tr>`;
    const totalH = getHalfLife().toFixed(1);
    html += `<tr style="font-weight:bold; color:white; border-top:1px solid #475569"><td>Effective Half-Life</td><td>${totalH} hours</td></tr>`;
    tbody.innerHTML = html;
    const isSickMode = cafProfile.sick || cafProfile.meds;
    document.getElementById('sickBanner').style.display = isSickMode ? 'flex' : 'none';
    document.getElementById('waterGoal').style.display = isSickMode ? 'block' : 'none';
}

// ================= HOLIDAY PLANNER LOGIC =================
function initHolidayControls() {
    const yearSelect = document.getElementById('calYear');
    if(yearSelect.options.length > 0) return;
    const currentYear = new Date().getFullYear();
    for(let i=0; i<3; i++) {
        const opt = document.createElement('option');
        opt.value = currentYear + i;
        opt.innerText = currentYear + i;
        yearSelect.appendChild(opt);
    }
    document.getElementById('calMonth').value = new Date().getMonth();
}

function renderCalendar() {
    const container = document.getElementById('calendarGrid');
    container.innerHTML = '';
    const month = parseInt(document.getElementById('calMonth').value);
    const year = parseInt(document.getElementById('calYear').value);
    const grid = document.createElement('div');
    grid.className = 'cal-grid';
    ["M","T","W","T","F","S","S"].forEach(d => {
        const el = document.createElement('div');
        el.className = 'cal-day-name';
        el.innerText = d;
        grid.appendChild(el);
    });
    const firstDay = new Date(year, month, 1).getDay(); 
    const offset = (firstDay + 6) % 7; 
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for(let i=0; i<offset; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-date empty';
        grid.appendChild(empty);
    }
    for(let i=1; i<=daysInMonth; i++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'cal-date';
        dayEl.innerText = i;
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
        dayEl.dataset.date = dateStr;
        if(selectedHolidays.has(dateStr)) dayEl.classList.add('selected');
        dayEl.onclick = () => toggleHoliday(dateStr, dayEl);
        grid.appendChild(dayEl);
    }
    container.appendChild(grid);
}

function toggleHoliday(dateStr, el) {
    if(selectedHolidays.has(dateStr)) {
        selectedHolidays.delete(dateStr);
        el.classList.remove('selected');
    } else {
        selectedHolidays.add(dateStr);
        el.classList.add('selected');
    }
    renderImpact();
}

function clearHolidays() {
    selectedHolidays.clear();
    renderCalendar(); 
    renderImpact();
}

function renderImpact() {
    const dangerContainer = document.getElementById('impactDanger');
    const safeContainer = document.getElementById('impactSafe');
    const emptyMsg = document.getElementById('impactEmpty');
    dangerContainer.innerHTML = '';
    safeContainer.innerHTML = '';
    if(selectedHolidays.size === 0) {
        emptyMsg.style.display = 'block';
        return;
    }
    emptyMsg.style.display = 'none';
    const sortedDates = Array.from(selectedHolidays).sort();
    const firstHolidayDate = new Date(sortedDates[0]);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    firstHolidayDate.setHours(0,0,0,0);
    tomorrow.setHours(0,0,0,0);
    const dangerHeader = document.createElement('div');
    dangerHeader.className = 'impact-header';
    dangerHeader.innerHTML = '<span class="text-red">⚠️ At Risk Subjects</span>';
    const safeHeader = document.createElement('div');
    safeHeader.className = 'impact-header';
    safeHeader.innerHTML = '<span class="text-green">✅ Safe Zone</span>';
    let hasDanger = false;
    let hasSafe = false;
    subjects.forEach(sub => {
        let missedClasses = 0;
        sortedDates.forEach(dateStr => {
            const dateObj = new Date(dateStr);
            const dayName = daysOfWeek[(dateObj.getDay() + 6) % 7]; 
            const classesThatDay = sub.schedule[dayName] || 0;
            missedClasses += classesThatDay;
        });
        let gainedClasses = 0;
        if (firstHolidayDate > tomorrow) {
            let tempDate = new Date(tomorrow);
            while(tempDate < firstHolidayDate) {
                const dayName = daysOfWeek[(tempDate.getDay() + 6) % 7];
                const count = sub.schedule[dayName] || 0;
                gainedClasses += count;
                tempDate.setDate(tempDate.getDate() + 1);
            }
        }
        const projectedTotal = sub.total + gainedClasses + missedClasses;
        const projectedAttended = sub.attended + gainedClasses; 
        const newPct = ((projectedAttended / projectedTotal) * 100);
        let safeBunks = Math.floor(projectedAttended - ((sub.target/100) * projectedTotal));
        const isSafe = newPct >= sub.target;
        const cardClass = isSafe ? 'safe' : 'danger';
        let detailText = '';
        if(isSafe) {
            detailText = `Safe Bunks Remaining: <strong>${safeBunks}</strong>`;
        } else {
            const needed = Math.ceil(((sub.target/100) * projectedTotal - projectedAttended) / (1 - (sub.target/100)));
            detailText = `Recovery Needed: <strong>${needed}</strong> extra classes`;
        }
        const div = document.createElement('div');
        div.className = `impact-card ${cardClass}`;
        div.innerHTML = `<h3>${sub.name}</h3><div style="font-size: 0.85rem; color: #94a3b8; margin-bottom:5px;">Gaining +${gainedClasses} classes before holiday starts</div><div class="impact-stats"><span>Projected: <strong>${newPct.toFixed(1)}%</strong></span><span>Missed in Holiday: ${missedClasses}</span></div><div style="margin-top:5px; font-size:0.9rem; color:#cbd5e1;">${detailText}</div>`;
        if(isSafe) {
            safeContainer.appendChild(div);
            hasSafe = true;
        } else {
            dangerContainer.appendChild(div);
            hasDanger = true;
        }
    });
    if(hasDanger) dangerContainer.prepend(dangerHeader);
    if(hasSafe) safeContainer.prepend(safeHeader);
}

// ================= ATTENDANCE LOGIC =================
function renderDayMatrix() {
    const container = document.getElementById('dayMatrix');
    container.innerHTML = ''; 
    daysOfWeek.forEach(day => {
        const div = document.createElement('div');
        div.className = 'day-row';
        div.innerHTML = `<div class="day-left"><input type="checkbox" id="check-${day}" onchange="toggleDay('${day}')"><label for="check-${day}">${day}</label></div><select id="select-${day}" class="class-select" disabled><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select>`;
        container.appendChild(div);
    });
}

function toggleDay(day) {
    const checkbox = document.getElementById(`check-${day}`);
    const dropdown = document.getElementById(`select-${day}`);
    dropdown.disabled = !checkbox.checked;
    if(!checkbox.checked) dropdown.value = "1";
}

function processSubject() {
    const name = document.getElementById('subjectName').value;
    const total = parseInt(document.getElementById('totalClasses').value);
    const attended = parseInt(document.getElementById('attendedClasses').value);
    const target = parseFloat(document.getElementById('targetPercentage').value) || 75;
    let schedule = {};
    let hasClasses = false;
    daysOfWeek.forEach(day => {
        const cb = document.getElementById(`check-${day}`);
        const dd = document.getElementById(`select-${day}`);
        schedule[day] = cb.checked ? parseInt(dd.value) : 0;
        if(schedule[day] > 0) hasClasses = true;
    });
    if (!name || isNaN(total) || isNaN(attended)) return alert("Please fill all fields.");
    if (!hasClasses) return alert("Select at least one class day in the schedule.");
    if (editingId !== null) {
        const index = subjects.findIndex(s => s.id === editingId);
        if(index !== -1) subjects[index] = { id: editingId, name, total, attended, schedule, target };
        cancelEdit(); 
    } else {
        subjects.push({ id: Date.now(), name, total, attended, schedule, target });
        document.getElementById('subjectName').value = '';
        document.getElementById('totalClasses').value = '';
        document.getElementById('attendedClasses').value = '';
        renderDayMatrix(); 
    }
    saveData();
    renderSubjects();
}

function editSubject(id) {
    const sub = subjects.find(s => s.id === id);
    if(!sub) return;
    document.getElementById('subjectName').value = sub.name;
    document.getElementById('totalClasses').value = sub.total;
    document.getElementById('attendedClasses').value = sub.attended;
    document.getElementById('targetPercentage').value = sub.target;
    daysOfWeek.forEach(day => {
        const cb = document.getElementById(`check-${day}`);
        const dd = document.getElementById(`select-${day}`);
        const count = sub.schedule[day] || 0;
        cb.checked = count > 0;
        dd.value = count > 0 ? count : 1;
        dd.disabled = count === 0;
    });
    editingId = id;
    document.getElementById('formTitle').innerText = "Edit Subject Strategy";
    document.getElementById('mainBtn').innerText = "Update Tracker";
    document.getElementById('cancelBtn').style.display = "block";
    document.getElementById('inputCard').scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    editingId = null;
    document.getElementById('subjectName').value = '';
    document.getElementById('totalClasses').value = '';
    document.getElementById('attendedClasses').value = '';
    document.getElementById('targetPercentage').value = '75';
    renderDayMatrix();
    document.getElementById('formTitle').innerText = "Add Subject Strategy";
    document.getElementById('mainBtn').innerText = "Add Tracker";
    document.getElementById('cancelBtn').style.display = "none";
}

function deleteSubject(id) {
    if(confirm("Delete this subject?")) {
        subjects = subjects.filter(s => s.id !== id);
        if(editingId === id) cancelEdit();
        saveData();
        renderSubjects();
    }
}

function renderSubjects() {
    const grid = document.getElementById('subjectGrid');
    grid.innerHTML = '';
    const now = new Date();
    const jsDay = now.getDay();
    const currentDayIndex = (jsDay + 6) % 7; 
    subjects.forEach(sub => {
        const pct = ((sub.attended / sub.total) * 100).toFixed(1);
        const isSafe = pct >= sub.target;
        const color = isSafe ? 'bg-green' : 'bg-red';
        const textColor = isSafe ? 'text-green' : 'text-red';
        let statusMsg = '', predictionMsg = '';
        if (isSafe) {
            const safeBunks = Math.floor((100 * sub.attended - sub.target * sub.total) / sub.target);
            statusMsg = `<span class="${textColor}">Safe to Bunk: <strong>${safeBunks}</strong> classes</span>`;
            predictionMsg = `<i class="fas fa-smile text-green"></i> Safe zone.`;
        } else {
            let needed = Math.ceil((sub.target * sub.total - 100 * sub.attended) / (100 - sub.target));
            statusMsg = `<span class="${textColor}">Attend next <strong>${needed}</strong> classes</span>`;
            let simIndex = (currentDayIndex + 1) % 7; 
            let daysPassed = 1; 
            let classesFound = 0;
            let safety = 0;
            while(classesFound < needed && safety < 365) {
                const dayName = daysOfWeek[simIndex];
                const classesThatDay = sub.schedule[dayName] || 0;
                if (classesThatDay > 0) classesFound += Math.min(needed - classesFound, classesThatDay);
                if(classesFound < needed) {
                    daysPassed++;
                    simIndex = (simIndex + 1) % 7;
                    safety++;
                }
            }
            const recoverDate = new Date();
            recoverDate.setDate(recoverDate.getDate() + daysPassed);
            const dateStr = recoverDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday:'short' });
            predictionMsg = safety >= 365 ? `<i class="fas fa-exclamation-triangle text-red"></i> Check schedule.` : `<i class="fas fa-calendar-check text-warning"></i> Recover by <strong>${dateStr}</strong> (Starts tmrw).`;
        }
        const card = document.createElement('div');
        card.className = 'card subject-card';
        card.innerHTML = `<h3>${sub.name} <div><button class="icon-btn" onclick="editSubject(${sub.id})"><i class="fas fa-pencil-alt"></i></button><button class="icon-btn delete" onclick="deleteSubject(${sub.id})"><i class="fas fa-trash"></i></button></div></h3><div style="display:flex; justify-content:space-between; margin-bottom:5px;"><span style="color:#94a3b8; font-size:0.9rem;">Target: ${sub.target}%</span><span class="${textColor}" style="font-weight:bold;">${pct}%</span></div><div class="progress-bar"><div class="progress-fill ${color}" style="width: ${Math.min(pct, 100)}%"></div></div><div style="margin-top:10px;">${statusMsg}</div><div class="prediction-box">${predictionMsg}</div>`;
        grid.appendChild(card);
    });
}

// ================= CAFFEINE LOGIC =================
let caffeineChart;

function addDrink(mg, name, ml) {
    drinks.push({ id: Date.now(), name, amount: mg, volume: ml, time: new Date().toISOString() });
    saveData(); 
    updateCaffeine();
}

function addCustomDrink() {
    const name = document.getElementById('custDrinkName').value || "Custom";
    const ml = parseFloat(document.getElementById('custDrinkMl').value);
    const pct = parseFloat(document.getElementById('custDrinkPct').value);
    if(isNaN(ml) || ml <= 0 || isNaN(pct) || pct < 0) return alert("Enter valid Volume and Concentration.");
    const mg = ml * pct * 10;
    addDrink(mg, name, ml);
    document.getElementById('custDrinkName').value = '';
    document.getElementById('custDrinkMl').value = '';
    document.getElementById('custDrinkPct').value = '';
}

function removeDrink(id) {
    drinks = drinks.filter(d => d.id !== id);
    saveData();
    updateCaffeine();
}

async function updateCaffeine() {
    renderMetaTable(); 
    
    // 1. Render the History List (Visuals still happen in JS)
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    
    // We calculate "visual" percentage for the list items locally just for UI speed,
    // but the heavy lifting for the graph/total comes from Python.
    const now = new Date();
    // Temporary local half-life for list visual only
    let hl_temp = 5.7; 
    if(cafProfile.smoker) hl_temp *= 0.5;
    if(cafProfile.meds) hl_temp *= 2.0;
    
    drinks.slice().reverse().forEach(d => {
        const drinkTime = new Date(d.time);
        const hoursElapsed = (now - drinkTime) / 36e5;
        const remaining = d.amount * Math.pow(0.5, hoursElapsed / hl_temp);
        const pct = Math.max(0, Math.round((remaining / d.amount) * 100));

        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div class="history-left">
                <strong style="color:white;">${d.name}</strong>
                <small style="color:#64748b">${drinkTime.getHours()}:${String(drinkTime.getMinutes()).padStart(2,'0')} • ${d.volume ? d.volume + 'ml' : 'Vol N/A'}</small>
            </div>
            <div class="history-right">
                <div style="color:var(--primary); font-weight:bold;">${Math.round(remaining)} mg</div>
                <div style="font-size:0.8rem; color:#64748b;">${pct}% left</div>
            </div>
            <button class="delete-btn-small" onclick="removeDrink(${d.id})"><i class="fas fa-times"></i></button>
        `;
        list.appendChild(div);
    });

    // 2. FETCH CALCULATION FROM PYTHON
    try {
        const response = await fetch('http://127.0.0.1:5000/calculate_caffeine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ drinks: drinks, profile: cafProfile })
        });

        if (!response.ok) throw new Error("Python Offline");

        const data = await response.json();

        // 3. Update UI with Python Results
        document.getElementById('currentLevel').innerText = data.current_level + " mg";
        
        // Water Goal
        if(cafProfile.sick || cafProfile.meds) {
            document.getElementById('waterGoal').innerText = `💧 Water Goal: ${Math.round(data.current_level * 2.5)}ml`;
        }

        // Sleep Time
        const sleepEl = document.getElementById('sleepTime');
        if (data.current_level > 50) {
            sleepEl.innerHTML = `<span class="text-red">${data.sleep_msg}</span>`;
        } else {
            sleepEl.innerHTML = `<span class="text-green">Safe to sleep now</span>`;
        }

        // 4. Update Graph using Python Data
        if(caffeineChart) caffeineChart.destroy();
        const ctx = document.getElementById('caffeineChart').getContext('2d');
        caffeineChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.graph_labels, // Python calculated labels
                datasets: [{
                    label: 'Mg',
                    data: data.graph_data, // Python calculated data
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59,130,246,0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

    } catch (error) {
        console.warn("Using Fallback JS Math");
        // Fallback to the old local JS function if Python is off
        updateCaffeineFallback(); 
    }
}


function updateCaffeineFallback() {
    renderMetaTable(); 
    
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    let currentTotal = 0;
    const now = new Date();
    const halfLife = getHalfLife(); 

    drinks.slice().reverse().forEach(d => {
        const drinkTime = new Date(d.time);
        const hoursElapsed = (now - drinkTime) / 36e5;
        const remaining = d.amount * Math.pow(0.5, hoursElapsed / halfLife);
        const percentage = Math.max(0, Math.round((remaining / d.amount) * 100));
        
        currentTotal += remaining;

        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div class="history-left">
                <strong style="color:white;">${d.name}</strong>
                <small style="color:#64748b">${drinkTime.getHours()}:${String(drinkTime.getMinutes()).padStart(2,'0')} • ${d.volume ? d.volume + 'ml' : 'Vol N/A'}</small>
            </div>
            <div class="history-right">
                <div style="color:var(--primary); font-weight:bold;">${Math.round(remaining)} mg</div>
                <div style="font-size:0.8rem; color:#64748b;">${percentage}% left</div>
            </div>
            <button class="delete-btn-small" onclick="removeDrink(${d.id})"><i class="fas fa-times"></i></button>
        `;
        list.appendChild(div);
    });

    document.getElementById('currentLevel').innerText = Math.round(currentTotal) + " mg";
    
    if(cafProfile.sick || cafProfile.meds) {
        const waterNeeded = Math.round(currentTotal * 2.5);
        document.getElementById('waterGoal').innerText = `💧 Water Goal: ${waterNeeded}ml`;
    }

    const sleepEl = document.getElementById('sleepTime');
    if(currentTotal > 50) {
        const hoursWait = halfLife * Math.log2(currentTotal/50);
        const sleepDate = new Date(now.getTime() + hoursWait*36e5);
        sleepEl.innerHTML = `<span class="text-red">Sleep safe by ${sleepDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>`;
    } else {
        sleepEl.innerHTML = `<span class="text-green">Safe to sleep now</span>`;
    }

    updateGraph(currentTotal, halfLife);
}

function updateGraph(startLevel, halfLife) {
    const labels = [], data = [];
    let temp = startLevel;
    const now = new Date();
    
    for(let i=0; i<=12; i++) {
        labels.push(new Date(now.getTime() + i*36e5).getHours() + ":00");
        data.push(temp);
        temp *= Math.pow(0.5, 1/halfLife); 
    }
    
    if(caffeineChart) caffeineChart.destroy();
    
    const ctx = document.getElementById('caffeineChart').getContext('2d');
    caffeineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Mg',
                data: data,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
                y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// ================= STABILITY LOGIC (WITH FALLBACK) =================
async function renderStability() {
    // 1. Gather Data
    const currentCaf = parseInt(document.getElementById('currentLevel').innerText) || 0;
    const payload = { caffeine_level: currentCaf, subjects: subjects };

    try {
        // 2. Try Python Backend (localhost:5000)
        const response = await fetch('http://127.0.0.1:5000/calculate_stability', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Python Server Offline");
        const result = await response.json();
        
        // Update UI with Python Data
        updateStabilityUI(result.vector_a, result.vector_b, result.score);

    } catch (error) {
        console.warn("Python backend unreachable. Using Local Fallback logic.");
        
        // 3. Fallback: Local Calculation (The "Laxer" Logic)
        // Side A: Caffeine (Limit 500mg)
        const sideA = Math.min(100, (currentCaf / 500) * 100);

        // Side B: Attendance (3% multiplier for gap)
        let totalDeficit = 0;
        let count = 0;
        subjects.forEach(s => {
            const pct = (s.attended / s.total) * 100;
            if(pct < s.target) totalDeficit += (s.target - pct) * 3; 
            count++;
        });
        const sideB = Math.min(100, count > 0 ? (totalDeficit / count) : 0);
        
        // Score
        const finalScore = Math.min(100, Math.round(Math.sqrt(Math.pow(sideA, 2) + Math.pow(sideB, 2))));
        
        // Update UI
        updateStabilityUI(Math.round(sideA), Math.round(sideB), finalScore);
    }
}

function updateStabilityUI(sideA, sideB, finalScore) {
    document.getElementById('stabA').innerText = sideA;
    document.getElementById('stabB').innerText = sideB;
    document.getElementById('mathA').innerText = sideA;
    document.getElementById('mathB').innerText = sideB;
    document.getElementById('finalStabScore').innerText = finalScore + "%";

    // Colors & Diagnostics
    const circle = document.getElementById('scoreCircle');
    const status = document.getElementById('systemStatus');
    const box = document.getElementById('diagnosticBox');
    const title = document.getElementById('diagTitle');
    const text = document.getElementById('diagText');
    const tip = document.getElementById('diagTip');
    
    box.style.display = 'block';

    if(finalScore < 40) {
        circle.style.borderColor = "var(--success)";
        status.innerText = "SYSTEM STABLE";
        status.style.color = "var(--success)";
        box.style.borderLeftColor = "var(--success)";
        title.innerText = "Optimal Performance";
        title.style.color = "var(--success)";
        text.innerText = "Vectors are balanced. Low cortisol predicted.";
        tip.innerText = "Tip: Maintain current workflow.";
    } else if(finalScore < 75) {
        circle.style.borderColor = "var(--warning)";
        status.innerText = "SYSTEM UNSTABLE";
        status.style.color = "var(--warning)";
        box.style.borderLeftColor = "var(--warning)";
        title.innerText = "Warning Signs Detected";
        title.style.color = "var(--warning)";
        text.innerText = "Instability rising. Check caffeine intake or attendance.";
        tip.innerText = "Tip: Prioritize sleep tonight or attend next 2 classes.";
    } else {
        circle.style.borderColor = "var(--danger)";
        status.innerText = "CRITICAL FAILURE";
        status.style.color = "var(--danger)";
        box.style.borderLeftColor = "var(--danger)";
        title.innerText = "System Failure Imminent";
        title.style.color = "var(--danger)";
        text.innerText = "Extreme load. High risk of academic probation or crash.";
        tip.innerText = "Action: Stop caffeine immediately. Hydrate. Contact peers.";
    }
}

// ================= INIT =================
window.onload = function() {
    updateDateDisplay();
    renderDayMatrix(); 
    renderSubjects();
    updateCaffeine();
};