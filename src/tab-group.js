// @ts-check

import { TabTrigger } from './tab-trigger.js';
import { TabPanel } from './tab-panel.js';

/**
 * The default scroll distance in pixels that the
 * tabs will scroll when the scroll buttons are clicked.
 */
const DEFAULT_SCROLL_DISTANCE = 200;

/**
 * The available placements for the tabs.
 */
const PLACEMENT = {
  TOP: 'top',
  BOTTOM: 'bottom',
  START: 'start',
  END: 'end'
};

/**
 * The available directionality values for the tab group.
 */
const DIR = {
  LTR: 'ltr',
  RTL: 'rtl'
};

/**
 * The valid placements for the tabs.
 */
const validPlacements = Object.entries(PLACEMENT).map(([, value]) => value);

/**
 * The available activation modes for the tabs.
 */
const ACTIVATION = {
  AUTO: 'auto',
  MANUAL: 'manual'
};

/**
 * Defines key codes to help with handling keyboard events.
 */
const KEYCODE = {
  DOWN: 'ArrowDown',
  LEFT: 'ArrowLeft',
  RIGHT: 'ArrowRight',
  UP: 'ArrowUp',
  HOME: 'Home',
  END: 'End',
  ENTER: 'Enter',
  SPACE: ' '
};

const styles = /* css */ `
  :host {
    --tab-group-selected-tab-color: #005fcc;
    --tab-group-selected-tab-background-color: transparent;
    --tab-group-tabs-scroll-behavior: smooth;
    --tab-group-scroll-button-width: 2.125em;
    --tab-group-scroll-button-height: 2.125em;
    --tab-group-scroll-button-inline-offset: 0rem;

    box-sizing: border-box;
    display: block;
    contain: content;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --tab-group-tabs-scroll-behavior: auto;
    }
  }

  :host([hidden]),
  [hidden],
  ::slotted([hidden]) {
    display: none !important;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  .tab-group {
    display: flex;
    width: 100%;
  }

  .tab-group__nav {
    position: relative;
  }

  .tab-group__nav--has-scroll-controls {
    padding: 0 calc(var(--tab-group-scroll-button-width) + var(--tab-group-scroll-button-inline-offset));
  }

  .tab-group__scroll-button {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: var(--tab-group-scroll-button-width);
    height: var(--tab-group-scroll-button-height);
    padding: 0; /* Required for iOS, otherwise the svg is not visible: https://stackoverflow.com/questions/66532071/flex-svg-behaving-strange-in-ios-safari-14-0-3 */
    border: 0;
    z-index: 1;
    background-color: transparent;
    font-size: inherit;
    cursor: pointer;
    color: currentColor;
  }

  .tab-group__scroll-button--start {
    left: var(--tab-group-scroll-button-inline-offset);
  }

  .tab-group__scroll-button--end {
    right: var(--tab-group-scroll-button-inline-offset);
  }

  :host([dir='${DIR.RTL}']) .tab-group__scroll-button--start,
  :host(:dir(${DIR.RTL})) .tab-group__scroll-button--start {
    right: var(--tab-group-scroll-button-inline-offset);
    left: auto;
    transform: translateY(-50%) rotate(180deg);
  }

  :host([dir='${DIR.RTL}']) .tab-group__scroll-button--end,
  :host(:dir(${DIR.RTL})) .tab-group__scroll-button--end {
    left: var(--tab-group-scroll-button-inline-offset);
    right: auto;
    transform: translateY(-50%) rotate(180deg);
  }

  .tab-group__tabs {
    display: flex;
    padding: 0.25rem;
    overflow-x: auto;
    scroll-behavior: var(--tab-group-tabs-scroll-behavior);
    scrollbar-width: none;
  }

  .tab-group__tabs::-webkit-scrollbar {
    display: none;
  }

  .tab-group__panels {
    padding: 1rem 0;
  }

  /* placement="top" */
  .tab-group,
  :host([placement='${PLACEMENT.TOP}']) .tab-group {
    flex-direction: column;
  }

  /* placement="bottom" */
  :host([placement='${PLACEMENT.BOTTOM}']) .tab-group {
    flex-direction: column;
  }

  :host([placement='${PLACEMENT.BOTTOM}']) .tab-group__nav {
    order: 1;
  }

  /* placement="start" */
  :host([placement='${PLACEMENT.START}']) .tab-group {
    flex-direction: row;
  }

  :host([placement='${PLACEMENT.START}']) .tab-group__tabs {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement='${PLACEMENT.START}']) .tab-group__panels {
    flex: 1;
    padding: 0 1rem;
  }

  /* placement="end" */
  :host([placement='${PLACEMENT.END}']) .tab-group {
    flex-direction: row;
  }

  :host([placement='${PLACEMENT.END}']) .tab-group__nav {
    order: 1;
  }

  :host([placement='${PLACEMENT.END}']) .tab-group__tabs {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement='${PLACEMENT.END}']) .tab-group__panels {
    flex: 1;
    padding: 0 1rem;
  }
`;

const template = document.createElement('template');

template.innerHTML = /* html */ `
  <style>
    ${styles}
  </style>

  <div part="base" class="tab-group">
    <div part="nav" class="tab-group__nav">
      <button
        type="button"
        part="scroll-button scroll-button--start"
        class="tab-group__scroll-button tab-group__scroll-button--start"
        aria-label="Scroll tabs towards start"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="1em"
          height="1em"
          fill="currentColor"
          viewBox="0 0 16 16"
          aria-hidden="true"
          part="scroll-button-icon scroll-button-icon--start"
        >
          <path
            fill-rule="evenodd"
            d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"
          />
        </svg>
      </button>

      <div part="tabs" class="tab-group__tabs" role="tablist" tabindex="-1">
        <slot name="tab"></slot>
      </div>

      <button
        type="button"
        part="scroll-button scroll-button--end"
        class="tab-group__scroll-button tab-group__scroll-button--end"
        aria-label="Scroll tabs towards end"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="1rem"
          height="1em"
          fill="currentColor"
          viewBox="0 0 16 16"
          aria-hidden="true"
          part="scroll-button-icon scroll-button-icon--end"
        >
          <path
            fill-rule="evenodd"
            d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
          />
        </svg>
      </button>
    </div>

    <div part="panels" class="tab-group__panels">
      <slot name="panel"></slot>
    </div>
  </div>
`;

/**
 * Container element responsible for tab selection, navigation, scrolling,
 * and managing relationships between tabs and their panels.
 *
 * @see https://github.com/georapbox/tab-group#readme
 *
 * @tagname tab-group
 * @extends HTMLElement
 *
 * @slot tab - Contains the tab triggers. Assigned automatically by each `<tab-trigger>`.
 * @slot panel - Contains the tab panels. Assigned automatically by each `<tab-panel>`.
 *
 * @csspart base - The tab group's base wrapper.
 * @csspart nav - The navigation container.
 * @csspart nav--has-scroll-controls - The navigation container when tabs overflow and scroll controls are enabled.
 * @csspart scroll-button - The scroll buttons.
 * @csspart scroll-button--start - The button for scrolling towards the start.
 * @csspart scroll-button--end - The button for scrolling towards the end.
 * @csspart scroll-button-icon - The scroll button icons.
 * @csspart scroll-button-icon--start - The icon for the start scroll button.
 * @csspart scroll-button-icon--end - The icon for the end scroll button.
 * @csspart tabs - The container holding the tab triggers.
 * @csspart panels - The container holding the tab panels.
 *
 * @cssproperty [--tab-group-selected-tab-color=#005fcc] - Text color of the selected tab.
 * @cssproperty [--tab-group-selected-tab-background-color=transparent] - Background color of the selected tab.
 * @cssproperty [--tab-group-tabs-scroll-behavior=smooth] - Scrolling behavior of the tabs container.
 * @cssproperty [--tab-group-scroll-button-width=2.125em] - Width of the scroll buttons.
 * @cssproperty [--tab-group-scroll-button-height=2.125em] - Height of the scroll buttons.
 * @cssproperty [--tab-group-scroll-button-inline-offset=0rem] - Inline offset of the start and end scroll buttons.
 *
 * @event {CustomEvent} tab-change - Dispatched when the selected tab changes, except during initial rendering.
 */
class TabGroup extends HTMLElement {
  /** @type {ResizeObserver | null} */
  #resizeObserver = null;

  /** @type {number | null} */
  #rafId = null;

  /** @type {boolean} */
  #hasTabSlotChangedOnce = false;

  /** @type {TabTrigger | null} */
  #selectedTab = null;

  constructor() {
    super();

    let shadowRoot = this.shadowRoot;

    if (!shadowRoot) {
      shadowRoot = this.attachShadow({ mode: 'open' });
      shadowRoot.appendChild(template.content.cloneNode(true));
    }
  }

  static get observedAttributes() {
    return ['placement', 'no-scroll-controls', 'scroll-start-label', 'scroll-end-label'];
  }

  /**
   * Lifecycle method that is called when attributes are changed, added, removed, or replaced.
   *
   * @param {string} name - The name of the attribute.
   * @param {string} oldValue - The old value of the attribute.
   * @param {string} newValue - The new value of the attribute.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'placement' && oldValue !== newValue) {
      this.#syncNav();
    }

    if (name === 'no-scroll-controls' && oldValue !== newValue) {
      this.#syncNav();
    }

    if ((name === 'scroll-start-label' || name === 'scroll-end-label') && oldValue !== newValue) {
      this.#syncScrollLabels();
    }
  }

  /**
   * Controls the placement of the tabs relative to their panels.
   *
   * @type {string}
   * @attribute placement
   * @reflect
   * @default 'top'
   */
  get placement() {
    return this.getAttribute('placement') || PLACEMENT.TOP;
  }

  set placement(value) {
    if (value != null) {
      this.setAttribute('placement', value);
    }
  }

  /**
   * Disables the scroll buttons that appear when tabs overflow.
   *
   * @type {boolean}
   * @attribute no-scroll-controls
   * @reflect
   * @default false
   */
  get noScrollControls() {
    return this.hasAttribute('no-scroll-controls');
  }

  set noScrollControls(value) {
    this.toggleAttribute('no-scroll-controls', !!value);
  }

  /**
   * The distance, in pixels, to scroll when a scroll button is clicked.
   * Negative values are converted to positive values, and zero or invalid
   * values fall back to the default.
   *
   * @type {number}
   * @attribute scroll-distance
   * @reflect
   * @default 200
   */
  get scrollDistance() {
    const value = Number(this.getAttribute('scroll-distance'));
    return Math.abs(value) || DEFAULT_SCROLL_DISTANCE;
  }

  set scrollDistance(value) {
    this.setAttribute('scroll-distance', Math.abs(value).toString() || DEFAULT_SCROLL_DISTANCE.toString());
  }

  /**
   * The accessible label of the start scroll button.
   *
   * @type {string}
   * @attribute scroll-start-label
   * @reflect
   * @default 'Scroll tabs towards start'
   */
  get scrollStartLabel() {
    return this.getAttribute('scroll-start-label') || 'Scroll tabs towards start';
  }

  set scrollStartLabel(value) {
    if (value == null) {
      this.removeAttribute('scroll-start-label');
    } else {
      this.setAttribute('scroll-start-label', value);
    }
  }

  /**
   * The accessible label of the end scroll button.
   *
   * @type {string}
   * @attribute scroll-end-label
   * @reflect
   * @default 'Scroll tabs towards end'
   */
  get scrollEndLabel() {
    return this.getAttribute('scroll-end-label') || 'Scroll tabs towards end';
  }

  set scrollEndLabel(value) {
    if (value == null) {
      this.removeAttribute('scroll-end-label');
    } else {
      this.setAttribute('scroll-end-label', value);
    }
  }

  /**
   * Controls how tabs are selected during keyboard navigation.
   * In automatic mode, moving focus selects the tab. In manual mode,
   * tabs receive focus without being selected until Enter or Space is pressed.
   *
   * @type {string}
   * @attribute activation
   * @reflect
   * @default 'auto'
   */
  get activation() {
    return this.getAttribute('activation') || ACTIVATION.AUTO;
  }

  set activation(value) {
    this.setAttribute('activation', value || ACTIVATION.AUTO);
  }

  /**
   * Prevents keyboard navigation from wrapping between the first and last tabs.
   *
   * @type {boolean}
   * @attribute no-tab-cycling
   * @reflect
   * @default false
   */
  get noTabCycling() {
    return this.hasAttribute('no-tab-cycling');
  }

  set noTabCycling(value) {
    this.toggleAttribute('no-tab-cycling', !!value);
  }

  /**
   * Lifecycle method that is called when the element is first connected to the DOM.
   */
  connectedCallback() {
    this.#upgradeProperty('placement');
    this.#upgradeProperty('noScrollControls');
    this.#upgradeProperty('scrollDistance');
    this.#upgradeProperty('scrollStartLabel');
    this.#upgradeProperty('scrollEndLabel');
    this.#upgradeProperty('activation');
    this.#upgradeProperty('noTabCycling');

    const tabSlot = this.shadowRoot?.querySelector('slot[name=tab]');
    const panelSlot = this.shadowRoot?.querySelector('slot[name=panel]');
    const tabsContainer = this.shadowRoot?.querySelector('.tab-group__tabs');
    const navContainer = this.shadowRoot?.querySelector('.tab-group__nav');
    const scrollButtons = Array.from(this.shadowRoot?.querySelectorAll('.tab-group__scroll-button') || []);

    tabSlot?.addEventListener('slotchange', this.#handleSlotChange);
    panelSlot?.addEventListener('slotchange', this.#handleSlotChange);
    tabsContainer?.addEventListener('click', this.#handleTabClick);
    tabsContainer?.addEventListener('keydown', this.#handleKeyDown);
    scrollButtons.forEach(el => el.addEventListener('click', this.#handleScrollButtonClick));
    this.addEventListener('tab-close', this.#handleTabClose);

    if ('ResizeObserver' in window) {
      this.#resizeObserver = new ResizeObserver(entries => {
        this.#rafId = window.requestAnimationFrame(() => {
          const entry = entries?.[0];
          const targetElement = entry?.target;
          const isElementScrollable = targetElement?.scrollWidth > targetElement?.clientWidth;
          scrollButtons.forEach(el => el.toggleAttribute('hidden', !isElementScrollable));
          navContainer?.part.toggle('nav--has-scroll-controls', isElementScrollable);
          navContainer?.classList.toggle('tab-group__nav--has-scroll-controls', isElementScrollable);
        });
      });
    }

    this.#hideEmptyTabGroup();
    this.#syncNav();
    this.#syncScrollLabels();
  }

  /**
   * Lifecycle method that is called when the element is disconnected from the DOM.
   */
  disconnectedCallback() {
    const tabSlot = this.shadowRoot?.querySelector('slot[name=tab]');
    const panelSlot = this.shadowRoot?.querySelector('slot[name=panel]');
    const tabsContainer = this.shadowRoot?.querySelector('.tab-group__tabs');
    const scrollButtons = Array.from(this.shadowRoot?.querySelectorAll('.tab-group__scroll-button') || []);

    tabSlot?.removeEventListener('slotchange', this.#handleSlotChange);
    panelSlot?.removeEventListener('slotchange', this.#handleSlotChange);
    tabsContainer?.removeEventListener('click', this.#handleTabClick);
    tabsContainer?.removeEventListener('keydown', this.#handleKeyDown);
    scrollButtons.forEach(el => el.removeEventListener('click', this.#handleScrollButtonClick));
    this.removeEventListener('tab-close', this.#handleTabClose);
    this.#stopResizeObserver();
  }

  /**
   * Starts observing the tabs container for resize events.
   */
  #startResizeObserver() {
    if (!this.#resizeObserver) {
      return;
    }

    const scrollElement = this.shadowRoot?.querySelector('.tab-group__tabs');

    if (scrollElement) {
      this.#resizeObserver.unobserve(scrollElement);
      this.#resizeObserver.observe(scrollElement);
    }
  }

  /**
   * Stops observing the tabs container for resize events.
   */
  #stopResizeObserver() {
    if (!this.#resizeObserver) {
      return;
    }

    this.#resizeObserver.disconnect();

    if (this.#rafId !== null) {
      window.cancelAnimationFrame(this.#rafId);
      this.#rafId = null;
    }
  }

  /**
   * Gets the directionality of the tab group.
   *
   * @returns {'ltr' | 'rtl'} - The direction of the tab group.
   */
  #getDirectionality() {
    return /** @type {'ltr' | 'rtl'} */ (
      window.CSS.supports('selector(:dir(ltr))')
        ? this.matches(':dir(ltr)')
          ? DIR.LTR
          : DIR.RTL
        : window.getComputedStyle(this).direction || DIR.LTR
    );
  }

  /**
   * Hides the tab group if there are no tabs.
   */
  #hideEmptyTabGroup() {
    this.hidden = this.#allTabs().length === 0;
  }

  /**
   * Links up tabs with their adjacent panels using `aria-controls` and `aria-labelledby`.
   */
  #linkPanels() {
    const tabs = this.#allTabs();

    this.#hideEmptyTabGroup();

    tabs.forEach(tab => {
      const panel = tab.nextElementSibling;

      if (!(panel instanceof TabPanel)) {
        tab.ariaControlsElements = [];
        return;
      }

      tab.ariaControlsElements = [panel];
      panel.ariaLabelledByElements = [tab];
    });
  }

  /**
   * Get all panels in the tab group.
   *
   * @returns {TabPanel[]} - All the panels in the tab group.
   */
  #allPanels() {
    return Array.from(this.children).filter(element => {
      return element instanceof TabPanel;
    });
  }

  /**
   * Get all tabs in the tab group.
   *
   * @returns {TabTrigger[]} - All the tabs in the tab group.
   */
  #allTabs() {
    return Array.from(this.children).filter(element => {
      return element instanceof TabTrigger;
    });
  }

  /**
   * Get the panel for the given tab.
   *
   * @param {TabTrigger | null} tab - The tab whose panel is to be returned.
   * @returns {TabPanel | null} - The panel controlled by the given tab.
   */
  #panelForTab(tab) {
    if (!(tab instanceof TabTrigger) || tab.parentElement !== this) {
      return null;
    }

    const panel = tab.nextElementSibling;

    return panel instanceof TabPanel ? panel : null;
  }

  /**
   * Get the first non-disabled tab in the tab group.
   *
   * @returns {TabTrigger | null} - The first tab in the tab group.
   */
  #firstTab() {
    const tabs = this.#allTabs();
    return tabs.find(tab => !tab.disabled) || null;
  }

  /**
   * Get the last non-disabled tab in the tab group.
   *
   * @returns {TabTrigger | null} - The last tab in the tab group.
   */
  #lastTab() {
    const tabs = this.#allTabs();

    for (let i = tabs.length - 1; i >= 0; i--) {
      if (!tabs[i].disabled) {
        return tabs[i];
      }
    }

    return null;
  }

  /**
   * Get the tab that comes before the currently selected one, wrapping around when reaching the first tab.
   * If the currently selected tab is disabled, the method will skip it.
   *
   * @returns {TabTrigger | null} - The previous tab.
   */
  #prevTab() {
    const tabs = this.#allTabs();
    let newIdx =
      this.activation === ACTIVATION.MANUAL
        ? tabs.findIndex(tab => tab.matches(':focus')) - 1
        : tabs.findIndex(tab => tab.selected) - 1;

    // Keep looping until we find a non-disabled tab.
    while (tabs[(newIdx + tabs.length) % tabs.length].disabled) {
      newIdx--;
    }

    // Stop cycling through tabs if we reach the beginning and tab cycling is disabled.
    if (this.noTabCycling && newIdx < 0) {
      return null;
    }

    // Add `tabs.length` to make sure the index is a positive number and get the modulus to wrap around if necessary.
    return tabs[(newIdx + tabs.length) % tabs.length];
  }

  /**
   * Get the tab that comes after the currently selected one, wrapping around when reaching the last tab.
   * If the currently selected tab is disabled, the method will skip it.
   *
   * @returns {TabTrigger | null} - The next tab.
   */
  #nextTab() {
    const tabs = this.#allTabs();
    let newIdx =
      this.activation === ACTIVATION.MANUAL
        ? tabs.findIndex(tab => tab.matches(':focus')) + 1
        : tabs.findIndex(tab => tab.selected) + 1;

    // Keep looping until we find a non-disabled tab.
    while (tabs[newIdx % tabs.length].disabled) {
      newIdx++;
    }

    // Stop cycling through tabs if we reach the end and tab cycling is disabled.
    if (this.noTabCycling && newIdx >= tabs.length) {
      return null;
    }

    return tabs[newIdx % tabs.length];
  }

  /**
   * Marks all tabs as unselected and hides all the panels.
   * This is called every time the user selects a new tab.
   */
  #reset() {
    const tabs = this.#allTabs();
    const panels = this.#allPanels();

    tabs.forEach(tab => (tab.selected = false));
    panels.forEach(panel => (panel.hidden = true));
  }

  /**
   * Syncs the tab group navigation with the current state of the tab group.
   *
   * This is called every time the user:
   * - adds or removes a tab or panel
   * - changes the placement of the tabs
   * - enables or disables the scroll controls
   *
   * If the tabs container is scrollable and the scroll controls are enabled,
   * the scroll buttons are displayed and the resize observer is started,
   * otherwise they are hidden and the resize observer is stopped.
   */
  #syncNav() {
    const navContainer = this.shadowRoot?.querySelector('.tab-group__nav');
    const tabsContainer = this.shadowRoot?.querySelector('.tab-group__tabs');

    /** @type {HTMLButtonElement[]} */
    const scrollButtons = Array.from(this.shadowRoot?.querySelectorAll('.tab-group__scroll-button') || []);

    if (this.noScrollControls || this.placement === PLACEMENT.START || this.placement === PLACEMENT.END) {
      this.#stopResizeObserver();
      scrollButtons.forEach(el => (el.hidden = true));
      navContainer?.part.remove('nav--has-scroll-controls');
      navContainer?.classList.remove('tab-group__nav--has-scroll-controls');
      tabsContainer?.setAttribute('aria-orientation', 'vertical');
    } else {
      this.#startResizeObserver();
      scrollButtons.forEach(el => (el.hidden = false));
      tabsContainer?.setAttribute('aria-orientation', 'horizontal');
    }
  }

  /**
   * Syncs the accessible labels of the scroll buttons.
   */
  #syncScrollLabels() {
    const startButton = this.shadowRoot?.querySelector('.tab-group__scroll-button--start');
    const endButton = this.shadowRoot?.querySelector('.tab-group__scroll-button--end');

    startButton?.setAttribute('aria-label', this.scrollStartLabel);
    endButton?.setAttribute('aria-label', this.scrollEndLabel);
  }

  /**
   * Sets the selected tab when the slot changes.
   * This is called every time the user adds or removes a tab or panel.
   * This is useful when the user closes the selected tab and we need to select a new one.
   */
  #setSelectedTabOnSlotChange() {
    const tabs = this.#allTabs();

    // Get the selected non-disabled tab, or the first non-disabled tab.
    const tab = tabs.find(tab => tab.selected && !tab.disabled) || tabs.find(tab => !tab.disabled) || null;

    const previousTab = this.#selectedTab;

    this.#setSelectedTab(tab);

    if (this.#hasTabSlotChangedOnce) {
      this.#dispatchTabChange(tab, previousTab);
    }
  }

  /**
   * Sets the given tab as selected and shows the panel corresponding to the given tab.
   * Differentiates from `selectTab()` in that it does not emit any events or focus the tab.
   * Used internally to set the selected tab when a tab is selected by a side effect,
   * eg. when a tabs and panels are added or removeda and there is a need to select a new tab.
   *
   * @param {TabTrigger | null} tab - The tab to be selected.
   */
  #setSelectedTab(tab) {
    this.#reset();

    if (tab) {
      tab.selected = true;
    }

    const panel = this.#panelForTab(tab);

    if (panel) {
      panel.hidden = false;
    }

    this.#selectedTab = tab;
  }

  /**
   * Handles the slotchange event on the tab group.
   * This is called every time the user adds or removes a tab or panel.
   *
   * @param {any} evt - The slotchange event.
   */
  #handleSlotChange = evt => {
    this.#linkPanels();
    this.#syncNav();
    this.#setSelectedTabOnSlotChange();

    if (evt.target.name === 'tab') {
      this.#hasTabSlotChangedOnce = true;
    }
  };

  /**
   * Handles key events on the tab group.
   *
   * @param {any} evt - The keydown event.
   */
  #handleKeyDown = evt => {
    // Ignore any key presses that have a modifier.
    // Don’t handle modifier shortcuts typically used by assistive technology.
    if (!(evt.target instanceof TabTrigger) || evt.target.parentElement !== this || evt.altKey) {
      return;
    }

    const placement = validPlacements.includes(this.placement || '') ? this.placement : PLACEMENT.TOP;
    const orientation = [PLACEMENT.TOP, PLACEMENT.BOTTOM].includes(placement || '') ? 'horizontal' : 'vertical';
    const directionality = this.#getDirectionality();
    let tab;

    switch (evt.key) {
      case KEYCODE.LEFT:
        if (orientation === 'horizontal') {
          tab = directionality === DIR.LTR ? this.#prevTab() : this.#nextTab();
          if (tab) {
            this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
          }
        }
        break;
      case KEYCODE.RIGHT:
        if (orientation === 'horizontal') {
          tab = directionality === DIR.LTR ? this.#nextTab() : this.#prevTab();
          if (tab) {
            this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
          }
        }
        break;
      case KEYCODE.UP:
        if (orientation === 'vertical') {
          tab = this.#prevTab();
          if (tab) {
            this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
          }
        }
        break;
      case KEYCODE.DOWN:
        if (orientation === 'vertical') {
          tab = this.#nextTab();
          if (tab) {
            this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
          }
        }
        break;
      case KEYCODE.HOME:
        tab = this.#firstTab();
        if (tab) {
          this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
        }
        break;
      case KEYCODE.END:
        tab = this.#lastTab();
        if (tab) {
          this.activation === ACTIVATION.MANUAL ? tab.focus() : this.selectTab(tab);
        }
        break;
      case KEYCODE.ENTER:
      case KEYCODE.SPACE:
        tab = evt.target;
        if (tab) {
          this.selectTab(tab);
        }
        break;
      default:
        // Any other key press is ignored and passed back to the browser.
        return;
    }

    // The browser might have some native functionality bound to the arrow keys, home or end.
    // `preventDefault()` is called to prevent the browser from taking any actions.
    evt.preventDefault();
  };

  /**
   * Handles click events on the tab group.
   *
   * @param {Event} evt - The click event.
   */
  #handleTabClick = evt => {
    const tab = evt.composedPath().find(node => {
      return node instanceof TabTrigger;
    });

    if (tab?.parentElement === this) {
      this.selectTab(tab);
    }
  };

  /**
   * Handles the scroll button click event.
   *
   * @param {any} evt - The click event.
   */
  #handleScrollButtonClick = evt => {
    const scrollButton = evt.target.closest('.tab-group__scroll-button');
    const tabsContainer = this.shadowRoot?.querySelector('.tab-group__tabs');

    if (!scrollButton || !tabsContainer) {
      return;
    }

    const isStartButton = scrollButton.classList.contains('tab-group__scroll-button--start');
    const isLTR = this.#getDirectionality() === DIR.LTR;
    const sign = isStartButton ? (isLTR ? -1 : 1) : isLTR ? 1 : -1;
    const offsetLeft = tabsContainer.scrollLeft;

    tabsContainer.scrollTo({
      left: offsetLeft + sign * this.scrollDistance
    });
  };

  /**
   * Handles the tab close button click event.
   *
   * @param {Event} evt - The click event.
   */
  #handleTabClose = evt => {
    const { tab } = /** @type {CustomEvent<{tab: TabTrigger}>} */ (evt).detail;

    if (!(tab instanceof TabTrigger) || tab.parentElement !== this) {
      return;
    }

    const panel = this.#panelForTab(tab);

    tab.remove();
    panel?.remove();
  };

  /**
   * Dispatches an event when the selected tab changes.
   *
   * @param {TabTrigger | null} currentTab
   * @param {TabTrigger | null} previousTab
   */
  #dispatchTabChange(currentTab, previousTab) {
    if (currentTab === previousTab) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent('tab-change', {
        bubbles: true,
        composed: true,
        detail: { currentTab, previousTab }
      })
    );
  }

  /**
   * Re-applies a property value that may have been set on the element
   * instance before the custom element was defined.
   *
   * This handles cases where a framework sets a property on the element
   * before its definition is loaded. Without this step, the own property
   * on the instance would shadow the class setter and prevent it from
   * running after upgrade.
   *
   * @see https://web.dev/articles/custom-elements-best-practices#make_properties_lazy
   *
   * @param {'placement' | 'noScrollControls' | 'scrollDistance' | 'scrollStartLabel' | 'scrollEndLabel' | 'activation' | 'noTabCycling'} prop - The property to upgrade.
   */
  #upgradeProperty(prop) {
    const instance = /** @type {HTMLElement & Record<string, unknown>} */ (this);

    if (Object.hasOwn(instance, prop)) {
      const value = instance[prop];
      delete instance[prop];
      instance[prop] = value;
    }
  }

  /**
   * Selects the tab at the specified zero-based index.
   * Does nothing if the index does not identify a selectable tab.
   *
   * @param {number} index - The index of the tab to select.
   */
  selectTabByIndex(index) {
    const tabs = this.#allTabs();
    const tab = tabs[index];

    if (tab) {
      this.selectTab(tab);
    }
  }

  /**
   * Selects the given tab.
   * Does nothing if the tab is disabled, already selected, or does not belong to the group.
   *
   * @param {TabTrigger} tab - The tab to select.
   */
  selectTab(tab) {
    if (!tab || tab.disabled || tab.selected || !this.#allTabs().includes(tab)) {
      return;
    }

    const previousTab = this.#selectedTab;

    this.#setSelectedTab(tab);

    // Queue a microtask to ensure that the tab is focused on the next tick.
    window.requestAnimationFrame(() => {
      tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
      tab.focus();
    });

    this.#dispatchTabChange(tab, previousTab);
  }

  /**
   * Registers the tab group, trigger, and panel custom elements in the specified registry, unless already defined.
   *
   * @param {{prefix?: string, registry?: CustomElementRegistry}} [options] - Registration options.
   */
  static define(options = {}) {
    const { prefix = '', registry = globalThis.customElements } = options;

    /**
     * @param {string} tag
     * @returns {string}
     */
    const name = tag => `${prefix ? `${prefix}-` : ''}${tag}`;

    /**
     * @param {string} tag
     * @param {CustomElementConstructor} constructor
     */
    const define = (tag, constructor) => {
      const elementName = name(tag);

      if (!registry.get(elementName)) {
        registry.define(elementName, constructor);
      }
    };

    define('tab-trigger', TabTrigger);
    define('tab-panel', TabPanel);
    define('tab-group', this);
  }
}

export { TabGroup };
