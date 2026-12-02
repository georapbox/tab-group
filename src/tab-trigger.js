// @ts-check

const styles = /* css */ `
  :host {
    box-sizing: border-box;
    display: inline-block;
    scroll-margin: 2px;
  }

  :host(:focus-visible) {
    outline: 2px solid currentColor;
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

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.25em;
    width: 100%;
    padding: 0.375rem 0.75rem;
    white-space: nowrap;
    cursor: pointer;
  }

  :host([disabled]) .tab {
    opacity: 0.7;
    cursor: not-allowed;
  }

  :host([selected]) .label {
    text-decoration: underline 0.125em;
    text-underline-offset: 0.25em;
  }

  .close {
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
  <style>${styles}</style>

  <div part="base" class="tab">
    <span part="label" class="label">
      <slot></slot>
    </span>
  </div>
`;

const DEFAULT_CLOSE_DESCRIPTION = 'Press Delete to close this tab.';

const closeControlTemplate = document.createElement('template');

closeControlTemplate.innerHTML = /* html */ `
  <span part="close" class="close">
    <slot name="close-icon">
      <svg part="close-icon" aria-hidden="true" width="0.875em" height="0.875em" viewBox="0 0 16 16" fill="currentColor">
        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
      </svg>
    </slot>
  </span>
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
 * @slot close-icon - Custom icon for the close control.
 *
 * @csspart base - The tab's base wrapper.
 * @csspart label - The tab's label wrapper.
 * @csspart close - The close control, when the tab is closable.
 * @csspart close-icon - The icon inside the close control.
 *
 * @event {CustomEvent} tab-close - Dispatched when the close control is clicked or the Delete key is pressed on a closable tab.
 */
export class TabTrigger extends HTMLElement {
  /** @type {boolean} */
  #hasAutoAriaDescription = false;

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
   * @param {string | null} oldValue - The old value of the attribute.
   * @param {string | null} newValue - The new value of the attribute.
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

    if ((name === 'closable' || name === 'disabled') && oldValue !== newValue) {
      this.#syncCloseControl();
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

    this.#syncCloseControl();

    this.addEventListener('keydown', this.#handleKeyDown);
  }

  /**
   * Lifecycle method that is called when the element is disconnected from the DOM.
   */
  disconnectedCallback() {
    this.removeEventListener('keydown', this.#handleKeyDown);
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
   * Prevents the tab from being selected or closed.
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
   * Adds a close control and allows the tab and its associated panel to be
   * removed using the Delete key. Has no effect when the tab is disabled.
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
   * Syncs the close control and its accessibility attributes.
   */
  #syncCloseControl() {
    const closeControl = this.shadowRoot?.querySelector('[part~="close"]') ?? null;

    if (this.closable && !this.disabled) {
      this.setAttribute('aria-keyshortcuts', 'Delete');

      if (!this.hasAttribute('aria-description')) {
        this.setAttribute('aria-description', DEFAULT_CLOSE_DESCRIPTION);
        this.#hasAutoAriaDescription = true;
      }

      if (!closeControl) {
        const newCloseControl = closeControlTemplate.content.querySelector('[part~="close"]')?.cloneNode(true);

        if (newCloseControl) {
          newCloseControl.addEventListener('click', this.#handleCloseControlClick);
          this.shadowRoot?.querySelector('[part~="base"]')?.appendChild(newCloseControl);
        }
      }
    } else {
      this.removeAttribute('aria-keyshortcuts');

      if (this.#hasAutoAriaDescription) {
        if (this.getAttribute('aria-description') === DEFAULT_CLOSE_DESCRIPTION) {
          this.removeAttribute('aria-description');
        }

        this.#hasAutoAriaDescription = false;
      }

      if (closeControl) {
        closeControl.removeEventListener('click', this.#handleCloseControlClick);
        closeControl.remove();
      }
    }
  }

  /**
   * Handles the click event on the close control.
   *
   * @param {Event} evt - The click event.
   */
  #handleCloseControlClick = evt => {
    evt.stopPropagation();
    this.#dispatchTabClose();
  };

  /**
   * Handles the Delete key to close a closable, non-disabled tab.
   *
   * @param {KeyboardEvent} evt - The keydown event.
   */
  #handleKeyDown = evt => {
    if (
      evt.key !== 'Delete' ||
      !this.closable ||
      this.disabled ||
      evt.target !== this ||
      evt.altKey ||
      evt.ctrlKey ||
      evt.metaKey ||
      evt.shiftKey
    ) {
      return;
    }

    evt.preventDefault();
    this.#dispatchTabClose();
  };

  /**
   * Dispatches an event requesting the tab to be closed.
   */
  #dispatchTabClose() {
    const event = new CustomEvent('tab-close', {
      bubbles: true,
      composed: true,
      detail: { tab: this }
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
