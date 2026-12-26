/**
 * DEAD AIR — rolling ten-minute clock
 * ===================================
 *
 * Runs on Google's servers, on Google's schedule, whether or not the agent
 * exists and whether or not this repository is open. It is the only way to get
 * a real ten-minute trigger without paying for a server.
 *
 * WHAT IT DOES
 *   Keeps ONE calendar event, titled "CONTINUE — DEAD AIR", parked ten minutes
 *   ahead of the clock, and pushes it forward on every ten-minute tick.
 *
 *   Not 144 events a day — one event that keeps jumping ahead of you. Your
 *   calendar always shows exactly one pending nudge, ten minutes out. When it
 *   fires, you get a phone notification. Dismiss it and ten minutes later it is
 *   back. That is the closest thing to a heartbeat that costs nothing and never
 *   needs looking after.
 *
 * WHAT IT CANNOT DO
 *   It cannot start an agent session. Nothing outside the sandbox can. It rings
 *   you; you are the wire. Everything here is built to make that one step cost
 *   you about four seconds.
 *
 * SETUP (about ninety seconds, once)
 *   1. Go to https://script.google.com and click "New project".
 *   2. Delete the sample code, paste this whole file in.
 *   3. Optional but worth it: set PROGRESS_FILE_ID below to the Drive ID of
 *      "DEAD AIR — Progress & Todos" so each alarm carries the current next
 *      action instead of a generic line.
 *   4. Choose the function `install` in the toolbar and press Run. Approve the
 *      permissions Google asks for (calendar read/write; Drive read only if you
 *      set PROGRESS_FILE_ID).
 *   5. Close the tab. It runs every ten minutes from now on.
 *
 * TO STOP
 *   Run the function `uninstall`. It deletes the trigger and the event. Nothing
 *   else to clean up.
 *
 * TO CHANGE THE CADENCE
 *   Edit MINUTES below and run `install` again, which reinstalls the trigger at
 *   the new interval. Fifteen minutes is a gentler rhythm and still frequent
 *   enough to keep you in the game.
 */

/** Cadence in minutes. Apps Script triggers support 1, 5, 10, 15 and 30. */
var MINUTES = 10;

/** How long each parked event lasts. Kept short so it never looks like a meeting. */
var EVENT_MINUTES = 5;

/** Title used to recognise our own event. Changing it orphans the old one. */
var TITLE = 'CONTINUE — DEAD AIR';

/**
 * Optional. Drive file ID of the progress document. Leave empty to skip.
 * When set, each alarm quotes the current "Next up" section, so the phone tells
 * you what to do rather than just that something is due.
 */
var PROGRESS_FILE_ID = '';

// ---------------------------------------------------------------------------

/** Run once. Installs the ten-minute trigger and places the first event. */
function install() {
  uninstall(true); // start clean, but keep the event
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(MINUTES).create();
  tick();
  Logger.log('Installed: one trigger every ' + MINUTES + ' minutes.');
}

/**
 * Run once to stop everything. Pass keepEvent = true from install() so the
 * event survives a reinstall.
 */
function uninstall(keepEvent) {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'tick') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  if (!keepEvent) {
    var found = findRolling_();
    if (found) found.deleteEvent();
    Logger.log('Uninstalled: trigger and event removed.');
  }
}

/** The heartbeat. Runs every ten minutes. */
function tick() {
  var now = new Date();
  var start = new Date(now.getTime() + MINUTES * 60 * 1000);
  var end = new Date(start.getTime() + EVENT_MINUTES * 60 * 1000);
  var body = body_();

  var existing = findRolling_();
  if (existing) {
    existing.setTime(start, end);
    existing.setDescription(body);
  } else {
    var event = CalendarApp.getDefaultCalendar().createEvent(TITLE, start, end, {
      description: body
    });
    event.removeAllReminders();
    event.addPopupReminder(0);
  }
}

/**
 * Look for our event in the next day. Returns it, or null.
 * Searching a day ahead rather than "the rest of today" means the clock keeps
 * working across midnight without spawning a duplicate.
 */
function findRolling_() {
  var now = new Date();
  var horizon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  var events = CalendarApp.getDefaultCalendar().getEvents(now, horizon);
  for (var i = 0; i < events.length; i++) {
    if (events[i].getTitle() === TITLE) return events[i];
  }
  return null;
}

/**
 * The alarm text. Reads the live next action out of the progress document when
 * PROGRESS_FILE_ID is set, so the notification is useful instead of nagging.
 */
function body_() {
  var lines = [];
  lines.push('Ten-minute heartbeat for DEAD AIR. Not a meeting.');
  lines.push('');

  var next = nextAction_();
  if (next) {
    lines.push('NEXT ACTION:');
    lines.push(next);
    lines.push('');
  } else {
    lines.push('NEXT ACTION: open PROGRESS.md in edition-03-dead-air.');
    lines.push('');
  }

  lines.push('TO RESUME, say to the agent:');
  lines.push('  "continue"             — read PROGRESS.md and pick up the next action');
  lines.push('  "stop the triggering"  — and I will tell you how to switch this off');
  lines.push('');
  lines.push('Nobody outside the sandbox can start an agent session. This alarm rings');
  lines.push('you; you are the wire. That is the whole design.');
  return lines.join('\n');
}

/** Pull the "Next up" block out of the progress document, if configured. */
function nextAction_() {
  if (!PROGRESS_FILE_ID) return '';
  try {
    var text = DriveApp.getFileById(PROGRESS_FILE_ID).getBlob().getDataAsString();
    var match = text.match(/#+\s*Next up[^\n]*\n([\s\S]{0,700})/i);
    if (!match) return '';
    return match[1]
      .split(/\n#+\s/)[0]
      .replace(/\n{2,}/g, '\n')
      .trim()
      .slice(0, 600);
  } catch (err) {
    Logger.log('Could not read the progress document: ' + err);
    return '';
  }
}
