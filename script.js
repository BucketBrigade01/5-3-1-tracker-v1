const lifts = ["ohp", "squat", "bench", "deadlift"];

const accessoriesMap = {
    ohp: ["dips", "chest-flys", "reverse-flys", "ohp-rows"],
    squat: ["split-squats", "back-extensions", "squat-lats"],
    bench: ["bench-rows", "lateral-raises", "close-grip"],
    deadlift: ["deadlift-lats", "shrugs", "leg-extensions", "leg-curls"]
};

/* =========================
   BURNOUT (11 CYCLES)
========================= */

const burnoutCycles = [
    { type: "volume", sets: 1, reps: "12", pct: 0.45 },
    { type: "intensity", sets: 1, reps: "6", pct: 0.75 },
    { type: "volume", sets: 1, reps: "11", pct: 0.50 },
    { type: "intensity", sets: 1, reps: "5", pct: 0.80 },
    { type: "volume", sets: 1, reps: "10", pct: 0.55 },
    { type: "intensity", sets: 1, reps: "4", pct: 0.85 },
    { type: "volume", sets: 1, reps: "9", pct: 0.60 },
    { type: "intensity", sets: 1, reps: "3", pct: 0.90 },
    { type: "volume", sets: 1, reps: "8", pct: 0.65 },
    { type: "intensity", sets: 1, reps: "2", pct: 0.95 },
    { type: "volume", sets: 1, reps: "7", pct: 0.70 }
];

/* =========================
   STATE (FIXED SAFE INIT)
========================= */

let state = JSON.parse(localStorage.getItem("531")) || {
    day: 0,
    week: 1,
    cycle: 1,
    tms: {},
    accessoryTMs: {},
    history: []
};

/* =========================
   HELPERS
========================= */

function round5(x) {
    return Math.round(x / 5) * 5;
}

function getVal(id) {
    return parseFloat(document.getElementById(id)?.value || 0);
}

function getPercent() {
    return parseFloat(document.getElementById("tm-percentage")?.value || 1);
}

/* =========================
   INPUT SAVE / LOAD
========================= */

function autoSaveInputs() {
    lifts.forEach(lift => {
        const val = getVal(lift);
        if (val > 0) state[lift] = val;
    });

    Object.values(accessoriesMap).flat().forEach(ex => {
        const val = getVal(ex);
        if (val > 0) state[ex] = val;
    });

    localStorage.setItem("531", JSON.stringify(state));
}

function loadInputs() {
    lifts.forEach(lift => {
        if (state[lift]) {
            const el = document.getElementById(lift);
            if (el) el.value = state[lift];
        }
    });

    Object.values(accessoriesMap).flat().forEach(ex => {
        if (state[ex]) {
            const el = document.getElementById(ex);
            if (el) el.value = state[ex];
        }
    });
}

/* =========================
   SAVE PROGRAM
========================= */

function saveProgram() {
    const percent = getPercent();

    lifts.forEach(lift => {
        const val = getVal(lift);
        if (val > 0) {
            state.tms[lift] = round5(val * percent);
        }
    });

    Object.values(accessoriesMap).flat().forEach(ex => {
        const val = getVal(ex);
        if (val > 0) {
            state.accessoryTMs[ex] = {
                tm: round5(val * percent)
            };
        }
    });

    localStorage.setItem("531", JSON.stringify(state));
    render();
}

/* =========================
   BURNOUT SELECTOR
========================= */

function getBurnoutCycle() {
    return burnoutCycles[(state.cycle - 1) % burnoutCycles.length];
}

/* =========================
   MAIN SETS
========================= */

function getMainSets(week, tm) {

    if (week === 1) return [
        { w: round5(tm * 0.65), r: "5" },
        { w: round5(tm * 0.75), r: "5" },
        { w: round5(tm * 0.85), r: "5+" }
    ];

    if (week === 2) return [
        { w: round5(tm * 0.70), r: "3" },
        { w: round5(tm * 0.80), r: "3" },
        { w: round5(tm * 0.90), r: "3+" }
    ];

    if (week === 3) return [
        { w: round5(tm * 0.75), r: "5" },
        { w: round5(tm * 0.85), r: "3" },
        { w: round5(tm * 0.95), r: "1+" }
    ];

    return [
        { w: round5(tm * 0.40), r: "5" },
        { w: round5(tm * 0.50), r: "5" },
        { w: round5(tm * 0.60), r: "5" }
    ];
}

/* =========================
   HISTORY SAVE
========================= */

function saveWorkoutToHistory(entry) {
    state.history.unshift(entry);
}

/* =========================
   COMPLETE WORKOUT
========================= */

function completeWorkout() {

    const lift = lifts[state.day % lifts.length];
    const tm = state.tms[lift];

    if (!tm) return;

    const mainSets = getMainSets(state.week, tm);

    const burnout = getBurnoutCycle();
    const burnoutWeight = round5(tm * burnout.pct);

    const accessories = accessoriesMap[lift].map(ex => {
        const data = state.accessoryTMs[ex] || { tm: 100 };
        return {
            name: ex,
            heavy: round5(data.tm * 0.70),
            light: round5(data.tm * 0.50)
        };
    });

    saveWorkoutToHistory({
        date: new Date().toLocaleString(),
        lift,
        week: state.week,
        cycle: state.cycle,
        mainSets,
        burnout,
        burnoutWeight,
        accessories
    });

    state.day++;

    if (state.day > 3) {
        state.day = 0;
        state.week++;

        if (state.week > 4) {
            state.week = 1;
            state.cycle++;

            Object.keys(state.tms).forEach(l => {
                if (l === "bench" || l === "ohp") {
                    state.tms[l] = round5(state.tms[l] + 5);
                }
                if (l === "squat" || l === "deadlift") {
                    state.tms[l] = round5(state.tms[l] + 10);
                }
            });
        }
    }

    localStorage.setItem("531", JSON.stringify(state));
    render();
}

/* =========================
   RENDER
========================= */

function renderWorkout() {

    const lift = lifts[state.day % lifts.length];
    const tm = state.tms[lift];

    if (!tm) return `<p>Enter training maxes first</p>`;

    const mainSets = getMainSets(state.week, tm);
    const burnout = getBurnoutCycle();
    const burnoutWeight = round5(tm * burnout.pct);

    /* =========================
       COMPOUND CARD
    ========================= */
    let compoundHTML = `
        <div class="tm-card compound-card">
            <h2>Compound</h2>
            <b>${lift}</b>
    `;

    mainSets.forEach(s => {
        compoundHTML += `<div>${s.w} lbs - ${s.r}</div>`;
    });

    compoundHTML += `
        <div class="burnout-line">
            ${burnoutWeight} lbs - ${burnout.reps}
        </div>
        </div>
    `;

    /* =========================
       ACCESSORY CARD
    ========================= */
    let accessoryHTML = `
        <div class="tm-card accessory-card">
            <h2>Accessories</h2>
    `;

    accessoriesMap[lift].forEach(ex => {
        const data = state.accessoryTMs[ex] || { tm: 100 };

        accessoryHTML += `
            <div class="accessory-items">
                <b>${ex}</b><br>
                ${round5(data.tm * 0.70)} lbs - 3 x 5<br>
                ${round5(data.tm * 0.50)} lbs - 2 x 10
            </div>
        `;
    });

    accessoryHTML += `</div>`;

    /* =========================
       RETURN BOTH CARDS
    ========================= */
    return compoundHTML + accessoryHTML;
}

/* =========================
   HISTORY RENDER
========================= */

function renderHistory() {
    if (!state.history.length) return `<p>No workouts yet.</p>`;

    return state.history.map((w, i) => `
        <div class="history-card">
            <button onclick="toggleHistory(${i})" class="history-header">
                ${w.lift} - W${w.week} C${w.cycle}
            </button>

            <div id="history-${i}" class="history-body">
                ${w.mainSets.map(s => `<div>${s.w} x ${s.r}</div>`).join("")}
                <div>${w.burnoutWeight} x ${w.burnout.reps}</div>
            </div>
        </div>
    `).join("");
}

function toggleHistory(i) {
    const body = document.getElementById(`history-${i}`);
    body.classList.toggle("open");
}

/* =========================
   RESET (FIXED & INCLUDED)
========================= */

document.getElementById("reset-data")?.addEventListener("click", () => {

    const ok = confirm("Reset EVERYTHING?");

    if (!ok) return;

    localStorage.removeItem("531");

    state = {
        day: 0,
        week: 1,
        cycle: 1,
        tms: {},
        accessoryTMs: {},
        history: []
    };

    render();
});

/* =========================
   EVENTS
========================= */

document.getElementById("save-program")?.addEventListener("click", saveProgram);
document.getElementById("complete-workout")?.addEventListener("click", completeWorkout);

document.querySelectorAll("input, select").forEach(el =>
    el.addEventListener("input", () => {
        autoSaveInputs();
        render();
    })
);

/* =========================
   RENDER INIT
========================= */

function render() {
    document.getElementById("current-workout").innerHTML = renderWorkout();
    document.getElementById("future-workout").innerHTML = renderFuture();
    document.getElementById("completed-workout-section").innerHTML =
        `<h2>History</h2>` + renderHistory();
}

function renderFuture() {
    let html = "";
    let d = state.day;
    let w = state.week;
    html += `<div class="tm-card">`;
    for (let i = 0; i < 6; i++) {
        d++;
        if (d > 3) { d = 0; w++; if (w > 4) w = 1; }
        html += `<div>${lifts[d % 4]} - Week ${w}</div>`;
    }
    html += `</div>`;
    return html;
}

loadInputs();
render();