import { expect, fixture, fixtureCleanup, html } from '@open-wc/testing';
import { TabGroup } from '../src/tab-group.js';

TabGroup.define();

describe('tab-panel', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  describe('slots', () => {
    // Slot definition
    it('should have default/unnamed slot', async () => {
      const el = await fixture(html`<tab-panel></tab-panel>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');

      expect(slot).to.exist;
    });

    // Slotted content
    it('should add a panel text to the default/unnamed slot', async () => {
      const el = await fixture(html`<tab-panel></tab-panel>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');
      const panelText = document.createTextNode('PANEL');

      el.appendChild(panelText);

      expect(slot.assignedNodes()).to.include(panelText);
    });
  });
});
