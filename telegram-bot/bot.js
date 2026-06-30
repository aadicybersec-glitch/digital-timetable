const fs = require('fs');
const path = require('path');
const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const webpush = require('web-push');

// =============================================================
// CONFIGURATION
// =============================================================
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) {
    console.error('❌ ERROR: TELEGRAM_BOT_TOKEN environment variable is not set!');
    console.error('   Get your token from @BotFather on Telegram.');
    process.exit(1);
}

// Public URL of this Render service (set as env var on Render)
const WEBHOOK_URL = process.env.WEBHOOK_URL;
const PORT = process.env.PORT || 3000;

// =============================================================
// LOAD TIMETABLE DATABASE
// =============================================================
const dataPath = path.join(__dirname, 'data.json');
if (!fs.existsSync(dataPath)) {
    console.error('❌ ERROR: data.json not found! Run "node ../sync-data.js" first.');
    process.exit(1);
}
const DB = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// =============================================================
// TELEGRAM BOT SETUP (Webhook on cloud, Polling locally)
// =============================================================
let bot;

if (WEBHOOK_URL) {
    // ── Cloud (Render) mode: Telegram pushes updates to our Express server
    bot = new TelegramBot(TOKEN);
    bot.setWebHook(`${WEBHOOK_URL}/bot${TOKEN}`)
        .then(() => console.log(`✅ Webhook set to: ${WEBHOOK_URL}/bot${TOKEN}`))
        .catch(err => console.error('Webhook error:', err));
} else {
    // ── Local mode: Bot polls Telegram for updates
    bot = new TelegramBot(TOKEN, { polling: true });
    console.log('📡 Running in polling mode (local development)');
}

// =============================================================
// WEB PUSH NOTIFICATION SETUP
// =============================================================
const vapidKeysPath = path.join(__dirname, 'vapid-keys.json');
let vapidKeys;
if (fs.existsSync(vapidKeysPath)) {
    vapidKeys = JSON.parse(fs.readFileSync(vapidKeysPath, 'utf8'));
    console.log('🔑 Loaded existing VAPID keys.');
} else {
    vapidKeys = webpush.generateVAPIDKeys();
    fs.writeFileSync(vapidKeysPath, JSON.stringify(vapidKeys, null, 2));
    console.log('🔑 Generated new VAPID keys.');
}

webpush.setVapidDetails(
    'mailto:aadicybersec@gmail.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

const subsPath = path.join(__dirname, 'subscriptions.json');
let subscriptions = [];
if (fs.existsSync(subsPath)) {
    try { subscriptions = JSON.parse(fs.readFileSync(subsPath, 'utf8')); } catch (e) { subscriptions = []; }
}
function saveSubscriptions() {
    fs.writeFileSync(subsPath, JSON.stringify(subscriptions, null, 2));
}
function addSubscription(sub) {
    const exists = subscriptions.some(s => s.endpoint === sub.endpoint);
    if (!exists) {
        subscriptions.push(sub);
        saveSubscriptions();
        console.log(`🔔 New push subscriber! Total: ${subscriptions.length}`);
    }
}

function sendPushNotifications(title, body) {
    if (subscriptions.length === 0) return;
    console.log(`📢 Sending push: "${title}"`);
    const payload = JSON.stringify({ title, body, url: './index.html' });
    for (let i = subscriptions.length - 1; i >= 0; i--) {
        webpush.sendNotification(subscriptions[i], payload).catch(err => {
            if (err.statusCode === 404 || err.statusCode === 410) {
                subscriptions.splice(i, 1);
                saveSubscriptions();
            }
        });
    }
}

// =============================================================
// EXPRESS HTTP SERVER
// =============================================================
const app = express();
app.use(cors());
app.use(bodyParser.json());

// Telegram webhook endpoint
app.post(`/bot${TOKEN}`, (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
});

// Root page — status dashboard
app.get('/', (req, res) => {
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>S3 EE Timetable Bot</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Arial', sans-serif; background: #f5f5f0; min-height: 100vh;
           display: flex; align-items: center; justify-content: center; padding: 1rem; }
    .card { background: #fff; border: 4px solid #000; box-shadow: 8px 8px 0 #000;
            padding: 2rem 2.5rem; max-width: 480px; width: 100%; }
    h1 { font-size: 1.6rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
    .subtitle { font-size: 0.85rem; color: #555; margin-bottom: 1.5rem; }
    .badge { display: inline-block; background: #000; color: #fff; font-size: 0.7rem;
             font-weight: 800; padding: 0.2rem 0.6rem; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 1.5rem; }
    .stat { display: flex; justify-content: space-between; border-bottom: 2px solid #eee;
            padding: 0.6rem 0; font-size: 0.9rem; }
    .stat:last-of-type { border-bottom: none; }
    .stat-label { color: #555; font-weight: 600; }
    .stat-value { font-weight: 800; }
    .green { color: #16a34a; }
    .footer { margin-top: 1.5rem; font-size: 0.75rem; color: #888; }
    .endpoint { background: #f5f5f0; border: 2px solid #000; padding: 0.85rem;
                margin-top: 1.25rem; font-size: 0.8rem; }
    .endpoint code { font-family: monospace; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🤖 S3 EE Timetable Bot</h1>
    <p class="subtitle">MBCET Department of Electrical &amp; Electronics Engineering</p>
    <span class="badge">✅ Server Online</span>
    <div class="stat"><span class="stat-label">Status</span><span class="stat-value green">Running</span></div>
    <div class="stat"><span class="stat-label">Push Subscribers</span><span class="stat-value">${subscriptions.length}</span></div>
    <div class="stat"><span class="stat-label">Webhook Mode</span><span class="stat-value">${WEBHOOK_URL ? 'Active' : 'Polling (local)'}</span></div>
    <div class="stat"><span class="stat-label">Server Time (IST)</span><span class="stat-value">${now}</span></div>
    <div class="endpoint">
      <strong>Available Endpoints:</strong><br><br>
      <code>GET  /health</code> — Health check<br>
      <code>GET  /cron?secret=...</code> — Push ticker<br>
      <code>GET  /api/vapid-public-key</code> — VAPID key<br>
      <code>POST /api/subscribe</code> — Push subscribe
    </div>
    <p class="footer">Telegram: Search your bot username to start chatting.</p>
  </div>
</body>
</html>`);
});

// Health check (used by cron-job.org to keep server alive)
app.get('/health', (req, res) => {
    res.json({ status: 'ok', subscribers: subscriptions.length, time: new Date().toISOString() });
});

// VAPID public key for browser push subscription
app.get('/api/vapid-public-key', (req, res) => {
    res.json({ publicKey: vapidKeys.publicKey });
});

// Register push subscription from browser
app.post('/api/subscribe', (req, res) => {
    const sub = req.body;
    if (sub && sub.endpoint) {
        addSubscription(sub);
        res.status(201).json({ message: 'Subscribed!' });
    } else {
        res.status(400).json({ error: 'Invalid subscription' });
    }
});

// Cron trigger endpoint — called every minute by cron-job.org (free)
app.get('/cron', (req, res) => {
    const secret = process.env.CRON_SECRET || 'mbcet-cron-2026';
    if (req.query.secret !== secret) return res.status(401).json({ error: 'Unauthorized' });
    checkScheduleAndNotify();
    res.json({ status: 'checked', time: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🌐 HTTP server running on port ${PORT}`);
});

// =============================================================
// IST TIME HELPERS
// =============================================================
function getISTDate() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc + 5.5 * 3600000);
}

function timeToMins(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
}

function formatDuration(ms) {
    const s = Math.floor(ms / 1000);
    if (s <= 0) return '0m';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${sec}s`;
    return `${sec}s`;
}

const DAY_NAMES = { 0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday' };

// =============================================================
// TIMETABLE LOGIC
// =============================================================
function getSlotDetails(dayId, slotId) {
    const dayGrid = (DB.TIMETABLE_GRID || {})[dayId] || {};
    let slotCfg = dayGrid[slotId];

    if (slotCfg === null) {
        for (let p = slotId - 1; p >= 1; p--) {
            const prev = dayGrid[p];
            if (prev && prev.span && p + prev.span > slotId) { slotCfg = prev; break; }
        }
    }
    if (!slotCfg) return null;

    if (slotCfg.isBatchSplit) {
        const cA = DB.COURSES[slotCfg.batches['A']];
        const cB = DB.COURSES[slotCfg.batches['B']];
        return {
            isSplit: true,
            A: { name: cA?.name || 'Lab', short: cA?.shortName || 'Lab', room: (slotCfg.rooms || {})['A'] || 'Lab', fac: cA?.faculty || 'Faculty' },
            B: { name: cB?.name || 'Lab', short: cB?.shortName || 'Lab', room: (slotCfg.rooms || {})['B'] || 'Lab', fac: cB?.faculty || 'Faculty' }
        };
    }
    const c = DB.COURSES[slotCfg.code];
    if (!c) return null;
    return { isSplit: false, name: c.name, short: c.shortName, room: slotCfg.room || c.room || DB.CONFIG.roomNo, fac: c.faculty };
}

function getSchedule(dayId) {
    return dayId === 5 ? DB.SCHEDULES.friday : DB.SCHEDULES.default;
}

function getNowMessage() {
    const now = getISTDate();
    const day = now.getDay();
    if (day === 0 || day === 6) return '🌴 *Weekend!* No classes today. Enjoy your break!';

    const schedule = getSchedule(day);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    if (nowMins < timeToMins(schedule[0].start)) {
        const first = schedule[0];
        const target = new Date(now); const [fh, fm] = first.start.split(':'); target.setHours(+fh, +fm, 0);
        return `🌅 *Morning!*\nClasses start at *${first.start}* in ${formatDuration(target - now)}.`;
    }

    let active = null;
    for (const item of schedule) {
        if (nowMins >= timeToMins(item.start) && nowMins < timeToMins(item.end)) { active = item; break; }
    }

    if (!active) {
        const next = schedule.find(i => timeToMins(i.start) > nowMins);
        if (next) {
            const t = new Date(now); const [nh, nm] = next.start.split(':'); t.setHours(+nh, +nm, 0);
            return `⏳ *Gap / Transition*\nNext class at *${next.start}* in ${formatDuration(t - now)}.`;
        }
        return '🏁 *Classes finished for today!* See you tomorrow.';
    }

    const endT = new Date(now); const [eh, em] = active.end.split(':'); endT.setHours(+eh, +em, 0);
    const remaining = endT - now;

    if (active.type === 'break') {
        return `☕ *${active.name.toUpperCase()} BREAK*\n🕒 ${active.label}\n⏳ Ends in *${formatDuration(remaining)}*`;
    }

    const d = getSlotDetails(day, active.id);
    if (!d) return `🆓 *Free Slot ${active.id}*\n🕒 ${active.label}\n⏳ Ends in *${formatDuration(remaining)}*`;

    if (d.isSplit) {
        return `🧪 *Slot ${active.id} — Labs (${active.label})*\n⏳ Ends in *${formatDuration(remaining)}*\n\n*Batch A:* ${d.A.name}\n📍 Room ${d.A.room} · ${d.A.fac}\n\n*Batch B:* ${d.B.name}\n📍 Room ${d.B.room} · ${d.B.fac}`;
    }
    return `📚 *Slot ${active.id} — ${d.short} (${active.label})*\n📖 ${d.name}\n📍 Room ${d.room}\n👤 ${d.fac}\n⏳ Ends in *${formatDuration(remaining)}*`;
}

function getNextMessage() {
    const now = getISTDate();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const day = now.getDay();

    function findNextClass(dayId, afterMins) {
        const sched = getSchedule(dayId);
        for (const item of sched) {
            if (item.type === 'class' && timeToMins(item.start) > afterMins) {
                const d = getSlotDetails(dayId, item.id);
                if (d) return { item, d };
            }
        }
        return null;
    }

    if (day === 0 || day === 6) {
        const n = findNextClass(1, -1);
        return n ? `➡️ *Next class (Monday):*\n*${n.d.short}* — ${n.item.start}–${n.item.end}\n📍 Room ${n.d.room}` : 'No classes found.';
    }

    const today = findNextClass(day, nowMins);
    if (today) return `➡️ *Next class (Today):*\n*${today.d.short}* — ${today.item.start}–${today.item.end}\n📍 Room ${today.d.room}`;

    const nextDay = day === 5 ? 1 : day + 1;
    const tmr = findNextClass(nextDay, -1);
    const label = day === 5 ? 'Monday' : 'Tomorrow';
    return tmr ? `➡️ *Next class (${label}):*\n*${tmr.d.short}* — ${tmr.item.start}–${tmr.item.end}\n📍 Room ${tmr.d.room}` : 'No upcoming classes.';
}

function getDayMessage(dayId) {
    const sched = getSchedule(dayId);
    let msg = `📅 *${DAY_NAMES[dayId].toUpperCase()} SCHEDULE*\n\n`;
    for (const item of sched) {
        if (item.type === 'break') {
            msg += `☕ *${item.name}* (${item.start}–${item.end})\n`;
        } else {
            const d = getSlotDetails(dayId, item.id);
            msg += `*Slot ${item.id}* (${item.start}–${item.end}): `;
            if (!d) { msg += `_Free_\n`; continue; }
            if (d.isSplit) {
                msg += `🧪 Labs\n  A: ${d.A.short} · Rm ${d.A.room}\n  B: ${d.B.short} · Rm ${d.B.room}\n`;
            } else {
                msg += `${d.short} · Rm ${d.room}\n`;
            }
        }
    }
    return msg;
}

function getFacultyMessage(query) {
    if (!query) return '❌ Usage: `/faculty name`\nExample: `/faculty shaju`';
    const results = (DB.FACULTY || []).filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
    if (!results.length) return `🔍 No faculty found for: "${query}"`;
    return results.map(f =>
        `👤 *${f.name}*\n📍 ${f.room}\n✉️ ${f.email}\n📞 ${f.phone}${f.role ? '\n🛡️ ' + f.role : ''}`
    ).join('\n\n');
}

// =============================================================
// 5-MINUTE CLASS WARNING (Push Notifications)
// =============================================================
let lastNotifiedSlot = '';

function checkScheduleAndNotify() {
    const now = getISTDate();
    const day = now.getDay();
    if (day === 0 || day === 6) return;

    const nowMins = now.getHours() * 60 + now.getMinutes();
    const dateStr = now.toDateString();

    for (const item of getSchedule(day)) {
        if (item.type !== 'class') continue;
        const diff = timeToMins(item.start) - nowMins;
        if (diff === 5) {
            const key = `${day}-${item.id}-${dateStr}`;
            if (lastNotifiedSlot !== key) {
                lastNotifiedSlot = key;
                const d = getSlotDetails(day, item.id);
                if (!d) break;
                const title = d.isSplit ? '🧪 Labs Starting Soon!' : `📚 ${d.short} in 5 mins!`;
                const body = d.isSplit
                    ? `A: ${d.A.short} (${d.A.room}) | B: ${d.B.short} (${d.B.room})`
                    : `Room ${d.room} · ${d.fac}`;
                sendPushNotifications(title, body);
            }
            break;
        }
    }
}

// Run ticker every 30 seconds (backup — cron-job.org also calls /cron every minute)
setInterval(checkScheduleAndNotify, 30000);

// =============================================================
// TELEGRAM COMMAND HANDLERS
// =============================================================
const HELP_TEXT = `🤖 *S3 EE Timetable Bot — MBCET*

Commands:
/now — Current class or break
/next — Upcoming class
/today — Full today's schedule
/tomorrow — Tomorrow's schedule
/faculty \\[name\\] — Search faculty info

_Example:_ /faculty shaju

_Powered by the S3 EE Digital Timetable_`;

function handleCommand(chatId, text) {
    const lower = text.trim().toLowerCase();
    const opts = { parse_mode: 'Markdown' };

    if (lower === '/start' || lower === '/help') {
        bot.sendMessage(chatId, HELP_TEXT, opts);

    } else if (lower === '/now') {
        bot.sendMessage(chatId, getNowMessage(), opts);

    } else if (lower === '/next') {
        bot.sendMessage(chatId, getNextMessage(), opts);

    } else if (lower === '/today') {
        const now = getISTDate();
        const day = now.getDay();
        if (day === 0 || day === 6) {
            bot.sendMessage(chatId, '🌴 *Weekend!* Here\'s Monday\'s schedule:\n\n' + getDayMessage(1), opts);
        } else {
            bot.sendMessage(chatId, getDayMessage(day), opts);
        }

    } else if (lower === '/tomorrow') {
        const now = getISTDate();
        const day = now.getDay();
        const nextDay = day === 5 ? 1 : day === 6 ? 1 : day + 1;
        bot.sendMessage(chatId, getDayMessage(nextDay), opts);

    } else if (lower.startsWith('/faculty')) {
        const query = text.substring(8).trim();
        bot.sendMessage(chatId, getFacultyMessage(query), opts);

    } else {
        // Unknown command - show help
        bot.sendMessage(chatId, '❓ Unknown command. Send /help to see available commands.', opts);
    }
}

bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    if (!text) return;

    // Support both /command and !command styles
    const normalized = text.startsWith('!') ? '/' + text.slice(1) : text;
    handleCommand(chatId, normalized);
});

bot.on('polling_error', (err) => console.error('[Polling Error]', err.message));

console.log('✅ S3 EE Timetable Telegram Bot is running!');
