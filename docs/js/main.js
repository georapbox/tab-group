import '../lib/browser-window.js';

const url = window.location.href;
const isLocalhost = url.includes('127.0.0.1') || url.includes('localhost');
const componentUrl = isLocalhost ? '../../dist/tab-group.js' : '../lib/tab-group.js';
const form = document.querySelector('form');
const tabGroupEl = document.querySelector('tab-group');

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
  console.log(evt.type, evt.detail);
};

tabGroupEl.addEventListener('tab-change', handleEvents);
tabGroupEl.addEventListener('tab-close', handleEvents);
