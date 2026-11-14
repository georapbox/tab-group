import { expect, fixture, fixtureCleanup, html } from '@open-wc/testing';
import { TabGroup } from '../src/tab-group.js';

describe('tab-trigger upgrading', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  it('should preserve properties set before the custom element is defined', async () => {
    const container = await fixture(html`<div></div>`);
    const el = document.createElement('tab-trigger');

    // Set properties before upgrading
    el.selected = true;
    el.disabled = true;
    el.closable = true;

    // Register and explicitly upgrade the detached element.
    TabGroup.define();
    customElements.upgrade(el);

    // Connect the element so connectedCallback runs
    container.appendChild(el);

    expect(el.getAttribute('selected')).to.equal('');
    expect(el.getAttribute('disabled')).to.equal('');
    expect(el.getAttribute('closable')).to.equal('');
  });
});
