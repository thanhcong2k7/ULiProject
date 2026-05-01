// Initial State configurations
const appState = {
    settings: {
        showTitle: true,
        firstDay: 'Mon',
        visibleDays:['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        showDates: true,
        clockType: '24', // '12' or '24'
        lineSpacing: 60, // minutes
        startHour: 8,
        endHour: 17,
        autoColor: true,
        showTime: true,
        stretch: true,
        centerText: false
    },
    events: [],
    colors:['#c3cbce', '#f8d7da', '#d1ecf1', '#d4edda', '#fff3cd', '#e2e3e5']
};

const allDays =['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// --- Utility functions ---

// Format hour string based on clock type
function formatTimeLabel(hour) {
    if (appState.settings.clockType === '24') {
        return (hour < 10 ? '0' : '') + hour + ':00';
    } else {
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h = hour % 12 || 12;
        return (h < 10 ? '0' : '') + h + ':00 ' + ampm;
    }
}

// Convert "HH:MM" to total minutes from 00:00
function timeToMinutes(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
}

// Format "HH:MM" for event display based on 12/24 hour settings
function formatEventTime(timeStr) {
    if (appState.settings.clockType === '24') return timeStr;
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour < 10 ? '0' : ''}${hour}:${m < 10 ? '0' : ''}${m} ${ampm}`;
}

// --- Initialization and Rendering ---

function initApp() {
    setupToggleListeners();
    renderGrid();
    renderEvents();
}

// Render the underlying timetable layout based on settings
function renderGrid() {
    const s = appState.settings;
    
    // Sort and filter visible days
    let orderedDays = [...allDays];
    if (s.firstDay === 'Sun') {
        orderedDays.unshift(orderedDays.pop()); // Move Sun to start
    }
    const daysToRender = orderedDays.filter(d => s.visibleDays.includes(d));

    // Render Headers
    const daysHeader = document.getElementById('days-header');
    daysHeader.innerHTML = '';
    daysToRender.forEach(d => {
        const div = document.createElement('div');
        div.className = 'day-header';
        div.innerText = d;
        daysHeader.appendChild(div);
    });

    // Render Time Column
    const timeCol = document.getElementById('time-col');
    timeCol.innerHTML = '';
    for (let h = s.startHour; h <= s.endHour; h++) {
        const div = document.createElement('div');
        div.className = 'time-slot';
        div.innerText = formatTimeLabel(h);
        timeCol.appendChild(div);
    }

    // Render Grid Lines
    const gridLines = document.getElementById('grid-lines');
    gridLines.innerHTML = '';
    const totalMinutes = (s.endHour - s.startHour + 1) * 60;
    
    // Calculate horizontal lines based on lineSpacing (15, 30, 60 mins)
    for (let m = 0; m <= totalMinutes; m += s.lineSpacing) {
        const line = document.createElement('div');
        line.className = 'grid-line';
        line.style.top = `${(m / totalMinutes) * 100}%`;
        gridLines.appendChild(line);
    }

    // Render Day Columns
    const daysBody = document.getElementById('days-body');
    // Keep grid-lines element, remove other day-columns
    Array.from(daysBody.children).forEach(child => {
        if(child.id !== 'grid-lines') daysBody.removeChild(child);
    });

    daysToRender.forEach(d => {
        const col = document.createElement('div');
        col.className = 'day-column';
        col.dataset.day = d;
        daysBody.appendChild(col);
    });
}

// Render active events into the grid
function renderEvents() {
    const s = appState.settings;
    const gridStartMin = s.startHour * 60;
    const gridEndMin = (s.endHour + 1) * 60;
    const totalGridMins = gridEndMin - gridStartMin;

    // Clear existing events
    document.querySelectorAll('.event-block').forEach(e => e.remove());

    appState.events.forEach((ev, index) => {
        // Compute position percentage
        const startMin = timeToMinutes(ev.startTime);
        const endMin = timeToMinutes(ev.endTime);

        // Skip if event is entirely outside grid range
        if (endMin <= gridStartMin || startMin >= gridEndMin) return;

        // Clip times to grid bounds
        const renderStart = Math.max(startMin, gridStartMin);
        const renderEnd = Math.min(endMin, gridEndMin);

        const topPercent = ((renderStart - gridStartMin) / totalGridMins) * 100;
        const heightPercent = ((renderEnd - renderStart) / totalGridMins) * 100;

        ev.days.forEach(day => {
            // Find column
            const col = document.querySelector(`.day-column[data-day="${day}"]`);
            if (!col) return; // Skip if day is hidden

            const el = document.createElement('div');
            el.className = 'event-block';
            el.style.top = `${topPercent}%`;
            el.style.height = `${heightPercent}%`;

            if (s.autoColor) {
                el.style.backgroundColor = appState.colors[index % appState.colors.length];
            }

            if (s.centerText) el.classList.add('center-text');

            let contentHTML = '';
            if (s.showTitle) {
                contentHTML += `<div class="event-title">${ev.title || 'No Title'}</div>`;
            }
            if (s.showTime) {
                contentHTML += `<div class="event-time">${formatEventTime(ev.startTime)} - ${formatEventTime(ev.endTime)}</div>`;
            }

            el.innerHTML = contentHTML;
            col.appendChild(el);
        });
    });
}

// --- Modals and UI Interaction ---

function openModal(id) {
    document.getElementById('modal-overlay').classList.remove('hidden');
    document.getElementById(id).classList.remove('hidden');
    
    // Sync current settings to Settings modal toggles dynamically before showing
    if (id === 'modal-settings') {
        syncSettingsToUI();
    }
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    // Hide overlay only if no other modals are open
    const openModals = document.querySelectorAll('.modal:not(.hidden)');
    if (openModals.length === 0) {
        document.getElementById('modal-overlay').classList.add('hidden');
    }
}

function switchTab(modalKey, tabKey) {
    // Update tab buttons
    const modalEl = document.getElementById(`modal-${modalKey}`);
    const tabBtns = modalEl.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // Update tab contents
    const tabContents = modalEl.querySelectorAll('.tab-content');
    tabContents.forEach(tc => tc.classList.add('hidden'));
    document.getElementById(`tab-${tabKey}`).classList.remove('hidden');
}

// Set up UI toggle behavior (single vs multi select)
function setupToggleListeners() {
    const toggles = document.querySelectorAll('.multi-toggle .toggle-btn');
    toggles.forEach(btn => {
        btn.addEventListener('click', function() {
            const parent = this.parentElement;
            if (parent.classList.contains('single-select')) {
                // Deselect others
                parent.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            } else {
                // Multi select toggle
                this.classList.toggle('active');
            }
        });
    });
}

function syncSettingsToUI() {
    const s = appState.settings;
    const setToggle = (id, val) => {
        const group = document.getElementById(id);
        group.querySelectorAll('.toggle-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.val === String(val));
        });
    };
    
    const setMultiToggle = (id, valsArray) => {
        const group = document.getElementById(id);
        group.querySelectorAll('.toggle-btn').forEach(b => {
            b.classList.toggle('active', valsArray.includes(b.dataset.val));
        });
    };

    setToggle('set-show-title', s.showTitle);
    setToggle('set-first-day', s.firstDay);
    setMultiToggle('set-visible-days', s.visibleDays);
    setToggle('set-show-dates', s.showDates);
    
    setToggle('set-clock-type', s.clockType);
    setToggle('set-line-spacing', s.lineSpacing);
    document.getElementById('set-start-hour').value = s.startHour;
    document.getElementById('set-end-hour').value = s.endHour;

    setToggle('set-auto-color', s.autoColor);
    setToggle('set-show-time', s.showTime);
    setToggle('set-stretch', s.stretch);
    setToggle('set-center', s.centerText);
}

// --- Data Handlers ---

function addEvent() {
    const title = document.getElementById('add-title').value;
    const startTime = document.getElementById('add-start-time').value;
    const endTime = document.getElementById('add-end-time').value;
    const desc = document.getElementById('add-desc').value;
    
    const dayBtns = document.getElementById('add-days').querySelectorAll('.toggle-btn.active');
    const days = Array.from(dayBtns).map(b => b.dataset.val);

    if (!startTime || !endTime || days.length === 0) {
        alert("Please select days, start time, and end time.");
        return;
    }

    appState.events.push({ title, days, startTime, endTime, desc });
    
    // Clear form
    document.getElementById('add-title').value = '';
    document.getElementById('add-desc').value = '';
    
    closeModal('modal-add');
    renderEvents();
}

function updateSettings() {
    const getVal = (id) => document.querySelector(`#${id} .toggle-btn.active`)?.dataset.val;
    const getMultiVal = (id) => Array.from(document.querySelectorAll(`#${id} .toggle-btn.active`)).map(b => b.dataset.val);

    appState.settings = {
        showTitle: getVal('set-show-title') === 'true',
        firstDay: getVal('set-first-day'),
        visibleDays: getMultiVal('set-visible-days'),
        showDates: getVal('set-show-dates') === 'true',
        
        clockType: getVal('set-clock-type'),
        lineSpacing: parseInt(getVal('set-line-spacing')),
        startHour: parseInt(document.getElementById('set-start-hour').value),
        endHour: parseInt(document.getElementById('set-end-hour').value),

        autoColor: getVal('set-auto-color') === 'true',
        showTime: getVal('set-show-time') === 'true',
        stretch: getVal('set-stretch') === 'true',
        centerText: getVal('set-center') === 'true'
    };

    closeModal('modal-settings');
    renderGrid();
    renderEvents();
}

function applyBackground(type) {
    if (type === 'color') {
        const color = document.getElementById('bg-color-picker').value;
        document.body.style.background = color;
    } else if (type === 'image') {
        const fileInput = document.getElementById('bg-image-upload');
        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.body.style.backgroundImage = `url('${e.target.result}')`;
                document.body.style.backgroundSize = 'cover';
                document.body.style.backgroundPosition = 'center';
            }
            reader.readAsDataURL(fileInput.files[0]);
        }
    }
    closeModal('modal-background');
}

function resetEvents() {
    if (confirm("Are you sure you want to clear all events?")) {
        appState.events = [];
        renderEvents();
    }
}
document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === this) {
        document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
        this.classList.add('hidden');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});