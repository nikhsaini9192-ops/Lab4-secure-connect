// Event-driven features using Node's built-in EventEmitter.
// Routes/sockets emit events; listeners here react independently of them.
const EventEmitter = require('events');

class AppEvents extends EventEmitter {}
const appEvents = new AppEvents();

appEvents.on('user:registered', (user) => {
  console.log(`[event] user registered: ${user.username} (${user.email})`);
});

appEvents.on('user:login', (user) => {
  console.log(`[event] user logged in: ${user.username}`);
});

appEvents.on('note:created', ({ username, title }) => {
  console.log(`[event] note created by ${username}: "${title}"`);
});

appEvents.on('note:deleted', ({ username, id }) => {
  console.log(`[event] note ${id} deleted by ${username}`);
});

appEvents.on('chat:message', ({ room, username }) => {
  console.log(`[event] chat message in #${room} from ${username}`);
});

module.exports = appEvents;
