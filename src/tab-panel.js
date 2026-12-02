// @ts-check

const styles = /* css */ `
  :host {
    box-sizing: border-box;
    display: block;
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
`;

const template = document.createElement('template');

template.innerHTML = /* html */ `
  <style>${styles}</style>

  <div part="base">
    <slot></slot>
  </div>
`;

/**
 * Represents the content associated with a tab trigger.
 * Its visibility is managed by the tab group based on the selected tab.
 *
 * @see https://github.com/georapbox/tab-group#readme
 *
 * @tagname tab-panel
 * @extends HTMLElement
 *
 * @slot - The content displayed inside the tab panel.
 *
 * @csspart base - The tab panel's base wrapper.
 */
export class TabPanel extends HTMLElement {
  /** @type {boolean} */
  #hasConnected = false;

  constructor() {
    super();

    let shadowRoot = this.shadowRoot;

    if (!shadowRoot) {
      shadowRoot = this.attachShadow({ mode: 'open' });
      shadowRoot.appendChild(template.content.cloneNode(true));
    }
  }

  /**
   * Lifecycle method that is called when the element is first connected to the DOM.
   */
  connectedCallback() {
    this.setAttribute('slot', 'panel');
    this.setAttribute('role', 'tabpanel');

    if (!this.hasAttribute('tabindex')) {
      this.tabIndex = 0;
    }

    if (!this.#hasConnected) {
      this.hidden = true;
      this.#hasConnected = true;
    }
  }
}
