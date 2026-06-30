// Digital Class Timetable Application - S3 EE
// Handles rendering, interactive filtering, live tracker with countdown, and ICS calendar export.

// -------------------------------------------------------------
// 1. DATA DATABASE
// -------------------------------------------------------------

const CONFIG = {
    college: "Mar Baselios College of Engineering and Technology (Autonomous)",
    department: "Department of Electrical and Electronics Engineering",
    semester: "S3 EE",
    academicYear: "2026-2027 (Odd Semester)",
    roomNo: "B 03",
    startDate: "2026-07-01", // Wednesday
    endDate: "2026-11-30"    // End of semester approximation
};

// Course database
const COURSES = {
    // Basic Science Courses
    "23MA120A": {
        code: "23MA120A",
        name: "Partial Differential Equation and Complex Analysis",
        category: "BSC",
        categoryName: "Basic Science Course",
        shortName: "MATHS",
        faculty: "Ms. Uma M",
        room: "B 03",
        remarks: ""
    },
    // Professional Core Courses
    "23EEB20A": {
        code: "23EEB20A",
        name: "Logic System Design",
        category: "PCC",
        categoryName: "Professional Core Course",
        shortName: "LSD",
        faculty: "Dr. Shaju George K",
        room: "B 03",
        remarks: "Lab: K-02"
    },
    "23EE120B": {
        code: "23EE120B",
        name: "Measurements and Instrumentation",
        category: "PCC",
        categoryName: "Professional Core Course",
        shortName: "M&I",
        faculty: "Mr. Rajish Babu P R",
        room: "B 03",
        remarks: ""
    },
    "23EE120C": {
        code: "23EE120C",
        name: "Electric Circuit Analysis",
        category: "PCC",
        categoryName: "Professional Core Course",
        shortName: "ECA",
        faculty: "Ms. Surasmi N L",
        room: "B 03",
        remarks: ""
    },
    // Engineering Science Courses
    "23ESL00A": {
        code: "23ESL00A",
        name: "Design Engineering",
        category: "ESC",
        categoryName: "Engineering Science Course",
        shortName: "DE",
        faculty: "Ms. Neetha Chandran",
        room: "B 03",
        remarks: ""
    },
    // Humanities Courses
    "23HSL2NA": {
        code: "23HSL2NA",
        name: "Professional Ethics",
        category: "HSC",
        categoryName: "Humanities & Social Sciences",
        shortName: "PE",
        faculty: "Ms. Nerlin Elizabeth Thomas",
        room: "B 03",
        remarks: ""
    },
    // Lab Courses
    "23EEP20A": {
        code: "23EEP20A",
        name: "Electrical Network Lab",
        category: "PCC",
        categoryName: "Professional Core Course (Lab)",
        shortName: "Electrical Network Lab",
        faculty: {
            "A": "Ms. Arya Vijayan",
            "B": "Ms. Shyju Susan Mathew"
        },
        room: "C 301",
        remarks: "Batch A: Ms. Arya Vijayan, Batch B: Ms. Shyju Susan Mathew"
    },
    "23EEP20B": {
        code: "23EEP20B",
        name: "Simulation Lab",
        category: "PCC",
        categoryName: "Professional Core Course (Lab)",
        shortName: "Simulation Lab",
        faculty: {
            "A": "Ms. Parvathy C J",
            "B": "Dr. Delsone S V"
        },
        room: "C 300",
        remarks: "Batch A: Ms. Parvathy C J, Batch B: Dr. Delsone S V"
    },
    "23EEB20A_LAB": {
        code: "23EEB20A",
        name: "Logic System Design Lab",
        category: "PCC",
        categoryName: "Professional Core Course (Lab)",
        shortName: "LSD Lab",
        faculty: "Dr. Shaju George K",
        room: "Lab K-02",
        remarks: "Laboratory session for Logic System Design"
    },
    // Skill Development
    "23CSL2MC": {
        code: "23CSL2MC",
        name: "Skill Development Program",
        category: "neutral",
        categoryName: "Skill Development",
        shortName: "SDP",
        faculty: "Ms. Maireen Sasikumar",
        room: "C 300",
        remarks: ""
    },
    // Minors
    "23CSL2MG": {
        code: "23CSL2MG",
        name: "Mathematics for Machine Learning (CS Basket II)",
        category: "vac",
        categoryName: "Minor / Value Added Course",
        shortName: "MINORS",
        faculty: "Dr. Neena Raj N R",
        room: "B 213",
        remarks: "CS Basket II"
    },
    "23CSL2MI": {
        code: "23CSL2MI",
        name: "Statistics for Data Science & Time Forecasting (CS Basket IV)",
        category: "vac",
        categoryName: "Minor / Value Added Course",
        shortName: "MINORS",
        faculty: "FX (Faculty)",
        room: "B 306(a)",
        remarks: "CS Basket IV"
    },
    "23CSL2MH": {
        code: "23CSL2MH",
        name: "Basics of Computer Systems (CS Basket V)",
        category: "vac",
        categoryName: "Minor / Value Added Course",
        shortName: "MINORS",
        faculty: "Ms. Deepthi K Moorthy",
        room: "B 216",
        remarks: "CS Basket V"
    },
    "23EECL2ME": {
        code: "23EECL2ME",
        name: "Fundamentals of Robotics (EC Basket III)",
        category: "vac",
        categoryName: "Minor / Value Added Course",
        shortName: "MINORS",
        faculty: "Mr. Jithin M Gooye",
        room: "B 113",
        remarks: "EC Basket III"
    },
    "23HSL2MA": {
        code: "23HSL2MA",
        name: "Financial Management (SH Basket III)",
        category: "vac",
        categoryName: "Minor / Value Added Course",
        shortName: "MINORS",
        faculty: "Mr. Vinu V",
        room: "H 206",
        remarks: "SH Basket III"
    }
};

// Faculty Contact list
const FACULTY = [
    { name: "Dr. Praveen Raj K S", room: "B310", email: "praveenraj.ee@mbcet.ac.in", phone: "9497783325", role: "Staff Advisor" },
    { name: "Mr. Rajish Babu P R", room: "B310", email: "rajishbabu.fr@mbcet.ac.in", phone: "9605016607", role: "Staff Advisor / M&I Instructor" },
    { name: "Dr. Shaju George K", room: "B 04", email: "shaju.george@mbcet.ac.in", phone: "9947319777", role: "Staff Advisor / LSD Instructor" },
    { name: "Ms. Uma M", room: "Maths Dept", email: "uma.m@mbcet.ac.in", phone: "+919447102030", role: "Maths Instructor" },
    { name: "Ms. Surasmi N L", room: "EEE Dept", email: "surasmi.nl@mbcet.ac.in", phone: "+919447203040", role: "ECA Instructor" },
    { name: "Ms. Neetha Chandran", room: "EEE Dept", email: "neetha.chandran@mbcet.ac.in", phone: "+919447304050", role: "DE Instructor" },
    { name: "Ms. Nerlin Elizabeth Thomas", room: "HSC Dept", email: "nerlin.thomas@mbcet.ac.in", phone: "+919447405060", role: "PE Instructor" },
    { name: "Ms. Arya Vijayan", room: "EEE Dept", email: "arya.vijayan@mbcet.ac.in", phone: "+919447506070", role: "Electrical Network Lab (Batch A)" },
    { name: "Ms. Shyju Susan Mathew", room: "EEE Dept", email: "shyju.susan@mbcet.ac.in", phone: "+919447607080", role: "Electrical Network Lab (Batch B)" },
    { name: "Ms. Parvathy C J", room: "EEE Dept", email: "parvathy.cj@mbcet.ac.in", phone: "+919447708090", role: "Simulation Lab (Batch A)" },
    { name: "Dr. Delsone S V", room: "EEE Dept", email: "delsone.sv@mbcet.ac.in", phone: "+919447809000", role: "Simulation Lab (Batch B)" },
    { name: "Ms. Maireen Sasikumar", room: "EEE Dept", email: "maireen.sasikumar@mbcet.ac.in", phone: "+919447900111", role: "SDP Coordinator" },
    { name: "Dr. Neena Raj N R", room: "CSE Dept", email: "neena.raj@mbcet.ac.in", phone: "+919447000222", role: "Minor Instructor (Maths for ML)" },
    { name: "Ms. Deepthi K Moorthy", room: "CSE Dept", email: "deepthi.moorthy@mbcet.ac.in", phone: "+919447000333", role: "Minor Instructor (Basics of CS)" },
    { name: "Mr. Jithin M Gooye", room: "ECE Dept", email: "jithin.george@mbcet.ac.in", phone: "+919447000444", role: "Minor Instructor (Robotics)" },
    { name: "Mr. Vinu V", room: "SH Dept", email: "vinu.v@mbcet.ac.in", phone: "+919447000555", role: "Minor Instructor (Financial Mgmt)" }
];

// Week days
const DAYS = [
    { id: 1, name: "Monday", shortName: "Mon" },
    { id: 2, name: "Tuesday", shortName: "Tue" },
    { id: 3, name: "Wednesday", shortName: "Wed" },
    { id: 4, name: "Thursday", shortName: "Thu" },
    { id: 5, name: "Friday", shortName: "Fri" }
];

// Time schedule definitions
const SCHEDULES = {
    // Monday to Thursday Schedule
    default: [
        { id: 1, type: "class", start: "08:20", end: "09:10", label: "08:20 - 09:10", gridCol: 2 },
        { id: 2, type: "class", start: "09:15", end: "10:15", label: "09:15 - 10:15", gridCol: 3 },
        { id: "break1", type: "break", name: "Interval", start: "10:15", end: "10:35", label: "10:15 - 10:35", gridCol: 4 },
        { id: 3, type: "class", start: "10:35", end: "11:35", label: "10:35 - 11:35", gridCol: 5 },
        { id: 4, type: "class", start: "11:35", end: "12:35", label: "11:35 - 12:35", gridCol: 6 },
        { id: "lunch", type: "break", name: "Lunch", start: "12:35", end: "13:30", label: "12:35 - 13:30", gridCol: 7 },
        { id: 5, type: "class", start: "13:30", end: "14:25", label: "13:30 - 14:25", gridCol: 8 },
        { id: 6, type: "class", start: "14:25", end: "15:20", label: "14:25 - 15:20", gridCol: 9 },
        { id: "break2", type: "break", name: "Break", start: "15:20", end: "15:35", label: "15:20 - 15:35", gridCol: 10 },
        { id: 7, type: "class", start: "15:35", end: "16:30", label: "15:35 - 16:30", gridCol: 11 },
        { id: 8, type: "class", start: "16:40", end: "17:30", label: "16:40 - 17:30", gridCol: 12 }
    ],
    // Friday specific Schedule
    friday: [
        { id: 1, type: "class", start: "08:20", end: "09:10", label: "08:20 - 09:10", gridCol: 2 },
        { id: 2, type: "class", start: "09:15", end: "10:15", label: "09:15 - 10:15", gridCol: 3 },
        { id: "break1", type: "break", name: "Interval", start: "10:15", end: "10:35", label: "10:15 - 10:35", gridCol: 4 },
        { id: 3, type: "class", start: "10:35", end: "11:35", label: "10:35 - 11:35", gridCol: 5 },
        { id: 4, type: "class", start: "11:35", end: "12:35", label: "11:35 - 12:35", gridCol: 6 },
        { id: "lunch", type: "break", name: "Lunch Break", start: "12:35", end: "14:00", label: "12:35 - 14:00", gridCol: 7 },
        { id: 5, type: "class", start: "14:00", end: "14:50", label: "14:00 - 14:50", gridCol: 8 },
        { id: 6, type: "class", start: "14:50", end: "15:40", label: "14:50 - 15:40", gridCol: 9 },
        { id: "break2", type: "break", name: "Break", start: "15:40", end: "15:40", label: "N/A", hidden: true, gridCol: 10 }, // No break column on friday
        { id: 7, type: "class", start: "15:40", end: "16:30", label: "15:40 - 16:30", gridCol: 11 },
        { id: 8, type: "class", start: "16:40", end: "17:30", label: "16:40 - 17:30", gridCol: 12 }
    ]
};

// Timetable Cell grid content layout
// Structure: [dayId] -> [slotId] -> slotCardConfig
// slotId matches the index in the SCHEDULES. default/friday arrays (1 to 8 + break names)
const TIMETABLE_GRID = {
    // Monday
    1: {
        1: undefined, // Free Period
        2: { courseCode: "23EE120B" }, // M&I
        3: { courseCode: "23MA120A" }, // MATHS
        4: { courseCode: "23EE120C" }, // ECA
        5: { courseCode: "23EEB20A_LAB", span: 3 }, // Logic System Design Lab spans 5, 6, and 7
        6: null, // Spanned by 5
        7: null  // Spanned by 5
    },
    // Tuesday
    2: {
        1: { courseCode: "MINORS", isMinorSlot: true },
        2: { courseCode: "23EE120C" }, // ECA
        // Lab block spans 3 & 4 with batch specific routes
        3: { 
            span: 2,
            isBatchSplit: true,
            batches: {
                "A": { courseCode: "23EEP20A", room: "C 301" }, // Electrical Network Lab
                "B": { courseCode: "23EEP20B", room: "C 300" }  // Simulation Lab
            }
        },
        4: null, // Spanned by 3
        5: { courseCode: "23EE120B" }, // M&I
        6: { courseCode: "23EE120C", remarks: "Tutorial Session" }, // ECA (T)
        7: { courseCode: "23EEB20A" }  // LSD
    },
    // Wednesday
    3: {
        1: { courseCode: "MINORS", isMinorSlot: true },
        2: { courseCode: "23MA120A" }, // MATHS
        3: { courseCode: "23CSL2MC", span: 2 }, // SDP spans 3 & 4
        4: null, // Spanned by 3
        5: { courseCode: "23HSL2NA" }, // PE
        6: { courseCode: "23EEB20A", remarks: "Tutorial Session" }, // LSD (T)
        7: { courseCode: "23ESL00A" }  // DE
    },
    // Thursday
    4: {
        1: undefined, // Free Period
        2: { courseCode: "23EE120C" }, // ECA
        // Lab block spans 3 & 4
        3: {
            span: 2,
            isBatchSplit: true,
            batches: {
                "A": { courseCode: "23EEP20B", room: "C 300" }, // Simulation Lab
                "B": { courseCode: "23EEP20A", room: "C 301" }  // Electrical Network Lab
            }
        },
        4: null, // Spanned by 3
        5: { courseCode: "23MA120A" }, // MATHS
        6: { courseCode: "23EE120B", remarks: "Tutorial Session" }, // M&I (T)
        7: { courseCode: "MINORS", isMinorSlot: true }
    },
    // Friday
    5: {
        1: { courseCode: "23EEB20A" }, // LSD
        2: undefined, // Free Period
        3: { courseCode: "23EE120C" }, // ECA
        4: { courseCode: "23HSL2NA" }, // PE
        5: { courseCode: "23EE120B" }, // M&I
        6: { courseCode: "23MA120A" }, // MATHS
        7: { courseCode: "23ESL00A" }  // DE
    }
};

// -------------------------------------------------------------
// 2. STATE MANAGEMENT
// -------------------------------------------------------------

let state = {
    theme: "light",
    selectedBatch: "all", // "all", "A", "B"
    selectedMinor: "all", // "all", or courseCode
    currentTimeSimulation: null, // null for actual system time, or { day: 1-7, time: "HH:MM" }
    activeModalCard: null
};

// -------------------------------------------------------------
// 3. CORE LOGIC & RENDERING
// -------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderDesktopGrid();
    renderMobileTabs();
    renderFacultyTable();
    setupEventListeners();
    
    // Start Live Clock Tracker
    startLiveTracker();
    
    // Inject Demo Time controls inside the live tracker widget
    injectDemoControls();
    
    // Register Service Worker for offline PWA support with auto-reload on update
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(reg => {
                console.log('Service Worker registered successfully:', reg.scope);
                
                // Watch for updates and reload page automatically
                reg.addEventListener('updatefound', () => {
                    const newWorker = reg.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                console.log('[PWA] New update installed. Reloading page...');
                                window.location.reload();
                            }
                        });
                    }
                });
            })
            .catch(err => console.error('Service Worker registration failed:', err));
    }
    
    // Initialize Web Push Alerts setup
    setupPushNotifications();
});

// Web Push Notifications Subscription Setup
const PUSH_SERVER_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:3000' 
    : 'https://s3ee-timetable-bot.onrender.com'; // 👈 Replace with your actual Render URL after deploying!

function setupPushNotifications() {
    const pushGroup = document.getElementById("push-group");
    const pushBtn = document.getElementById("push-alerts-btn");
    const pushText = document.getElementById("push-btn-text");
    
    if (!pushGroup || !pushBtn || !pushText) return;
    
    // Check support
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) {
        console.log('[Push] Push notifications not supported on this browser.');
        return;
    }
    
    // Show the push alerts section
    pushGroup.style.display = "block";
    
    // Fetch current state
    navigator.serviceWorker.ready.then(reg => {
        return reg.pushManager.getSubscription();
    }).then(sub => {
        if (sub) {
            // Already subscribed
            pushBtn.classList.add("active-btn");
            pushText.textContent = "Alerts Enabled";
        }
    });
    
    pushBtn.addEventListener("click", async () => {
        // Request Permission
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
            alert("❌ Notification permission denied. Please enable notifications in your browser settings to receive timetable alerts.");
            return;
        }
        
        pushText.textContent = "Activating...";
        
        try {
            // Fetch VAPID public key
            const keyRes = await fetch(`${PUSH_SERVER_URL}/api/vapid-public-key`);
            const keyData = await keyRes.json();
            const pubKey = urlBase64ToUint8Array(keyData.publicKey);
            
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: pubKey
            });
            
            // Send subscription to server
            await fetch(`${PUSH_SERVER_URL}/api/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(sub)
            });
            
            // Update button UI
            pushBtn.classList.add("active-btn");
            pushText.textContent = "Alerts Enabled";
            
            // Local fallback notification
            reg.showNotification("🔔 Web Push Activated", {
                body: "You will receive alerts 5 minutes before every class starts!",
                icon: "icon.svg"
            });
            
        } catch (err) {
            console.error('[Push] Subscription failed:', err);
            pushText.textContent = "Enable Alerts";
            alert("❌ Failed to register push alerts. Make sure the WhatsApp Bot Express server is running and accessible.");
        }
    });
}

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// Theme toggle logic
function initTheme() {
    const savedTheme = localStorage.getItem("theme") || "light";
    state.theme = savedTheme;
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeUI();
}

function updateThemeUI() {
    const icon = document.getElementById("theme-icon");
    if (state.theme === "light") {
        icon.textContent = "🌙";
    } else {
        icon.textContent = "☀️";
    }
}

function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("theme", state.theme);
    updateThemeUI();
}

// Build course info block for rendering
function getSlotRenderDetails(slotConfig, dayId, slotId) {
    if (!slotConfig) return null;
    
    let details = {
        code: "",
        name: "",
        shortName: "",
        category: "neutral",
        room: CONFIG.roomNo,
        faculty: "",
        remarks: "",
        isBatchSplit: false,
        span: slotConfig.span || 1
    };

    if (slotConfig.isMinorSlot) {
        if (state.selectedMinor === "all") {
            details.code = "MINORS";
            details.name = "Minor Course / Elective Slot";
            details.shortName = "MINORS";
            details.category = "vac";
            details.room = "Various Rooms";
            details.faculty = "Multiple Faculty";
            details.remarks = "Personalize by selecting your Minor course in the filter panel.";
        } else {
            const minorCourse = COURSES[state.selectedMinor];
            details.code = minorCourse.code;
            details.name = minorCourse.name;
            details.shortName = minorCourse.name.includes("Machine Learning") ? "MML" : 
                                minorCourse.name.includes("Statistics") ? "STATS" :
                                minorCourse.name.includes("Computer Systems") ? "CS" :
                                minorCourse.name.includes("Robotics") ? "ROBOT" : "FINANCE";
            details.category = "vac";
            details.room = minorCourse.room;
            details.faculty = minorCourse.faculty;
            details.remarks = minorCourse.remarks;
        }
    } else if (slotConfig.isBatchSplit) {
        details.isBatchSplit = true;
        details.batches = {};
        
        // Populate for all batches
        Object.keys(slotConfig.batches).forEach(bKey => {
            const bSlot = slotConfig.batches[bKey];
            const baseCourse = COURSES[bSlot.courseCode];
            
            // Resolve batch specific faculty
            let fac = baseCourse.faculty;
            if (typeof fac === "object") {
                fac = fac[bKey];
            }
            
            details.batches[bKey] = {
                code: baseCourse.code,
                name: baseCourse.name + ` (Batch ${bKey})`,
                shortName: baseCourse.shortName,
                category: baseCourse.category,
                room: bSlot.room || baseCourse.room,
                faculty: fac,
                remarks: baseCourse.remarks,
                span: slotConfig.span || 1
            };
        });
        
        // If one batch is selected, flatten the details object to that batch
        if (state.selectedBatch !== "all") {
            const bDet = details.batches[state.selectedBatch];
            details.code = bDet.code;
            details.name = bDet.name;
            details.shortName = bDet.shortName;
            details.category = bDet.category;
            details.room = bDet.room;
            details.faculty = bDet.faculty;
            details.remarks = bDet.remarks;
            details.isBatchSplit = false; // Resolved
        }
    } else {
        const baseCourse = COURSES[slotConfig.courseCode];
        if (baseCourse) {
            details.code = baseCourse.code;
            details.name = baseCourse.name;
            details.shortName = baseCourse.shortName;
            details.category = baseCourse.category;
            details.room = baseCourse.room;
            details.faculty = baseCourse.faculty;
            details.remarks = slotConfig.remarks || baseCourse.remarks;
        }
    }
    
    return details;
}

// Helpers for grid cell coordinate spanning
function getSlotColSpan(dayId, slotId, span) {
    const schedule = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
    const startSlot = schedule.find(s => s.id === slotId);
    const endSlotId = slotId + (span - 1);
    const endSlot = schedule.find(s => s.id === endSlotId);
    if (startSlot && endSlot) {
        return {
            start: startSlot.gridCol,
            end: endSlot.gridCol
        };
    }
    return {
        start: startSlot ? startSlot.gridCol : 2,
        end: startSlot ? startSlot.gridCol : 2
    };
}

function isColumnSpanned(dayId, gridColIndex) {
    const dayGrid = TIMETABLE_GRID[dayId] || {};
    const schedule = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
    
    for (let slotId in dayGrid) {
        const slotConfig = dayGrid[slotId];
        if (slotConfig && slotConfig.span > 1) {
            const schedItem = schedule.find(s => s.id === parseInt(slotId));
            if (schedItem) {
                const startCol = schedItem.gridCol;
                const endSlotId = parseInt(slotId) + (slotConfig.span - 1);
                const endSchedItem = schedule.find(s => s.id === endSlotId);
                if (endSchedItem) {
                    const endCol = endSchedItem.gridCol;
                    if (gridColIndex >= startCol && gridColIndex <= endCol) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
}

// Render grid for Desktop
function renderDesktopGrid() {
    const gridBody = document.getElementById("timetable-grid-body");
    
    // Clear previous dynamic rows (keep headers)
    const headerCellsCount = 12; // 1 Day cell + 8 Slots + 3 Breaks
    const children = Array.from(gridBody.children);
    for (let i = headerCellsCount; i < children.length; i++) {
        children[i].remove();
    }
    
    // Build days row by row
    DAYS.forEach(day => {
        // Add Day header cell
        const dayCell = document.createElement("div");
        dayCell.className = "grid-cell grid-header-cell";
        dayCell.style.gridColumn = "1";
        dayCell.innerHTML = `<span class="day-header">${day.name}</span>`;
        gridBody.appendChild(dayCell);
        
        const schedule = day.id === 5 ? SCHEDULES.friday : SCHEDULES.default;
        const gridRowConfig = TIMETABLE_GRID[day.id] || {};
        
        // Loop through schedule intervals
        schedule.forEach(schedItem => {
            if (schedItem.type === "break") {
                if (schedItem.hidden || isColumnSpanned(day.id, schedItem.gridCol)) return;
                
                // Add static break cell
                const breakCell = document.createElement("div");
                breakCell.className = "grid-cell break-cell";
                breakCell.style.gridColumn = schedItem.gridCol;
                breakCell.textContent = schedItem.name;
                breakCell.title = schedItem.label;
                gridBody.appendChild(breakCell);
            } else {
                // Class slot
                const slotId = schedItem.id;
                const slotConfig = gridRowConfig[slotId];
                
                // If this slot is spanned by a previous one, skip rendering
                if (slotConfig === null) {
                    return;
                }
                
                const renderDetails = getSlotRenderDetails(slotConfig, day.id, slotId);
                
                const cell = document.createElement("div");
                cell.className = "grid-cell";
                cell.dataset.day = day.id;
                cell.dataset.slot = slotId;
                
                const colSpan = getSlotColSpan(day.id, slotId, renderDetails ? renderDetails.span : 1);
                cell.style.gridColumn = `${colSpan.start} / ${colSpan.end + 1}`;
                
                if (renderDetails) {
                    cell.classList.add("slot-card");
                    // Set classes
                    cell.classList.add(`cat-${renderDetails.category}`);
                    
                    // Highlight based on current batch filtering
                    if (slotConfig.isBatchSplit && state.selectedBatch !== "all") {
                        // Handled by flattening inside getSlotRenderDetails
                    } else if (slotConfig.isBatchSplit && state.selectedBatch === "all") {
                        // Spilt card rendering
                        cell.classList.add("batch-split-card");
                    }
                    
                    // Inner HTML structure
                    if (renderDetails.isBatchSplit) {
                        const batchA = renderDetails.batches["A"];
                        const batchB = renderDetails.batches["B"];
                        cell.innerHTML = `
                            <div style="height: 100%; display: flex; flex-direction: column; justify-content: space-between; gap: 0.5rem;">
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; height: 100%;">
                                    <div class="split-side-a" style="border-right: 1px solid var(--border-color); padding-right: 0.4rem;">
                                        <div class="card-subject" style="font-size: 0.8rem;">A: ${batchA.shortName}</div>
                                        <div class="card-room" style="font-size: 0.65rem;"><span class="card-room-badge">${batchA.room}</span></div>
                                        <div class="card-faculty" style="font-size: 0.65rem; max-width: 100%;">${batchA.faculty}</div>
                                    </div>
                                    <div class="split-side-b" style="padding-left: 0.2rem;">
                                        <div class="card-subject" style="font-size: 0.8rem;">B: ${batchB.shortName}</div>
                                        <div class="card-room" style="font-size: 0.65rem;"><span class="card-room-badge">${batchB.room}</span></div>
                                        <div class="card-faculty" style="font-size: 0.65rem; max-width: 100%;">${batchB.faculty}</div>
                                    </div>
                                </div>
                                <div class="card-meta" style="margin-top: 0.2rem;">
                                    <span class="card-type">Labs</span>
                                </div>
                            </div>
                        `;
                    } else {
                        // Standard cell
                        cell.innerHTML = `
                            <div class="card-subject">${renderDetails.shortName === "MINORS" && state.selectedMinor !== "all" ? renderDetails.name : renderDetails.name}</div>
                            <div class="card-room">
                                <span class="card-room-badge">${renderDetails.room}</span>
                                ${day.id === 5 && (slotId === 5 || slotId === 6 || slotId === 7) ? `<span style="font-size:0.65rem; color:var(--text-muted);">⏱️ ${schedItem.label}</span>` : ''}
                            </div>
                            <div class="card-meta">
                                <span class="card-faculty">${typeof renderDetails.faculty === 'string' ? renderDetails.faculty : 'Multiple'}</span>
                                <span class="card-type">${renderDetails.category}</span>
                            </div>
                        `;
                    }
                    
                    // Add click event for details modal
                    cell.addEventListener("click", () => {
                        showSlotDetails(day.id, slotId, renderDetails);
                    });
                    
                    // Apply filtering opacity styles
                    applyFilterOpacity(cell, slotConfig);
                } else {
                    // Empty Cell (Leave completely blank)
                    cell.innerHTML = ``;
                }
                
                gridBody.appendChild(cell);
            }
        });
    });
}

// Render dynamic tabs for mobile layout
function renderMobileTabs() {
    const tabContentContainer = document.getElementById("mobile-tabs-content");
    tabContentContainer.innerHTML = "";
    
    // Detect active day (simulated day, or system day if no simulation; Sat/Sun fall back to Mon)
    let activeDayId = 1;
    if (state.currentTimeSimulation) {
        activeDayId = state.currentTimeSimulation.day;
    } else {
        const sysDay = new Date().getDay();
        activeDayId = (sysDay === 0 || sysDay === 6) ? 1 : sysDay;
    }
    
    // Sync header tab button active classes
    document.querySelectorAll("#mobile-days-tabs button").forEach(btn => {
        const btnDay = parseInt(btn.dataset.day);
        if (btnDay === activeDayId) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
    
    DAYS.forEach(day => {
        const pane = document.createElement("div");
        pane.className = `mobile-day-pane ${day.id === activeDayId ? 'active' : ''}`;
        pane.id = `mobile-day-${day.id}`;
        
        const schedule = day.id === 5 ? SCHEDULES.friday : SCHEDULES.default;
        const gridRowConfig = TIMETABLE_GRID[day.id] || {};
        
        schedule.forEach(schedItem => {
            if (schedItem.type === "break") {
                if (schedItem.hidden) return; // skip
                const breakRow = document.createElement("div");
                breakRow.className = "mobile-break-row";
                breakRow.innerHTML = `☕ ${schedItem.name} (${schedItem.label})`;
                pane.appendChild(breakRow);
            } else {
                const slotId = schedItem.id;
                const slotConfig = gridRowConfig[slotId];
                
                // For spanned items, get the original config from previous slot
                let actualSlotConfig = slotConfig;
                let actualSlotId = slotId;
                if (slotConfig === null) {
                    // Find which previous slot spans into this one
                    for (let prevId = slotId - 1; prevId >= 1; prevId--) {
                        const prevConfig = gridRowConfig[prevId];
                        if (prevConfig && prevConfig.span && (prevId + prevConfig.span > slotId)) {
                            actualSlotConfig = prevConfig;
                            actualSlotId = prevId;
                            break;
                        }
                    }
                }
                
                const renderDetails = getSlotRenderDetails(actualSlotConfig, day.id, actualSlotId);
                const row = document.createElement("div");
                row.className = "mobile-slot-row";
                row.dataset.day = day.id;
                row.dataset.slot = schedItem.id;
                
                if (renderDetails) {
                    row.classList.add(`cat-${renderDetails.category}`);
                    
                    let subjectTitle = renderDetails.name;
                    let displayRoom = renderDetails.room;
                    let displayFaculty = typeof renderDetails.faculty === 'string' ? renderDetails.faculty : 'Multiple';
                    
                    if (actualSlotConfig.isBatchSplit && state.selectedBatch === "all") {
                        const bA = renderDetails.batches["A"];
                        const bB = renderDetails.batches["B"];
                        subjectTitle = `${bA.shortName} / ${bB.shortName} Labs`;
                        displayRoom = `A: ${bA.room} | B: ${bB.room}`;
                        displayFaculty = "Ms. Arya V / Ms. Parvathy C";
                    }
                    
                    row.innerHTML = `
                        <div class="mobile-slot-time-col">
                            <span class="mobile-slot-num">${schedItem.id}</span>
                            <span class="mobile-slot-time">${schedItem.start}<br>to<br>${schedItem.end}</span>
                        </div>
                        <div class="mobile-slot-content-col">
                            <div class="mobile-slot-title">${subjectTitle}</div>
                            <div class="mobile-slot-meta">
                                <span>👤 ${displayFaculty}</span>
                                <span class="card-room-badge">${displayRoom}</span>
                            </div>
                        </div>
                    `;
                    
                    row.addEventListener("click", () => {
                        showSlotDetails(day.id, actualSlotId, renderDetails);
                    });
                    
                    applyFilterOpacity(row, actualSlotConfig);
                } else {
                    row.innerHTML = `
                        <div class="mobile-slot-time-col">
                            <span class="mobile-slot-num">${schedItem.id}</span>
                            <span class="mobile-slot-time">${schedItem.start}<br>${schedItem.end}</span>
                        </div>
                        <div class="mobile-slot-content-col"></div>
                    `;
                }
                
                pane.appendChild(row);
            }
        });
        
        tabContentContainer.appendChild(pane);
    });
}

// Render Faculty Table
function renderFacultyTable() {
    const body = document.getElementById("faculty-table-body");
    body.innerHTML = "";
    
    FACULTY.forEach(fac => {
        // Find what courses they teach
        const teaches = [];
        Object.keys(COURSES).forEach(cKey => {
            const course = COURSES[cKey];
            if (typeof course.faculty === 'string' && course.faculty === fac.name) {
                teaches.push(course.name);
            } else if (typeof course.faculty === 'object') {
                if (course.faculty["A"] === fac.name || course.faculty["B"] === fac.name) {
                    teaches.push(course.name);
                }
            }
        });
        
        const coursesString = teaches.length > 0 ? teaches.join(", ") : fac.role;
        
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td style="font-weight: 600;">${fac.name}</td>
            <td><span class="card-room-badge">${fac.room}</span></td>
            <td>
                <div class="contact-links">
                    <a href="mailto:${fac.email}" class="contact-btn" title="Send email to ${fac.email}">✉️ Email</a>
                    <a href="tel:${fac.phone}" class="contact-btn" title="Call ${fac.name}">📞 Call</a>
                </div>
                <div class="print-only-contact">
                    <span>${fac.email}</span><br>
                    <span>${fac.phone}</span>
                </div>
            </td>
            <td style="font-size: 0.8rem; color: var(--text-secondary);">${coursesString}</td>
        `;
        body.appendChild(tr);
    });
}

// Fade out slots that don't match the selected filter (Batch)
function applyFilterOpacity(element, slotConfig) {
    if (!slotConfig) return;
    
    element.classList.remove("fade-out");
    
    // Batch Filtering
    if (state.selectedBatch !== "all" && slotConfig.isBatchSplit) {
        // If split card matches batch, it will be flattened, so it shouldn't fade
    } else if (state.selectedBatch !== "all" && !slotConfig.isBatchSplit) {
        // Standard courses apply to all batches, no fade
    }
    
    // Minors Filtering: if a minor is selected and this is a minor slot, highlight if matched
    if (state.selectedMinor !== "all" && slotConfig.isMinorSlot) {
        // Checked in details
    }
}

// Show slot details in overlay modal
function showSlotDetails(dayId, slotId, details) {
    const modal = document.getElementById("detail-modal-overlay");
    
    document.getElementById("modal-category").textContent = details.categoryName || "Course Detail";
    document.getElementById("modal-course-name").textContent = details.name;
    document.getElementById("modal-course-code").textContent = details.code;
    
    // Find weekday name
    const day = DAYS.find(d => d.id === dayId);
    const dayName = day ? day.name : "";
    const sched = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
    const schedItem = sched.find(s => s.id === slotId);
    const timeLabel = schedItem ? schedItem.label : "";
    
    document.getElementById("modal-timing").textContent = `${dayName}, Slot ${slotId} (${timeLabel})`;
    document.getElementById("modal-classroom").textContent = details.room;
    
    const displayFaculty = typeof details.faculty === 'string' ? details.faculty : 'Multiple';
    document.getElementById("modal-faculty").textContent = displayFaculty;
    
    // Setup contact buttons
    const fContact = FACULTY.find(f => f.name === displayFaculty);
    const emailBtn = document.getElementById("modal-email-btn");
    const callBtn = document.getElementById("modal-call-btn");
    
    if (fContact) {
        emailBtn.href = `mailto:${fContact.email}?subject=Question regarding ${details.name}`;
        emailBtn.style.display = "inline-flex";
        callBtn.href = `tel:${fContact.phone}`;
        callBtn.style.display = "inline-flex";
    } else {
        emailBtn.style.display = "none";
        callBtn.style.display = "none";
    }
    
    // Remarks
    const remarksEl = document.getElementById("modal-remarks");
    if (details.remarks) {
        document.getElementById("modal-remarks-container").style.display = "flex";
        remarksEl.textContent = details.remarks;
    } else {
        document.getElementById("modal-remarks-container").style.display = "none";
    }
    
    modal.classList.add("active");
    state.activeModalCard = { dayId, slotId };
}

function closeModal() {
    document.getElementById("detail-modal-overlay").classList.remove("active");
    state.activeModalCard = null;
}

// -------------------------------------------------------------
// 4. LIVE CLASS TRACKER & SIMULATION
// -------------------------------------------------------------

function startLiveTracker() {
    updateLiveTracker();
    setInterval(updateLiveTracker, 1000); // Update every second
}

// Custom parser to handle HH:MM to decimal minutes
function timeToMinutes(timeStr) {
    const parts = timeStr.split(":");
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function getCourseNameAtSlot(dayId, slotItem) {
    if (!slotItem || slotItem.type !== "class") return null;
    const dayGrid = TIMETABLE_GRID[dayId] || {};
    let slotConfig = dayGrid[slotItem.id];
    let slotId = slotItem.id;
    if (slotConfig === null) {
        // Find which previous slot spans into this one
        for (let prevId = slotId - 1; prevId >= 1; prevId--) {
            const prevConfig = dayGrid[prevId];
            if (prevConfig && prevConfig.span && (prevId + prevConfig.span > slotId)) {
                slotConfig = prevConfig;
                slotId = prevId;
                break;
            }
        }
    }
    const details = getSlotRenderDetails(slotConfig, dayId, slotId);
    return details ? details.shortName : "Free Period";
}

function getNextClassInfo(now) {
    let currentDayOfWeek = now.getDay();
    let totalMinutesNow = now.getHours() * 60 + now.getMinutes();
    
    // Helper to find the next actual class on a given day starting from a time
    function findNextClassOnDay(dayId, startTimeMin) {
        const schedule = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
        for (let i = 0; i < schedule.length; i++) {
            const item = schedule[i];
            if (item.type === "class") {
                const startMin = timeToMinutes(item.start);
                if (startMin >= startTimeMin) {
                    const name = getCourseNameAtSlot(dayId, item);
                    if (name && name !== "Free Period") {
                        return {
                            name: name,
                            time: item.start
                        };
                    }
                }
            }
        }
        return null;
    }
    
    // If weekend, next class is Monday onwards
    if (currentDayOfWeek === 0 || currentDayOfWeek === 6) {
        const nextClass = findNextClassOnDay(1, 0); // Search Monday
        if (nextClass) {
            return {
                name: nextClass.name,
                time: nextClass.time,
                day: "Monday"
            };
        }
    }
    
    const dayId = currentDayOfWeek;
    
    // 1. Search remaining schedule for today
    const nextToday = findNextClassOnDay(dayId, totalMinutesNow);
    if (nextToday) {
        return {
            name: nextToday.name,
            time: nextToday.time,
            day: "Today"
        };
    }
    
    // 2. Classes done for today. Get first class of the next school day.
    let daysToNext = 1;
    if (dayId === 5) daysToNext = 3; // Fri -> Mon
    
    let targetNextDay = new Date(now);
    targetNextDay.setDate(now.getDate() + daysToNext);
    const nextDayOfWeek = targetNextDay.getDay();
    
    const nextClassVal = findNextClassOnDay(nextDayOfWeek, 0);
    const dayNames = { 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday" };
    
    if (nextClassVal) {
        return {
            name: nextClassVal.name,
            time: nextClassVal.time,
            day: dayNames[nextDayOfWeek] || "Monday"
        };
    }
    
    return null;
}

function updateLiveTracker() {
    let now = new Date();
    
    // Check if we are simulating time
    if (state.currentTimeSimulation) {
        const sim = state.currentTimeSimulation;
        // Construct a mock Date object for simulation
        // 2026-07-06 is a Monday (day 1). July 6-10 represents Mon-Fri. July 11-12 Sat-Sun.
        const dayOffset = sim.day - 1; // 0 = Mon, 4 = Fri, 5 = Sat, 6 = Sun
        now = new Date(2026, 6, 6 + dayOffset); // July 6th is Monday
        const timeParts = sim.time.split(":");
        now.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]), 0);
    }
    
    // Update next class preview first so it's always up-to-date
    const nextClassInfo = getNextClassInfo(now);
    const nextClassNameEl = document.getElementById("live-next-class-name");
    const nextClassTimeEl = document.getElementById("live-next-class-time");
    
    if (nextClassInfo) {
        nextClassNameEl.textContent = nextClassInfo.name;
        nextClassTimeEl.textContent = `${nextClassInfo.day} @ ${nextClassInfo.time}`;
    } else {
        nextClassNameEl.textContent = "None";
        nextClassTimeEl.textContent = "--";
    }
    
    const currentDayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentSeconds = now.getSeconds();
    
    const timeStr = `${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;
    const totalMinutesNow = currentHours * 60 + currentMinutes;
    
    const badge = document.getElementById("live-status-badge");
    const classTitle = document.getElementById("live-class-title");
    const classTime = document.getElementById("live-class-time");
    const classRoom = document.getElementById("live-class-room");
    const classFaculty = document.getElementById("live-class-faculty");
    const timerCountdown = document.getElementById("timer-countdown");
    const timerLabelText = document.getElementById("timer-label-text");
    const timeWrapper = document.getElementById("live-class-time-wrapper");
    const roomWrapper = document.getElementById("live-class-room-wrapper");
    
    // Clear active classes styling in grids & mobile list rows
    document.querySelectorAll(".slot-card, .mobile-slot-row").forEach(el => el.classList.remove("active-class"));
    
    // Check if weekend (Saturday = 6, Sunday = 0)
    if (currentDayOfWeek === 0 || currentDayOfWeek === 6) {
        badge.className = "status-badge free";
        badge.textContent = "Weekend";
        classTitle.textContent = "Weekend - No Classes";
        classTime.textContent = "";
        classRoom.textContent = "";
        classFaculty.textContent = "";
        if (timeWrapper) timeWrapper.style.display = "none";
        if (roomWrapper) roomWrapper.style.display = "none";
        if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
        timerLabelText.textContent = "Next Class in:";
        
        // Calculate countdown to Monday 08:20
        let daysToMonday = currentDayOfWeek === 0 ? 1 : 2;
        let targetMonday = new Date(now);
        targetMonday.setDate(now.getDate() + daysToMonday);
        targetMonday.setHours(8, 20, 0, 0);
        
        const diffMs = targetMonday - now;
        timerCountdown.textContent = formatDuration(diffMs);
        return;
    }
    
    // Regular Weekday (Mon = 1, Tue = 2, Wed = 3, Thu = 4, Fri = 5)
    const dayId = currentDayOfWeek;
    const schedule = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
    const dayGrid = TIMETABLE_GRID[dayId] || {};
    
    // Find if there is an active class or break, or if classes are over
    let activeItem = null;
    let nextItem = null;
    
    for (let i = 0; i < schedule.length; i++) {
        const item = schedule[i];
        const startMin = timeToMinutes(item.start);
        const endMin = timeToMinutes(item.end);
        
        if (totalMinutesNow >= startMin && totalMinutesNow < endMin) {
            activeItem = item;
            nextItem = schedule[i + 1] || null;
            break;
        } else if (totalMinutesNow < startMin) {
            // Found a future item, so the previous must have just ended, meaning we are between classes
            nextItem = item;
            break;
        }
    }
    
    // Case 1: Before school starts (< 08:20)
    if (!activeItem && totalMinutesNow < timeToMinutes(schedule[0].start)) {
        badge.className = "status-badge free";
        badge.textContent = "Morning";
        classTitle.textContent = "Classes Haven't Started";
        classTime.textContent = "";
        classRoom.textContent = "";
        classFaculty.textContent = "";
        if (timeWrapper) timeWrapper.style.display = "none";
        if (roomWrapper) roomWrapper.style.display = "none";
        if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
        timerLabelText.textContent = "Starts in:";
        
        const target = new Date(now);
        const startParts = schedule[0].start.split(":");
        target.setHours(parseInt(startParts[0]), parseInt(startParts[1]), 0);
        timerCountdown.textContent = formatDuration(target - now);
        return;
    }
    
    // Case 2: After school ends (no active item and no next item for today)
    if (!activeItem && !nextItem) {
        badge.className = "status-badge free";
        badge.textContent = "Finished";
        classTitle.textContent = "Classes Done for Today";
        classTime.textContent = "See you tomorrow!";
        classRoom.textContent = "";
        classFaculty.textContent = "";
        if (timeWrapper) timeWrapper.style.display = "flex";
        if (roomWrapper) roomWrapper.style.display = "none";
        if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
        timerLabelText.textContent = "Next Class in:";
        
        // Find next day's schedule (handle Friday->Monday)
        let daysToNext = 1;
        if (dayId === 5) daysToNext = 3; // Fri -> Mon is 3 days
        
        let targetNextDay = new Date(now);
        targetNextDay.setDate(now.getDate() + daysToNext);
        // Start of class is 8:20
        const nextDayId = targetNextDay.getDay();
        const nextSched = nextDayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
        const nextStart = nextSched[0].start.split(":");
        targetNextDay.setHours(parseInt(nextStart[0]), parseInt(nextStart[1]), 0, 0);
        
        timerCountdown.textContent = formatDuration(targetNextDay - now);
        return;
    }
    
    // Case 4: We are in a transition gap between classes/breaks
    if (!activeItem && nextItem) {
        badge.className = "status-badge free";
        badge.textContent = "TRANSITION";
        classTitle.textContent = "Interval / Transition";
        classTime.textContent = `Next Period: ${nextItem.start}`;
        classRoom.textContent = "";
        classFaculty.textContent = "";
        if (timeWrapper) timeWrapper.style.display = "flex";
        if (roomWrapper) roomWrapper.style.display = "none";
        if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
        timerLabelText.textContent = "Next Class in:";
        
        const target = new Date(now);
        const startParts = nextItem.start.split(":");
        target.setHours(parseInt(startParts[0]), parseInt(startParts[1]), 0);
        timerCountdown.textContent = formatDuration(target - now);
        return;
    }
    
    // Case 3: We are inside an active class or break slot
    if (activeItem) {
        const endParts = activeItem.end.split(":");
        const endTarget = new Date(now);
        endTarget.setHours(parseInt(endParts[0]), parseInt(endParts[1]), 0);
        const timeRemainingMs = endTarget - now;
        
        if (activeItem.type === "break") {
            // It's a recess or lunch
            badge.className = "status-badge free";
            badge.textContent = activeItem.name.toUpperCase();
            classTitle.textContent = `${activeItem.name} Break`;
            classTime.textContent = activeItem.label;
            classRoom.textContent = "";
            classFaculty.textContent = "";
            if (timeWrapper) timeWrapper.style.display = "flex";
            if (roomWrapper) roomWrapper.style.display = "none";
            if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
            timerLabelText.textContent = "Ends in:";
            timerCountdown.textContent = formatDuration(timeRemainingMs);
        } else {
            // It's a class slot
            const slotId = activeItem.id;
            const slotConfig = dayGrid[slotId];
            
            // For spanned classes (look backwards to find the spanning parent slot)
            let actualSlotConfig = slotConfig;
            let actualSlotId = slotId;
            if (slotConfig === null) {
                for (let prevId = slotId - 1; prevId >= 1; prevId--) {
                    const prevConfig = dayGrid[prevId];
                    if (prevConfig && prevConfig.span && (prevId + prevConfig.span > slotId)) {
                        actualSlotConfig = prevConfig;
                        actualSlotId = prevId;
                        break;
                    }
                }
            }
            
            const details = getSlotRenderDetails(actualSlotConfig, dayId, actualSlotId);
            
            if (details) {
                badge.className = "status-badge live";
                badge.textContent = "ONGOING";
                
                let title = details.name;
                let room = details.room;
                let faculty = typeof details.faculty === 'string' ? details.faculty : 'Multiple';
                
                if (actualSlotConfig.isBatchSplit && state.selectedBatch === "all") {
                    const bA = details.batches["A"];
                    const bB = details.batches["B"];
                    title = `${bA.shortName}/${bB.shortName} Labs`;
                    room = `A:${bA.room} | B:${bB.room}`;
                    faculty = "Batch A/B Faculty";
                }
                
                classTitle.textContent = title;
                classTime.textContent = activeItem.label;
                classRoom.textContent = room;
                classFaculty.textContent = faculty;
                if (timeWrapper) timeWrapper.style.display = "flex";
                if (roomWrapper) roomWrapper.style.display = "flex";
                if (classFaculty && classFaculty.parentElement) {
                    classFaculty.parentElement.style.display = "flex";
                }
                timerLabelText.textContent = "Ends in:";
                timerCountdown.textContent = formatDuration(timeRemainingMs);
                
                // Highlight the active card in the desktop grid
                const activeCard = document.querySelector(`.slot-card[data-day="${dayId}"][data-slot="${actualSlotId}"]`);
                if (activeCard) {
                    activeCard.classList.add("active-class");
                }
                
                // Highlight the active row in the mobile view
                const activeRow = document.querySelector(`.mobile-slot-row[data-day="${dayId}"][data-slot="${actualSlotId}"]`);
                if (activeRow) {
                    activeRow.classList.add("active-class");
                }
            } else {
                // Unscheduled period (No Class)
                badge.className = "status-badge free";
                badge.textContent = "NO CLASS";
                classTitle.textContent = "No Class Scheduled";
                classTime.textContent = activeItem.label;
                classRoom.textContent = "";
                classFaculty.textContent = "";
                if (timeWrapper) timeWrapper.style.display = "flex";
                if (roomWrapper) roomWrapper.style.display = "none";
                if (classFaculty && classFaculty.parentElement) classFaculty.parentElement.style.display = "none";
                timerLabelText.textContent = "Next Class in:";
                timerCountdown.textContent = formatDuration(timeRemainingMs);
            }
        }
    }
}

// Convert Milliseconds to Human readable text
function formatDuration(ms) {
    const totalSecs = Math.floor(ms / 1000);
    if (totalSecs <= 0) return "00m 00s";
    
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    
    if (hours > 0) {
        return `${hours}h ${mins}m`;
    } else {
        return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    }
}

// Inject Time Demo Mode Controls
function injectDemoControls() {
    const simDrawer = document.getElementById("sim-drawer");
    const simToggle = document.getElementById("sim-toggle");
    if (!simDrawer || !simToggle) return;
    
    simToggle.addEventListener("click", () => {
        const isHidden = simDrawer.style.display === "none";
        simDrawer.style.display = isHidden ? "flex" : "none";
        simToggle.classList.toggle("active-btn", isHidden);
    });
    
    simDrawer.innerHTML = `
        <div class="sandbox-header" style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="sandbox-title" style="font-size: 0.85rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;">🧪 Time Simulation Sandbox</span>
        </div>
        <div class="sandbox-controls" style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="select-wrapper sim-select-wrapper">
                <select id="sim-day-select" class="custom-select sim-select">
                    <option value="current">Actual Day</option>
                    <option value="1">Monday</option>
                    <option value="2">Tuesday</option>
                    <option value="3">Wednesday</option>
                    <option value="4">Thursday</option>
                    <option value="5">Friday</option>
                    <option value="6">Saturday</option>
                    <option value="7">Sunday</option>
                </select>
            </div>
            <input type="time" id="sim-time-input" value="08:20" class="custom-select sim-input" disabled>
            <button id="reset-sim-btn" class="contact-btn reset-btn" style="display:none; margin: 0; padding: 0.35rem 0.85rem;">Reset</button>
        </div>
    `;
    
    const daySelect = document.getElementById("sim-day-select");
    const timeInput = document.getElementById("sim-time-input");
    const resetBtn = document.getElementById("reset-sim-btn");
    
    function triggerSimUpdate() {
        if (daySelect.value === "current") {
            state.currentTimeSimulation = null;
            timeInput.disabled = true;
            resetBtn.style.display = "none";
        } else {
            state.currentTimeSimulation = {
                day: parseInt(daySelect.value),
                time: timeInput.value
            };
            timeInput.disabled = false;
            resetBtn.style.display = "inline-block";
        }
        renderMobileTabs();
        updateLiveTracker();
    }
    
    daySelect.addEventListener("change", triggerSimUpdate);
    timeInput.addEventListener("input", triggerSimUpdate);
    
    resetBtn.addEventListener("click", () => {
        daySelect.value = "current";
        triggerSimUpdate();
    });
}

// -------------------------------------------------------------
// 5. CALENDAR EXPORT (ICS)
// -------------------------------------------------------------

function downloadICS() {
    let icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//MBCET//S3 EE Class Timetable//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH"
    ];
    
    // Calendar events start date matching weekdays on or after 2026-07-01
    // Weekday map for start dates:
    // Wed = July 1 (2026-07-01)
    // Thu = July 2 (2026-07-02)
    // Fri = July 3 (2026-07-03)
    // Mon = July 6 (2026-07-06)
    // Tue = July 7 (2026-07-07)
    const baseStartDateMap = {
        1: "20260706", // Monday
        2: "20260707", // Tuesday
        3: "20260701", // Wednesday
        4: "20260702", // Thursday
        5: "20260703"  // Friday
    };
    
    // Semster end date (RRULE UNTIL format)
    const untilDate = "20261130T235959Z";
    
    DAYS.forEach(day => {
        const schedule = day.id === 5 ? SCHEDULES.friday : SCHEDULES.default;
        const gridRowConfig = TIMETABLE_GRID[day.id] || {};
        
        schedule.forEach(schedItem => {
            if (schedItem.type === "break") return;
            
            const slotId = schedItem.id;
            const slotConfig = gridRowConfig[slotId];
            
            // Skip spanned slots so they aren't duplicate
            if (slotConfig === null) return;
            
            const details = getSlotRenderDetails(slotConfig, day.id, slotId);
            
            if (details) {
                // If it's a lab slot split, handle both or the filtered one
                if (slotConfig.isBatchSplit && state.selectedBatch === "all") {
                    // Export both batches as separate events
                    exportSingleIcsEvent(icsContent, details.batches["A"], day.id, schedItem, baseStartDateMap, untilDate, "A");
                    exportSingleIcsEvent(icsContent, details.batches["B"], day.id, schedItem, baseStartDateMap, untilDate, "B");
                } else {
                    // Export standard single event
                    exportSingleIcsEvent(icsContent, details, day.id, schedItem, baseStartDateMap, untilDate, state.selectedBatch !== "all" ? state.selectedBatch : "");
                }
            }
        });
    });
    
    icsContent.push("END:VCALENDAR");
    
    const icsText = icsContent.join("\r\n");
    const blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `S3_EE_Timetable_${state.selectedBatch !== "all" ? 'Batch_' + state.selectedBatch : 'All'}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportSingleIcsEvent(icsArray, details, dayId, schedItem, startDateMap, untilDate, batchLabel) {
    const dateStr = startDateMap[dayId];
    
    // Timing formatting (HH:MM -> HHMM00)
    const formatTime = (t) => t.replace(":", "") + "00";
    const startTimeStr = formatTime(schedItem.start);
    
    // Resolve lab spans (duration)
    let endTimeStr = formatTime(schedItem.end);
    if (details.span > 1) {
        // If it's a spanned lab, calculate end time based on the corresponding ending slot ID
        const daySched = dayId === 5 ? SCHEDULES.friday : SCHEDULES.default;
        const endSlot = daySched.find(s => s.id === schedItem.id + (details.span - 1));
        if (endSlot) {
            endTimeStr = formatTime(endSlot.end);
        }
    }
    
    const dtStart = `${dateStr}T${startTimeStr}`;
    const dtEnd = `${dateStr}T${endTimeStr}`;
    
    // Map dayId to ICS RRULE day format
    const icsDays = { 1: "MO", 2: "TU", 3: "WE", 4: "TH", 5: "FR" };
    const rruleDay = icsDays[dayId];
    
    const summary = `${details.shortName} ${batchLabel ? `(${batchLabel})` : ''}`.trim();
    
    // Format description field
    const description = `Course: ${details.name}\\nCode: ${details.code}\\nFaculty: ${details.faculty}\\nRoom: ${details.room}\\nRemarks: ${details.remarks || 'None'}`;
    
    const uid = `s3ee-mbcet-${dayId}-${schedItem.id}-${batchLabel || 'all'}-${dtStart}@mbcet.ac.in`;
    
    icsArray.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
        `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
        `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
        `RRULE:FREQ=WEEKLY;UNTIL=${untilDate};BYDAY=${rruleDay}`,
        `SUMMARY:${summary}`,
        `LOCATION:Room ${details.room}`,
        `DESCRIPTION:${description}`,
        "END:VEVENT"
    );
}

// -------------------------------------------------------------
// 6. EVENT LISTENERS SETUP
// -------------------------------------------------------------

function setupEventListeners() {
    // Theme toggle
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
    
    // Batch Selector
    document.querySelectorAll("#batch-selector button").forEach(btn => {
        btn.addEventListener("click", (e) => {
            document.querySelectorAll("#batch-selector button").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            state.selectedBatch = e.target.dataset.batch;
            
            // Re-render
            renderDesktopGrid();
            renderMobileTabs();
            updateLiveTracker();
        });
    });
    
    // Minors Dropdown
    document.getElementById("minor-select").addEventListener("change", (e) => {
        state.selectedMinor = e.target.value;
        
        // Re-render
        renderDesktopGrid();
        renderMobileTabs();
        updateLiveTracker();
    });
    
    // Mobile Tabs Switching
    document.querySelectorAll("#mobile-days-tabs button").forEach(btn => {
        btn.addEventListener("click", (e) => {
            document.querySelectorAll("#mobile-days-tabs button").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            const selectedDay = e.target.dataset.day;
            document.querySelectorAll(".mobile-day-pane").forEach(pane => pane.classList.remove("active"));
            document.getElementById(`mobile-day-${selectedDay}`).classList.add("active");
        });
    });
    
    // Export and Print buttons
    document.getElementById("export-calendar-btn").addEventListener("click", downloadICS);
    document.getElementById("print-timetable-btn").addEventListener("click", () => {
        window.print();
    });
    
    // Modal controls
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    document.getElementById("detail-modal-overlay").addEventListener("click", (e) => {
        if (e.target.id === "detail-modal-overlay") {
            closeModal();
        }
    });
}
