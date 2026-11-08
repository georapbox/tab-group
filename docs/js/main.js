import '../lib/browser-window.js';

const url = window.location.href;
const isLocalhost = url.includes('127.0.0.1') || url.includes('localhost');
const componentUrl = isLocalhost ? '../../dist/tab-group.js' : '../lib/tab-group.js';
const form = document.querySelector('form');
const tabGroupEl = document.querySelector('tab-group');
const eventsEl = document.getElementById('events');
const clearEventsBtn = document.getElementById('clearEventsBtn');

const { TabGroup } = await import(componentUrl);

TabGroup.define();

form.addEventListener('submit', evt => {
  evt.preventDefault();
});

form.addEventListener('input', evt => {
  const field = evt.target;

  if (evt.target.name === 'custom-style') {
    return tabGroupEl.classList.toggle('custom-style', evt.target.checked);
  }

  if (field.type === 'checkbox') {
    tabGroupEl.toggleAttribute(field.name, field.checked);
  } else {
    tabGroupEl.setAttribute(field.name, field.value);
  }
});

const handleEvents = evt => {
  const div = document.createElement('div');
  div.style.margin = '0 0 0.25rem 0';
  div.style.color = evt.type === 'tab-show' ? 'var(--green)' : evt.type === 'tab-hide' ? 'var(--orange)' : 'var(--red)';
  div.textContent = `${evt.type} => ${JSON.stringify(evt.detail)}`;
  eventsEl.appendChild(div);
  eventsEl.scrollTop = eventsEl.scrollHeight;

  if (isLocalhost) {
    console.log(evt.type, evt.detail);
  }
};

clearEventsBtn.addEventListener('click', () => {
  eventsEl.innerHTML = '';
});

document.addEventListener('tab-show', handleEvents);
document.addEventListener('tab-hide', handleEvents);
document.addEventListener('tab-close', handleEvents);
