const fs = require('fs');
const path = require('path');
const vm = require('vm');

const appJsPath = path.resolve(__dirname, 'app.js');
console.log('Reading:', appJsPath);
let content = fs.readFileSync(appJsPath, 'utf8');

// Append explicit assignments to 'this' so they are captured by the VM sandbox
content += `\nthis.CONFIG = CONFIG; this.COURSES = COURSES; this.FACULTY = FACULTY; this.DAYS = DAYS; this.SCHEDULES = SCHEDULES; this.TIMETABLE_GRID = TIMETABLE_GRID;`;

// Mock browser globals
const sandbox = {
    document: {
        addEventListener: () => {},
        getElementById: () => ({
            addEventListener: () => {},
            appendChild: () => {},
            style: {},
            classList: { add: () => {}, remove: () => {}, toggle: () => {} }
        }),
        querySelectorAll: () => []
    },
    navigator: {
        serviceWorker: {
            register: () => Promise.resolve()
        }
    },
    localStorage: {
        getItem: () => null,
        setItem: () => {}
    },
    window: {
        addEventListener: () => {},
        location: {
            hostname: 'localhost'
        }
    },
    console: console,
    setTimeout: setTimeout,
    setInterval: setInterval
};

const context = vm.createContext(sandbox);
vm.runInContext(content, context);

const exportedData = {
    CONFIG: sandbox.CONFIG,
    COURSES: sandbox.COURSES,
    FACULTY: sandbox.FACULTY,
    DAYS: sandbox.DAYS,
    SCHEDULES: sandbox.SCHEDULES,
    TIMETABLE_GRID: sandbox.TIMETABLE_GRID
};

const targetDir = path.resolve(__dirname, 'telegram-bot');
fs.mkdirSync(targetDir, { recursive: true });
const targetFile = path.join(targetDir, 'data.json');
fs.writeFileSync(targetFile, JSON.stringify(exportedData, null, 2));
console.log('Successfully exported database to:', targetFile);
