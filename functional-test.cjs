
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync(process.argv[2], 'utf8');

const store = {};
const localStorage = {
  getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem(k, v) { store[k] = String(v); }
};

class El {
  constructor(tag='div') {
    this.tagName = tag; this.children = []; this.listeners = {};
    this.hidden = false; this.value = ''; this.textContent = '';
    this.attributes = {}; this.className = ''; this.type = '';
  }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = [...nodes]; }
  setAttribute(k,v) { this.attributes[k] = v; }
  focus() {}
  fire(name, event={}) { if (this.listeners[name]) this.listeners[name]({preventDefault(){}, ...event}); }
}
const selectors = ['#task-form','#task-input','#task-list','#empty-state','#task-count',
                   '#form-message','#clear-button','#save-status'];
function boot() {
  const els = Object.fromEntries(selectors.map(s => [s, new El(s === '#task-form' ? 'form' : 'div')]));
  const document = {
    querySelector(s) { return els[s]; },
    createElement(tag) { return new El(tag); }
  };
  vm.runInNewContext(source, { document, localStorage, console, Date, Math });
  return els;
}
let els = boot();

// Boundary/failure: blank input must not create a task.
els['#task-input'].value = '   ';
els['#task-form'].fire('submit');
if (els['#task-list'].children.length !== 0) throw new Error('Blank task was added');
if (!els['#form-message'].textContent.includes('Please enter')) throw new Error('Missing blank-input validation');

// Ordinary case: add a task, verify persisted value.
els['#task-input'].value = 'Read chapter 3';
els['#task-form'].fire('submit');
if (els['#task-list'].children.length !== 1) throw new Error('Task was not rendered');
const saved = JSON.parse(store['fsd02-task-list']);
if (saved.length !== 1 || saved[0].text !== 'Read chapter 3') throw new Error('Task was not saved');

// Simulate refresh: reinitialize app against same localStorage.
els = boot();
if (els['#task-list'].children.length !== 1) throw new Error('Task did not return after refresh');

// Delete the restored task and verify storage is updated.
const restoredItem = els['#task-list'].children[0];
const deleteButton = restoredItem.children[1];
deleteButton.fire('click');
if (els['#task-list'].children.length !== 0) throw new Error('Delete did not update list');
if (JSON.parse(store['fsd02-task-list']).length !== 0) throw new Error('Delete did not update storage');

process.stdout.write('PASS: blank input rejected; add saved; refresh restored task; delete removed task and persisted empty list.\\n');
