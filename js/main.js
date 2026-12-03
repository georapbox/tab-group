import '../lib/browser-window.js';

document.querySelectorAll('h3[id^="example-"]').forEach((el, index) => {
  el.insertAdjacentHTML('afterbegin', `<a href="#${el.getAttribute('id')}">#</a> Example ${index + 1} - `);
});

document.querySelectorAll('.card').forEach(el => {
  el.insertAdjacentHTML('afterend', `<div class="back-top"><a href="#">↑ Back to top</a></div>`);
});

const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const basePath = isLocal ? '../..' : '..';
const componentUrl = `${basePath}/dist/tab-group.js`;

const { TabGroup } = await import(componentUrl);
TabGroup.define();

document.querySelectorAll('tab-group').forEach(tabGroup => {
  const logEvent = evt => console.log(tabGroup.id || 'tab-group', evt.type, evt.detail);
  tabGroup.addEventListener('tab-change', logEvent);
  tabGroup.addEventListener('tab-close', logEvent);
});

// Example: custom navigation
(function () {
  const group = document.querySelector('#navigation-tabs');
  const previousButton = document.querySelector('#previous-tab');
  const nextButton = document.querySelector('#next-tab');

  function getTabs() {
    return [...group.querySelectorAll('tab-trigger:not([disabled])')];
  }

  function updateNavigation() {
    const disabled = getTabs().length < 2;

    previousButton.disabled = disabled;
    nextButton.disabled = disabled;
  }

  function navigate(direction) {
    const tabs = getTabs();
    const index = tabs.findIndex(tab => tab.selected);

    if (tabs.length < 2 || index === -1) {
      return;
    }

    const nextIndex = (index + direction + tabs.length) % tabs.length;

    group.selectTab(tabs[nextIndex], { focus: false });
  }

  previousButton.addEventListener('click', () => navigate(-1));
  nextButton.addEventListener('click', () => navigate(1));

  group.addEventListener('tab-close', updateNavigation);
  group.addEventListener('tab-change', updateNavigation);

  updateNavigation();
})();
