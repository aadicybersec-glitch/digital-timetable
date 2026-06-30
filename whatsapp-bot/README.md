# S3 EE WhatsApp Timetable Bot 🤖

A 100% free WhatsApp chatbot daemon that reads from the class timetable database and replies to command queries in real-time.

---

## Commands List

Students can text the bot's number with the following case-insensitive commands:

- `!help` or `!start` - Shows the list of available commands.
- `!now` - Show ongoing period details (timing, classroom, teacher, split labs, countdown).
- `!next` - Show upcoming period details (today or next school day).
- `!today` - Displays the timeline schedule of today's classes and breaks.
- `!tomorrow` - Displays the timeline schedule of tomorrow's classes (or Monday, on weekends).
- `!faculty [name]` - Search for a teacher's cabin number, email, and call link.

---

## How to Set Up and Run

### Prerequisites
- Make sure [Node.js](https://nodejs.org) is installed on your computer/server.

### Step 1: Pair your WhatsApp Account
1. Open your terminal in this directory (`whatsapp-bot`).
2. Run the start command:
   ```bash
   npm start
   ```
3. A large QR code will print directly on your terminal.
4. Open WhatsApp on a spare phone, go to **Linked Devices** -> **Link a Device**, and scan the QR code in your terminal.
5. Once paired, the terminal will print `✅ WhatsApp Timetable Bot is active and listening for commands!`.

---

## How to Sync Timetable Database updates

Since the bot database is built from the main website frontend script, if you make changes (adding courses, editing rooms, updating faculty contacts) in `app.js`, you can synchronize the bot instantly in one command:

From the `whatsapp-bot` directory, run:
```bash
npm run sync
```

This will run the sandbox script, evaluate `app.js`, extract the data structures, and overwrite `whatsapp-bot/data.json` automatically!
