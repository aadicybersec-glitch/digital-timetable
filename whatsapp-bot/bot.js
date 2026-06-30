const fs = require('fs');
const path = require('path');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// Load shared timetable database
const dataPath = path.join(__dirname, 'data.json');
if (!fs.existsSync(dataPath)) {
    console.error('Error: data.json database not found! Run the extraction script first.');
    process.exit(1);
}
const DB = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Helper: Get current time converted to India Standard Time (IST - UTC+5:30)
function getISTDate() {
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 mins
    return new Date(utcTime + istOffset);
}

// Convert "HH:MM" to minutes from midnight
function timeToMinutes(timeStr) {
    const parts = timeStr.split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

// Format duration from milliseconds to "Xm Ys"
function formatDuration(ms) {
    const totalSecs = Math.floor(ms / 1000);
    if (totalSecs <= 0) return "00m 00s";
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    
    if (hours > 0) {
        return `${hours}h ${mins}m`;
    }
    return `${mins}m ${secs}s`;
}

// Helper: Get details of a course at a specific slot
function getSlotDetails(dayId, slotId) {
    const dayGrid = DB.TIMETABLE_GRID[dayId] || {};
    let slotConfig = dayGrid[slotId];
    
    // Handle spanned classes (e.g. LSD / LSD Labs)
    let actualSlotId = slotId;
    if (slotConfig === null) {
        for (let prevId = slotId - 1; prevId >= 1; prevId--) {
            const prevConfig = dayGrid[prevId];
            if (prevConfig && prevConfig.span && (prevId + prevConfig.span > slotId)) {
                slotConfig = prevConfig;
                actualSlotId = prevId;
                break;
            }
        }
    }
    
    if (!slotConfig) return null;
    
    if (slotConfig.isBatchSplit) {
        // Return split lab info
        const bA = DB.COURSES[slotConfig.batches["A"]];
        const bB = DB.COURSES[slotConfig.batches["B"]];
        return {
            isSplit: true,
            batches: {
                A: { name: bA ? bA.name : 'Unknown', shortName: bA ? bA.shortName : 'Lab', room: slotConfig.rooms ? slotConfig.rooms["A"] : 'Lab', faculty: bA ? bA.faculty : 'Faculty' },
                B: { name: bB ? bB.name : 'Unknown', shortName: bB ? bB.shortName : 'Lab', room: slotConfig.rooms ? slotConfig.rooms["B"] : 'Lab', faculty: bB ? bB.faculty : 'Faculty' }
            }
        };
    }
    
    const course = DB.COURSES[slotConfig.code];
    if (!course) return null;
    
    return {
        isSplit: false,
        name: course.name,
        shortName: course.shortName,
        room: slotConfig.room || course.room || DB.CONFIG.roomNo,
        faculty: course.faculty
    };
}

// -------------------------------------------------------------
// BOT COMMAND IMPLEMENTATIONS
// -------------------------------------------------------------

function getHelpMessage() {
    return `🤖 *MBCET S3 EE Class Timetable Bot* 🤖

Send any of the following commands:
• *!now* - Show currently ongoing class/break details.
• *!next* - Show details of the upcoming class.
• *!today* - List today's full schedule.
• *!tomorrow* - List tomorrow's full schedule.
• *!faculty [name]* - Search faculty contacts/cabin details.

_Reuses database from the digital offline web app._`;
}

function getOngoingClassMessage() {
    const now = getISTDate();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const totalMinutesNow = now.getHours() * 60 + now.getMinutes();
    
    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return "🌴 *Weekend:* No classes today. Enjoy your break!";
    }
    
    const schedule = dayOfWeek === 5 ? DB.SCHEDULES.friday : DB.SCHEDULES.default;
    
    // Case 1: Before school starts
    const firstItem = schedule[0];
    if (totalMinutesNow < timeToMinutes(firstItem.start)) {
        const target = new Date(now);
        const startParts = firstItem.start.split(":");
        target.setHours(parseInt(startParts[0]), parseInt(startParts[1]), 0);
        return `🌅 *Morning:* Classes haven't started yet.\n🕒 First period starts at *${firstItem.start}* (in ${formatDuration(target - now)}).`;
    }
    
    // Scan schedule
    let activeItem = null;
    for (let i = 0; i < schedule.length; i++) {
        const item = schedule[i];
        const startMin = timeToMinutes(item.start);
        const endMin = timeToMinutes(item.end);
        if (totalMinutesNow >= startMin && totalMinutesNow < endMin) {
            activeItem = item;
            break;
        }
    }
    
    // Case 2: In a transition gap
    if (!activeItem) {
        let nextItem = null;
        for (let i = 0; i < schedule.length; i++) {
            const item = schedule[i];
            if (totalMinutesNow < timeToMinutes(item.start)) {
                nextItem = item;
                break;
            }
        }
        
        if (nextItem) {
            const target = new Date(now);
            const startParts = nextItem.start.split(":");
            target.setHours(parseInt(startParts[0]), parseInt(startParts[1]), 0);
            return `⏳ *Interval / Transition:*\n🕒 Next class starts at *${nextItem.start}* (in ${formatDuration(target - now)}).`;
        } else {
            return "🏁 *Finished:* Classes are done for today. See you tomorrow!";
        }
    }
    
    // Case 3: Inside a break
    const endParts = activeItem.end.split(":");
    const endTarget = new Date(now);
    endTarget.setHours(parseInt(endParts[0]), parseInt(endParts[1]), 0);
    const timeRemainingMs = endTarget - now;
    
    if (activeItem.type === "break") {
        return `☕ *${activeItem.name.toUpperCase()} BREAK*\n🕒 Timing: ${activeItem.label}\n⏳ Ends in: *${formatDuration(timeRemainingMs)}*`;
    }
    
    // Case 4: Inside a class slot
    const details = getSlotDetails(dayOfWeek, activeItem.id);
    if (!details) {
        return `🆓 *Free Period*\n🕒 Timing: ${activeItem.label}\n⏳ Ends in: *${formatDuration(timeRemainingMs)}*`;
    }
    
    let msg = `📚 *ONGOING PERIOD (Slot ${activeItem.id})*\n🕒 Timing: ${activeItem.label}\n⏳ Ends in: *${formatDuration(timeRemainingMs)}*\n\n`;
    
    if (details.isSplit) {
        msg += `⚡ *Batch A Labs:*\n  • Sub: ${details.batches.A.name} (${details.batches.A.shortName})\n  • Room: ${details.batches.A.room}\n  • Fac: ${details.batches.A.faculty}\n\n`;
        msg += `⚡ *Batch B Labs:*\n  • Sub: ${details.batches.B.name} (${details.batches.B.shortName})\n  • Room: ${details.batches.B.room}\n  • Fac: ${details.batches.B.faculty}`;
    } else {
        msg += `💡 *Subject:* ${details.name} (${details.shortName})\n📍 *Classroom:* Room ${details.room}\n👤 *Instructor:* ${details.faculty}`;
    }
    
    return msg;
}

function getNextClassMessage() {
    const now = getISTDate();
    const dayOfWeek = now.getDay();
    const totalMinutesNow = now.getHours() * 60 + now.getMinutes();
    
    // Find next actual class (helper)
    function findNextClass(dayId, startMin) {
        const schedule = dayId === 5 ? DB.SCHEDULES.friday : DB.SCHEDULES.default;
        for (let i = 0; i < schedule.length; i++) {
            const item = schedule[i];
            if (item.type === "class") {
                const startMinVal = timeToMinutes(item.start);
                if (startMinVal >= startMin) {
                    const details = getSlotDetails(dayId, item.id);
                    if (details) return { item, details };
                }
            }
        }
        return null;
    }
    
    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        const next = findNextClass(1, 0); // Monday morning
        if (next) {
            return `➡️ *Next Upcoming Class (Monday):*\n💡 *${next.details.name} (${next.details.shortName})*\n🕒 Time: ${next.item.start} - ${next.item.end}\n📍 Room: ${next.details.room}`;
        }
        return "No classes found.";
    }
    
    // 1. Search remaining classes today
    const nextToday = findNextClass(dayOfWeek, totalMinutesNow);
    if (nextToday) {
        return `➡️ *Next Upcoming Class (Today):*\n💡 *${nextToday.details.name} (${nextToday.details.shortName})*\n🕒 Time: ${nextToday.item.start} - ${nextToday.item.end}\n📍 Room: ${nextToday.details.room}`;
    }
    
    // 2. Classes done for today. Get first class of next school day.
    let daysToNext = (dayOfWeek === 5) ? 3 : 1; // Friday -> Monday
    const nextDayOfWeek = (dayOfWeek + daysToNext) % 7;
    const nextDayName = (dayOfWeek === 5) ? "Monday" : "Tomorrow";
    
    const nextSchoolDay = findNextClass(nextDayOfWeek, 0);
    if (nextSchoolDay) {
        return `➡️ *Next Upcoming Class (${nextDayName}):*\n💡 *${nextSchoolDay.details.name} (${nextSchoolDay.details.shortName})*\n🕒 Time: ${nextSchoolDay.item.start} - ${nextSchoolDay.item.end}\n📍 Room: ${nextSchoolDay.details.room}`;
    }
    
    return "No upcoming classes scheduled.";
}

function getDayScheduleMessage(dayId, label) {
    const schedule = dayId === 5 ? DB.SCHEDULES.friday : DB.SCHEDULES.default;
    let msg = `📅 *SCHEDULE FOR ${label.toUpperCase()}*\n\n`;
    
    schedule.forEach(item => {
        if (item.type === "break") {
            msg += `☕ *${item.name}* (${item.start} - ${item.end})\n`;
        } else {
            const details = getSlotDetails(dayId, item.id);
            msg += `Slot ${item.id} (${item.start} - ${item.end}): `;
            if (details) {
                if (details.isSplit) {
                    msg += `🧪 Labs (A: ${details.batches.A.shortName} in ${details.batches.A.room} / B: ${details.batches.B.shortName} in ${details.batches.B.room})\n`;
                } else {
                    msg += `*${details.shortName}* (Room ${details.room})\n`;
                }
            } else {
                msg += `_Free_\n`;
            }
        }
    });
    
    return msg;
}

function searchFacultyMessage(query) {
    if (!query) {
        return "❌ Please specify a faculty name. Example: `!faculty shaju`";
    }
    
    const results = DB.FACULTY.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
    
    if (results.length === 0) {
        return `🔍 No faculty found matching: "${query}"`;
    }
    
    let msg = `🔍 *FACULTY SEARCH RESULTS (${results.length}):*\n\n`;
    results.forEach(fac => {
        msg += `👤 *${fac.name}*\n`;
        msg += `📍 Cabin/Room: ${fac.room}\n`;
        msg += `✉️ Email: ${fac.email}\n`;
        msg += `📞 Phone: ${fac.phone}\n`;
        if (fac.role) msg += `🛡️ Role: ${fac.role}\n`;
        msg += `\n`;
    });
    
    return msg.trim();
}

// -------------------------------------------------------------
// WHATSAPP CLIENT HANDLERS
// -------------------------------------------------------------

const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: path.join(__dirname, '.wwebjs_auth')
    }),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    console.log('----------------------------------------------------');
    console.log('SCAN THE QR CODE BELOW TO CONNECT THE TIMETABLE BOT:');
    console.log('----------------------------------------------------');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ WhatsApp Timetable Bot is active and listening for commands!');
});

client.on('message', async (msg) => {
    const text = msg.body.trim().toLowerCase();
    
    if (text === '!help' || text === '!start') {
        msg.reply(getHelpMessage());
    } else if (text === '!now') {
        msg.reply(getOngoingClassMessage());
    } else if (text === '!next') {
        msg.reply(getNextClassMessage());
    } else if (text === '!today') {
        const now = getISTDate();
        const days = { 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday", 0: "Sunday" };
        const dayId = now.getDay();
        if (dayId === 0 || dayId === 6) {
            msg.reply("🌴 *Weekend:* No classes today. Showing Monday schedule instead:\n\n" + getDayScheduleMessage(1, "Monday"));
        } else {
            msg.reply(getDayScheduleMessage(dayId, days[dayId]));
        }
    } else if (text === '!tomorrow') {
        const now = getISTDate();
        const days = { 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday", 0: "Sunday" };
        let daysToNext = (now.getDay() === 5) ? 3 : 1; // Fri -> Mon
        if (now.getDay() === 6) daysToNext = 2; // Sat -> Mon
        
        const nextDayOfWeek = (now.getDay() + daysToNext) % 7;
        msg.reply(getDayScheduleMessage(nextDayOfWeek, days[nextDayOfWeek]));
    } else if (text.startsWith('!faculty')) {
        const query = msg.body.substring(8).trim();
        msg.reply(searchFacultyMessage(query));
    }
});

// Initialize client
client.initialize();
