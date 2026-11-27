/**
 * Automated headless test suite for PurrPal Task Manager logic
 */

const fs = require('fs');
const path = require('path');

// Mock localStorage
const mockStorage = {};
global.localStorage = {
  getItem: (key) => mockStorage[key] || null,
  setItem: (key, val) => { mockStorage[key] = String(val); },
  removeItem: (key) => { delete mockStorage[key]; }
};

// Mock minimal DOM
class MockElement {
  constructor(id) {
    this.id = id;
    this.dataset = {};
    this.value = '';
    this.textContent = '';
    this.innerHTML = '';
    this.style = {};
    this.classList = {
      add: () => {},
      remove: () => {}
    };
    this.listeners = {};
    this.children = [];
  }
  addEventListener(event, fn) {
    this.listeners[event] = fn;
  }
  appendChild(child) {
    this.children.push(child);
  }
  focus() {}
  setAttribute() {}
}

const elements = {
  addTaskForm: new MockElement('addTaskForm'),
  taskInput: new MockElement('taskInput'),
  inputError: new MockElement('inputError'),
  taskList: new MockElement('taskList'),
  emptyState: new MockElement('emptyState'),
  listBadge: new MockElement('listBadge'),
  totalTasks: new MockElement('totalTasks'),
  completedTasks: new MockElement('completedTasks'),
  remainingTasks: new MockElement('remainingTasks')
};

global.document = {
  getElementById: (id) => elements[id] || new MockElement(id),
  createElement: (tag) => new MockElement(tag),
  createDocumentFragment: () => ({
    appendChild: () => {}
  }),
  addEventListener: () => {}
};
global.window = {
  document: global.document
};

// Load storage.js and tasks.js
const storageCode = fs.readFileSync(path.join(__dirname, 'storage.js'), 'utf8');
eval(storageCode);

const tasksCode = fs.readFileSync(path.join(__dirname, 'tasks.js'), 'utf8');
eval(tasksCode);

const TaskApp = window.TaskApp;

console.log('--- RUNNING PURRPAL TASK MANAGER TESTS ---');

// Test 1: Instantiate App and verify initial default load
const app = new TaskApp();
console.log(`[PASS] Initial load: ${app.tasks.length} tasks initialized.`);
console.log(`       Counters -> Total: ${elements.totalTasks.textContent}, Completed: ${elements.completedTasks.textContent}, Remaining: ${elements.remainingTasks.textContent}`);

// Verify Remaining = Total - Completed
const total1 = Number(elements.totalTasks.textContent);
const completed1 = Number(elements.completedTasks.textContent);
const remaining1 = Number(elements.remainingTasks.textContent);
if (total1 !== completed1 + remaining1) {
  throw new Error('Progress counter invariant failed: Total != Completed + Remaining');
}

// Test 2: Reject empty and whitespace task
elements.taskInput.value = '    ';
app.handleFormSubmit();
if (elements.inputError.textContent.includes('empty')) {
  console.log('[PASS] Empty task rejected with validation error.');
} else {
  throw new Error('Empty task was not rejected');
}

// Test 3: Add valid task
elements.taskInput.value = 'Drink 500ml water';
app.handleFormSubmit();
const addedTask = app.tasks[0];
if (addedTask.text === 'Drink 500ml water' && !addedTask.completed) {
  console.log(`[PASS] Added task: "${addedTask.text}" (Total: ${app.tasks.length})`);
} else {
  throw new Error('Failed to add valid task');
}

// Test 4: Complete task
app.toggleTask(addedTask.id);
if (addedTask.completed) {
  console.log('[PASS] Toggled task completion to TRUE.');
} else {
  throw new Error('Failed to complete task');
}

// Verify updated counters
const total2 = Number(elements.totalTasks.textContent);
const completed2 = Number(elements.completedTasks.textContent);
const remaining2 = Number(elements.remainingTasks.textContent);
if (completed2 !== completed1 + 1 || total2 !== total1 + 1 || remaining2 !== remaining1) {
  throw new Error(`Counter mismatch after completion: total=${total2}, completed=${completed2}, remaining=${remaining2}`);
}
console.log(`[PASS] Progress counters accurately updated: Total=${total2}, Completed=${completed2}, Remaining=${remaining2}`);

// Test 5: Delete task
app.deleteTask(addedTask.id);
if (!app.tasks.find(t => t.id === addedTask.id)) {
  console.log(`[PASS] Deleted task: "${addedTask.text}" (Remaining total: ${app.tasks.length})`);
} else {
  throw new Error('Failed to delete task');
}

// Test 6: Persistence across browser reload
const appReloaded = new TaskApp();
if (appReloaded.tasks.length === app.tasks.length) {
  console.log(`[PASS] LocalStorage persistence verified across simulated reload (${appReloaded.tasks.length} items persisted).`);
} else {
  throw new Error('Persistence failed: reloaded count does not match');
}

console.log('--- ALL TESTS PASSED SUCCESSFULLY! ---');
