const fs = require('fs');
const path = require('path');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const QRCode = require('qrcode');

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const webpush = require('web-push');

// Store latest QR string for cloud web endpoint
let currentQRString = null;
let botStatus = 'waiting_qr'; // waiting_qr | authenticated | ready

// Load shared timetable database
const dataPath = path.join(__dirname, 'data.json');
if (!fs.existsSync(dataPath)) {
    console.error('Error: data.json database not found! Run the extraction script first.');
    process.exit(1);
}
const DB = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// -------------------------------------------------------------
// WEB PUSH NOTIFICATION SETUP
// -------------------------------------------------------------

// Setup VAPID Keys
const vapidKeysPath = path.join(__dirname, 'vapid-keys.json');
let vapidKeys;
if (fs.existsSync(vapidKeysPath)) {
    vapidKeys = JSON.parse(fs.readFileSync(vapidKeysPath, 'utf8'));
} else {
    vapidKeys = webpush.generateVAPIDKeys();
    fs.writeFileSync(vapidKeysPath, JSON.stringify(vapidKeys, null, 2));
    console.log('✅ Generated new VAPID keys persistent file.');
}

webpush.setVapidDetails(
    'mailto:aadicybersec@gmail.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

// Load and save push subscriptions
const subsPath = path.join(__dirname, 'subscriptions.json');
let subscriptions = [];
if (fs.existsSync(subsPath)) {
    try {
        subscriptions = JSON.parse(fs.readFileSync(subsPath, 'utf8'));
    } catch (e) {
        subscriptions = [];
    }
}

function saveSubscription(sub) {
    const exists = subscriptions.some(s => s.endpoint === sub.endpoint);
    if (!exists) {
        subscriptions.push(sub);
        fs.writeFileSync(subsPath, JSON.stringify(subscriptions, null, 2));
        console.log(`🔔 New subscriber registered. Total: ${subscriptions.length}`);
    }
}

// Initialize Express Server
const app = express();
app.use(cors());
app.use(bodyParser.json());

// API: Get VAPID public key
app.get('/api/vapid-public-key', (req, res) => {
    res.json({ publicKey: vapidKeys.publicKey });
});

// API: Register subscription
app.post('/api/subscribe', (req, res) => {
    const sub = req.body;
    if (sub && sub.endpoint) {
        saveSubscription(sub);
        res.status(201).json({ message: 'Subscribed successfully!' });
    } else {
        res.status(400).json({ error: 'Invalid subscription object' });
    }
});

// QR Code Web Page (for cloud deployment)
// Open /qr in browser to scan the WhatsApp QR code
app.get('/qr', async (req, res) => {
    // Simple secret header/query check to prevent random access
    const secret = process.env.QR_SECRET || 'mbcet-s3ee-2026';
    if (req.query.secret !== secret) {
        return res.status(401).send('<h2>❌ Unauthorized. Add ?secret=YOUR_QR_SECRET to the URL.</h2>');
    }

    if (botStatus === 'ready') {
        return res.send(`
            <!DOCTYPE html><html><head><title>Bot Status</title>
            <meta name="viewport" content="width=device-width,initial-scale=1">
            <style>body{font-family:sans-serif;text-align:center;padding:2rem;background:#f0f9f0;}</style></head>
            <body><h1>✅ Bot is Connected!</h1><p>WhatsApp bot is live and accepting commands. No QR needed.</p></body></html>
        `);
    }

    if (!currentQRString) {
        return res.send(`
            <!DOCTYPE html><html><head><title>Waiting for QR</title>
            <meta http-equiv="refresh" content="5">
            <meta name="viewport" content="width=device-width,initial-scale=1">
            <style>body{font-family:sans-serif;text-align:center;padding:2rem;background:#fffde7;}</style></head>
            <body><h2>⏳ Generating QR Code...</h2><p>Page auto-refreshes every 5 seconds. Please wait.</p></body></html>
        `);
    }

    const qrDataURL = await QRCode.toDataURL(currentQRString, { width: 350 });
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Scan WhatsApp QR</title>
            <meta name="viewport" content="width=device-width,initial-scale=1">
            <meta http-equiv="refresh" content="30">
            <style>
                body { font-family: 'Arial', sans-serif; background: #f0f8ff; display: flex;
                       flex-direction: column; align-items: center; justify-content: center;
                       min-height: 100vh; margin: 0; padding: 1rem; text-align: center; }
                h1 { font-size: 1.5rem; color: #1a1a2e; margin-bottom: 0.25rem; }
                p { color: #555; font-size: 0.9rem; margin-bottom: 1.5rem; }
                img { border: 6px solid #000; border-radius: 8px; box-shadow: 6px 6px 0 #000; max-width: 360px; }
                .warn { background: #fff3cd; border: 2px solid #ffc107; border-radius: 6px;
                        padding: 0.75rem 1rem; margin-top: 1.25rem; font-size: 0.8rem; color: #856404; max-width: 360px; }
            </style>
        </head>
        <body>
            <h1>📱 Connect WhatsApp Bot</h1>
            <p>Open WhatsApp → Linked Devices → Link a Device and scan:</p>
            <img src="${qrDataURL}" alt="WhatsApp QR Code" />
            <div class="warn">⏳ QR expires in ~60 seconds. Page refreshes automatically every 30s.</div>
        </body>
        </html>
    `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🌐 Server running on port ${PORT}`);
    console.log(`🔗 QR Page: http://localhost:${PORT}/qr?secret=${process.env.QR_SECRET || 'mbcet-s3ee-2026'}`);
});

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
// BACKGROUND SCHEDULE TICKER (5 Min Warnings)
// -------------------------------------------------------------

let lastNotifiedSlot = ""; // Format: "day-slot-dateString"

function checkScheduleAndNotify() {
    const now = getISTDate();
    const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    if (dayOfWeek === 0 || dayOfWeek === 6) return; // Skip weekends
    
    const schedule = dayOfWeek === 5 ? DB.SCHEDULES.friday : DB.SCHEDULES.default;
    const totalMinutesNow = now.getHours() * 60 + now.getMinutes();
    const dateString = now.toDateString();
    
    for (let i = 0; i < schedule.length; i++) {
        const item = schedule[i];
        if (item.type === "class") {
            const startMin = timeToMinutes(item.start);
            const diffMin = startMin - totalMinutesNow;
            
            // Check if class starts in exactly 5 minutes (diffMin === 5)
            if (diffMin === 5) {
                const slotKey = `${dayOfWeek}-${item.id}-${dateString}`;
                if (lastNotifiedSlot !== slotKey) {
                    lastNotifiedSlot = slotKey;
                    
                    const details = getSlotDetails(dayOfWeek, item.id);
                    if (!details) continue;
                    
                    let title = "Class Starting Soon!";
                    let body = "";
                    
                    if (details.isSplit) {
                        title = "Labs Starting Soon!";
                        body = `Batch A: ${details.batches.A.shortName} (Room ${details.batches.A.room}) | Batch B: ${details.batches.B.shortName} (Room ${details.batches.B.room}) starts in 5 mins!`;
                    } else {
                        title = `Next Up: ${details.shortName}`;
                        body = `Starts in 5 minutes in Room ${details.room} (${details.faculty})`;
                    }
                    
                    sendPushNotifications(title, body);
                }
                break;
            }
        }
    }
}

function sendPushNotifications(title, body) {
    console.log(`📢 Sending push alerts: "${title}" - "${body}"`);
    const payload = JSON.stringify({ title, body, url: './index.html' });
    
    // Iterate backwards to allow safe removal of dead subscriptions
    for (let i = subscriptions.length - 1; i >= 0; i--) {
        const sub = subscriptions[i];
        webpush.sendNotification(sub, payload)
            .then(() => {
                console.log(`  Sent notification to client endpoint ${i + 1}`);
            })
            .catch(err => {
                console.error(`  Error sending to endpoint ${i + 1}:`, err.statusCode);
                // If endpoint is no longer active (404 or 410 Gone), remove it
                if (err.statusCode === 404 || err.statusCode === 410) {
                    console.log(`  Removing expired subscription ${i + 1}`);
                    subscriptions.splice(i, 1);
                    fs.writeFileSync(subsPath, JSON.stringify(subscriptions, null, 2));
                }
            });
    }
}

// Run schedule ticker check every 30 seconds
setInterval(checkScheduleAndNotify, 30000);

// -------------------------------------------------------------
// BOT COMMAND RESPONSES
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
        return `🆓 *No Class Scheduled*\n🕒 Timing: ${activeItem.label}\n⏳ Ends in: *${formatDuration(timeRemainingMs)}*`;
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

const puppeteerArgs = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--no-first-run',
    '--no-zygote',
    '--single-process',
    '--disable-gpu'
];

const clientConfig = {
    authStrategy: new LocalAuth({
        dataPath: path.join(__dirname, '.wwebjs_auth')
    }),
    puppeteer: {
        args: puppeteerArgs,
        // Use system Chromium on cloud (set via PUPPETEER_EXECUTABLE_PATH env var)
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
    }
};

const client = new Client(clientConfig);

client.on('qr', (qr) => {
    currentQRString = qr;
    botStatus = 'waiting_qr';
    console.log('----------------------------------------------------');
    console.log('SCAN THE QR CODE:');
    console.log('  Local:  Scan terminal QR below');
    console.log(`  Cloud:  Open /qr?secret=${process.env.QR_SECRET || 'mbcet-s3ee-2026'} in your browser`);
    console.log('----------------------------------------------------');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    currentQRString = null;
    botStatus = 'ready';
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
