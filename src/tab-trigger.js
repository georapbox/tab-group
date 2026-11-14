// @ts-check

const styles = /* css */ `
  :host {
    box-sizing: border-box;
    display: inline-block;
    contain: content;
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  :host *,
  :host *::before,
  :host *::after {
    box-sizing: inherit;
  }

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    padding: 0.375rem 0.75rem;
    white-space: nowrap;
    cursor: pointer;
  }

  :host([disabled]) .tab {
    opacity: 0.7;
    cursor: not-allowed;
  }

  :host([selected]) .tab {
    color: var(--tab-group-selected-tab-color);
    background-color: var(--tab-group-selected-tab-background-color);
  }

  .tab__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.25rem;
    font-size: inherit;
    cursor: pointer;
  }
`;

const template = document.createElement('template');

template.innerHTML = /* html */ `
  <style>
    ${styles}
  </style>

  <div part="base" class="tab">
    <slot></slot>
  </div>
`;

/**
 * Represents an individual tab used to select and display its associated tab panel.
 *
 * @see https://github.com/georapbox/tab-group#readme
 *
 * @tagname tab-trigger
 * @extends HTMLElement
 *
 * @slot - The visible content of the tab.
 *
 * @csspart base - The tab's base wrapper.
 * @csspart close-tab - The close control, when the tab is closable.
 * @csspart close-tab-icon - The icon inside the close control.
 *
 * @event {CustomEvent} tab-close - Dispatched when the close control of a closable tab is clicked.
 */
class TabTrigger extends HTMLElement {
  constructor() {
    super();

    let shadowRoot = this.shadowRoot;

    if (!shadowRoot) {
      shadowRoot = this.attachShadow({ mode: 'open' });
      shadowRoot.appendChild(template.content.cloneNode(true));
    }
  }

  static get observedAttributes() {
    return ['selected', 'disabled', 'closable'];
  }

  /**
   * Lifecycle method that is called when attributes are changed, added, removed, or replaced.
   *
   * @param {string} name - The name of the attribute.
   * @param {string} oldValue - The old value of the attribute.
   * @param {string} newValue - The new value of the attribute.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'selected' && oldValue !== newValue) {
      this.setAttribute('aria-selected', this.selected.toString());
      this.setAttribute('tabindex', this.disabled || !this.selected ? '-1' : '0');
    }

    if (name === 'disabled' && oldValue !== newValue) {
      this.setAttribute('aria-disabled', this.disabled.toString());
      this.setAttribute('tabindex', this.disabled || !this.selected ? '-1' : '0');
    }

    if (name === 'closable' && oldValue !== newValue) {
      if (this.closable) {
        const closeButton = document.createElement('span');
        closeButton.className = 'tab__close';
        closeButton.setAttribute('part', 'close-tab');
        closeButton.innerHTML = /* html */ `<svg part="close-tab-icon" xmlns="http://www.w3.org/2000/svg" width="0.875em" height="0.875em" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/></svg>`;
        this.shadowRoot?.querySelector('.tab')?.appendChild(closeButton);
        closeButton.addEventListener('click', this.#handleCloseButtonClick);
      } else {
        const closeButton = this.shadowRoot?.querySelector('.tab__close');
        closeButton?.removeEventListener('click', this.#handleCloseButtonClick);
        closeButton?.remove();
      }
    }
  }

  /**
   * Lifecycle method that is called when the element is first connected to the DOM.
   */
  connectedCallback() {
    this.#upgradeProperty('selected');
    this.#upgradeProperty('disabled');
    this.#upgradeProperty('closable');

    this.setAttribute('slot', 'tab');
    this.setAttribute('role', 'tab');
    this.setAttribute('aria-selected', this.selected.toString());
    this.setAttribute('tabindex', this.disabled || !this.selected ? '-1' : '0');
  }

  /**
   * Indicates whether the tab is selected.
   *
   * @type {boolean}
   * @attribute selected
   * @reflect
   * @default false
   */
  get selected() {
    return this.hasAttribute('selected');
  }

  set selected(value) {
    this.toggleAttribute('selected', !!value);
  }

  /**
   * Prevents the tab from being selected.
   *
   * @type {boolean}
   * @attribute disabled
   * @reflect
   * @default false
   */
  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(value) {
    this.toggleAttribute('disabled', !!value);
  }

  /**
   * Adds a close control that allows the tab and its associated panel to be removed.
   *
   * @type {boolean}
   * @attribute closable
   * @reflect
   * @default false
   */
  get closable() {
    return this.hasAttribute('closable');
  }

  set closable(value) {
    this.toggleAttribute('closable', !!value);
  }

  /**
   * Handles the click event on the close button.
   *
   * @param {Event} evt - The click event.
   */
  #handleCloseButtonClick = evt => {
    evt.stopPropagation();

    this.dispatchEvent(
      new CustomEvent(`tab-close`, {
        bubbles: true,
        composed: true,
        detail: { tab: this }
      })
    );
  };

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
   * @param {'selected' | 'disabled' | 'closable'} prop - The property to upgrade.
   */
  #upgradeProperty(prop) {
    const instance = /** @type {HTMLElement & Record<string, unknown>} */ (this);

    if (Object.hasOwn(instance, prop)) {
      const value = instance[prop];
      delete instance[prop];
      instance[prop] = value;
    }
  }
}

export { TabTrigger };
