// @ts-check

import { TabTrigger } from './tab-trigger.js';
import { TabPanel } from './tab-panel.js';

const styles = /* css */ `
  :host {
    --tab-group-selected-tab-background-color: transparent;

    box-sizing: border-box;
    display: block;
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
    flex-direction: column;
    width: 100%;
  }

  .tabs {
    display: flex;
    min-width: 0;
    padding: 0.25rem;
    overflow-x: auto;
    scroll-behavior: smooth;
  }

  @media (prefers-reduced-motion: reduce) {
    .tabs {
      scroll-behavior: auto;
    }
  }

  .panels {
    padding: 1rem 0;
  }

  /* placement="bottom" */
  :host([placement="bottom"]) .tabs {
    order: 1;
  }

  /* placement="start" and placement="end" */
  :host([placement="start"]) .tab-group,
  :host([placement="end"]) .tab-group {
    flex-direction: row;
  }

  :host([placement="start"]) .tabs,
  :host([placement="end"]) .tabs {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement="start"]) .panels,
  :host([placement="end"]) .panels {
    flex: 1;
    padding: 0 1rem;
  }

  /* placement="end" */
  :host([placement="end"]) .tabs {
    order: 1;
  }
`;

const template = document.createElement('template');

template.innerHTML = /* html */ `
  <style>${styles}</style>

  <div part="base" class="tab-group">
    <div part="tabs" class="tabs" role="tablist" tabindex="-1">
      <slot name="tab"></slot>
    </div>

    <div part="panels" class="panels">
      <slot name="panel"></slot>
    </div>
  </div>
`;

/**
 * Container element responsible for tab selection, and managing
 * relationships between tabs and their panels.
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
 * @csspart tabs - The container holding the tab triggers.
 * @csspart panels - The container holding the tab panels.
 *
 * @event {CustomEvent} tab-change - Dispatched when the selected tab changes, except during initial rendering.
 */
export class TabGroup extends HTMLElement {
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
    return ['placement'];
  }

  /**
   * Lifecycle method that is called when attributes are changed, added, removed, or replaced.
   *
   * @param {string} name - The name of the attribute.
   * @param {string | null} oldValue - The old value of the attribute.
   * @param {string | null} newValue - The new value of the attribute.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'placement' && oldValue !== newValue) {
      this.#syncOrientation();
    }
  }

  /**
   * Controls the placement of the tabs relative to their panels.
   *
   * @type {'top' | 'bottom' | 'start' | 'end'}
   * @attribute placement
   * @reflect
   * @default 'top'
   */
  get placement() {
    const value = this.getAttribute('placement');

    if (value === 'top' || value === 'bottom' || value === 'start' || value === 'end') {
      return value;
    }

    return 'top';
  }

  set placement(value) {
    if (value != null) {
      this.setAttribute('placement', value);
    }
  }

  /**
   * Controls how tabs are selected during keyboard navigation.
   * In automatic mode, moving focus selects the tab. In manual mode,
   * tabs receive focus without being selected until Enter or Space is pressed.
   *
   * @type {'auto' | 'manual'}
   * @attribute activation
   * @reflect
   * @default 'auto'
   */
  get activation() {
    const value = this.getAttribute('activation');
    return value === 'manual' ? 'manual' : 'auto';
  }

  set activation(value) {
    this.setAttribute('activation', value || 'auto');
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
    this.#upgradeProperty('activation');
    this.#upgradeProperty('noTabCycling');

    const tabSlot = this.shadowRoot?.querySelector('slot[name=tab]') ?? null;
    const panelSlot = this.shadowRoot?.querySelector('slot[name=panel]') ?? null;
    /** @type {HTMLDivElement | null} */
    const tabsContainer = this.shadowRoot?.querySelector('[part~="tabs"]') ?? null;

    tabSlot?.addEventListener('slotchange', this.#handleSlotChange);
    panelSlot?.addEventListener('slotchange', this.#handleSlotChange);
    tabsContainer?.addEventListener('click', this.#handleTabClick);
    tabsContainer?.addEventListener('keydown', this.#handleKeyDown);
    this.addEventListener('tab-close', this.#handleTabClose);

    this.#hideEmptyTabGroup();
    this.#syncOrientation();
  }

  /**
   * Lifecycle method that is called when the element is disconnected from the DOM.
   */
  disconnectedCallback() {
    const tabSlot = this.shadowRoot?.querySelector('slot[name=tab]') ?? null;
    const panelSlot = this.shadowRoot?.querySelector('slot[name=panel]') ?? null;
    /** @type {HTMLDivElement | null} */
    const tabsContainer = this.shadowRoot?.querySelector('[part~="tabs"]') ?? null;

    tabSlot?.removeEventListener('slotchange', this.#handleSlotChange);
    panelSlot?.removeEventListener('slotchange', this.#handleSlotChange);
    tabsContainer?.removeEventListener('click', this.#handleTabClick);
    tabsContainer?.removeEventListener('keydown', this.#handleKeyDown);
    this.removeEventListener('tab-close', this.#handleTabClose);
  }

  /**
   * Gets the directionality of the tab group.
   *
   * @returns {'ltr' | 'rtl'} - The direction of the tab group.
   */
  #getDirectionality() {
    return /** @type {'ltr' | 'rtl'} */ (
      CSS.supports('selector(:dir(ltr))')
        ? this.matches(':dir(ltr)')
          ? 'ltr'
          : 'rtl'
        : getComputedStyle(this).direction || 'ltr'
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
   * Gets the previous enabled tab relative to the focused or selected tab.
   * Wraps to the last tab unless tab cycling is disabled.
   *
   * @returns {TabTrigger | null} - The previous enabled tab, or null if none is available.
   */
  #prevTab() {
    const tabs = this.#allTabs();
    const currentIndex = this.#currentTabIndex();

    // Start from the end if no tab is currently selected or focused.
    const startIndex = currentIndex === -1 ? tabs.length : currentIndex;

    for (let i = 1; i <= tabs.length; i++) {
      const index = startIndex - i;

      if (this.noTabCycling && index < 0) {
        return null;
      }

      const tab = tabs[(index + tabs.length) % tabs.length];

      if (!tab.disabled) {
        return tab;
      }
    }

    return null;
  }

  /**
   * Gets the next enabled tab relative to the focused or selected tab.
   * Wraps to the first tab unless tab cycling is disabled.
   *
   * @returns {TabTrigger | null} - The next enabled tab, or null if none is available.
   */
  #nextTab() {
    const tabs = this.#allTabs();
    const currentIndex = this.#currentTabIndex();

    for (let i = 1; i <= tabs.length; i++) {
      const index = currentIndex + i;

      if (this.noTabCycling && index >= tabs.length) {
        return null;
      }

      const tab = tabs[index % tabs.length];

      if (!tab.disabled) {
        return tab;
      }
    }

    return null;
  }

  /**
   * Gets the index of the focused or selected tab based on the activation mode.
   *
   * @returns {number} - The tab index, or -1 if no matching tab exists.
   */
  #currentTabIndex() {
    const tabs = this.#allTabs();

    return this.activation === 'manual'
      ? tabs.findIndex(tab => tab.matches(':focus'))
      : tabs.findIndex(tab => tab.selected);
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
   * Syncs the tablist orientation based on the placement.
   */
  #syncOrientation() {
    const tabsContainer = this.shadowRoot?.querySelector('[part~="tabs"]') ?? null;
    const isVertical = this.placement === 'start' || this.placement === 'end';

    tabsContainer?.setAttribute('aria-orientation', isVertical ? 'vertical' : 'horizontal');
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
   * Optionally focuses a tab and scrolls it into view.
   *
   * @param {TabTrigger} tab - The tab to scroll into view.
   * @param {{focus?: boolean}} [options] - Focus options.
   */
  #focusAndScrollTab(tab, { focus = true } = {}) {
    if (focus) {
      tab.focus({ preventScroll: true });
    }

    requestAnimationFrame(() => {
      tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    });
  }

  /**
   * Handles the slotchange event on the tab group.
   * This is called every time the user adds or removes a tab or panel.
   *
   * @param {Event} evt - The slotchange event.
   */
  #handleSlotChange = evt => {
    this.#linkPanels();

    const tabs = this.#allTabs();
    const tab = tabs.find(tab => tab.selected && !tab.disabled) ?? tabs.find(tab => !tab.disabled) ?? null;
    const previousTab = this.#selectedTab;

    this.#setSelectedTab(tab);

    if (this.#hasTabSlotChangedOnce) {
      this.#dispatchTabChange(tab, previousTab);
    }

    const slot = /** @type {HTMLSlotElement} */ (evt.currentTarget);

    if (slot.name === 'tab') {
      this.#hasTabSlotChangedOnce = true;
    }
  };

  /**
   * Handles key events on the tab group.
   *
   * @param {KeyboardEvent} evt - The keydown event.
   */
  #handleKeyDown = evt => {
    // Ignore any key presses that have a modifier.
    // Don’t handle modifier shortcuts typically used by assistive technology.
    if (!(evt.target instanceof TabTrigger) || evt.target.parentElement !== this || evt.altKey) {
      return;
    }

    const placement = this.placement;
    const orientation = placement === 'top' || placement === 'bottom' ? 'horizontal' : 'vertical';
    const directionality = this.#getDirectionality();
    let tab;

    switch (evt.key) {
      case 'ArrowLeft':
        if (orientation === 'horizontal') {
          tab = directionality === 'ltr' ? this.#prevTab() : this.#nextTab();
          if (tab) {
            this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
          }
        }
        break;
      case 'ArrowRight':
        if (orientation === 'horizontal') {
          tab = directionality === 'ltr' ? this.#nextTab() : this.#prevTab();
          if (tab) {
            this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
          }
        }
        break;
      case 'ArrowUp':
        if (orientation === 'vertical') {
          tab = this.#prevTab();
          if (tab) {
            this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
          }
        }
        break;
      case 'ArrowDown':
        if (orientation === 'vertical') {
          tab = this.#nextTab();
          if (tab) {
            this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
          }
        }
        break;
      case 'Home':
        tab = this.#firstTab();
        if (tab) {
          this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
        }
        break;
      case 'End':
        tab = this.#lastTab();
        if (tab) {
          this.activation === 'manual' ? this.#focusAndScrollTab(tab) : this.selectTab(tab);
        }
        break;
      case 'Enter':
      case ' ':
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
   * Handles the tab close event.
   *
   * @param {Event} evt - The close event.
   */
  #handleTabClose = evt => {
    const { tab } = /** @type {CustomEvent<{tab: TabTrigger}>} */ (evt).detail;

    if (!(tab instanceof TabTrigger) || tab.parentElement !== this) {
      return;
    }

    const tabs = this.#allTabs();
    const index = tabs.indexOf(tab);
    const wasSelected = tab === this.#selectedTab;
    const wasFocused = tab.matches(':focus');
    const panel = this.#panelForTab(tab);

    let nextTab = null;

    if (wasSelected) {
      const nextEnabledTab = tabs.slice(index + 1).find(tab => !tab.disabled);
      const previousEnabledTab = tabs
        .slice(0, index)
        .reverse()
        .find(tab => !tab.disabled);

      nextTab = nextEnabledTab ?? previousEnabledTab ?? null;
    }

    tab.remove();
    panel?.remove();

    if (wasSelected && nextTab) {
      this.selectTab(nextTab);
    } else if (wasFocused && this.#selectedTab?.parentElement === this) {
      this.#focusAndScrollTab(this.#selectedTab);
    }
  };

  /**
   * Dispatches an event when the selected tab changes.
   *
   * @param {TabTrigger | null} currentTab - The newly selected tab, or null if no tab is selected.
   * @param {TabTrigger | null} previousTab - The previously selected tab, or null if no tab was selected.
   */
  #dispatchTabChange(currentTab, previousTab) {
    if (currentTab === previousTab) {
      return;
    }

    const event = new CustomEvent('tab-change', {
      bubbles: true,
      composed: true,
      detail: { currentTab, previousTab }
    });

    this.dispatchEvent(event);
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
   * @param {'placement' | 'activation' | 'noTabCycling'} prop - The property to upgrade.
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
   * Selects the given tab.
   * Does nothing if the tab is disabled, already selected, or does not belong to the group.
   *
   * @param {TabTrigger} tab - The tab to select.
   * @param {{focus?: boolean}} [options] - Selection options.
   */
  selectTab(tab, options = {}) {
    if (!tab || tab.disabled || tab.selected || !this.#allTabs().includes(tab)) {
      return;
    }

    const previousTab = this.#selectedTab;

    this.#setSelectedTab(tab);
    this.#focusAndScrollTab(tab, options);
    this.#dispatchTabChange(tab, previousTab);
  }

  /**
   * Selects the tab at the specified zero-based index.
   * Does nothing if the index does not identify a selectable tab.
   *
   * @param {number} index - The index of the tab to select.
   * @param {{focus?: boolean}} [options] - Selection options.
   */
  selectTabByIndex(index, options) {
    const tabs = this.#allTabs();
    const tab = tabs[index];

    if (tab) {
      this.selectTab(tab, options);
    }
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
