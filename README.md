# S3 EE Interactive Digital Timetable

A premium, responsive, and interactive digital timetable for the **S3 Electrical and Electronics Engineering (EE)** class at Mar Baselios College of Engineering and Technology (Autonomous). 

Developed based on the physical scanned class schedule for the **2026-2027 Academic Year (Odd Semester)**.

## Key Features

1. **Personalization Controls**:
   - **Batch Filter**: Instantly switch between Batch A, Batch B, or All. Selecting a batch filters out the laboratory classes that you don't belong to.
   - **Minors Selection**: Filter and display your registered minor subject (e.g. Mathematics for Machine Learning, Basics of Computer Systems, etc.) in the timetable grids.
2. **Real-time Tracker**:
   - Computes ongoing classes based on your current time.
   - Displays a countdown timer showing the remaining minutes for the ongoing period or break.
   - Highlights the active class cell on the weekly grid.
3. **Time Simulation Sandbox**:
   - A demo control widget that allows simulating any day and time of the week to preview the timetable's active indicators and trackers.
4. **Interactive Detail Overlays**:
   - Click on any slot to view course codes, categories, timings, faculty, room numbers, and direct buttons to call or email the teachers.
5. **Dynamic Mobile Layout**:
   - Automatically adapts to smaller screens, converting the large weekly grid into a tabbed daily card-based list.
6. **High-Fidelity Print Mode**:
   - Press Ctrl+P or click the print button to get a clean, high-contrast, black-and-white grid perfectly formatted for paper print.
7. **Google/Apple Calendar Integration**:
   - Generate and download a personalized `.ics` file including all your recurring classes, adjusted specifically for your chosen Batch and Minor course, starting from **01/07/2026**.

## How to Run

Since the application has **zero dependencies**, you don't need any complex installation.

### Option 1: Direct File Launch
Double click `index.html` to open it in your browser.

### Option 2: Local Static Server (Recommended)
Running it through a local server ensures consistent module loading on some browsers. Run either of the following commands in the directory:

#### Python
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

#### Node.js
```bash
npx serve
```
Then visit `http://localhost:3000` in your browser.

## File Structure

- `index.html` - UI layout structure and metadata.
- `styles.css` - Custom styling tokens, typography, layouts, animations, and print configurations.
- `app.js` - Dynamic class schedule JSON data, time tracking math, calendar exports, and interactive views.
