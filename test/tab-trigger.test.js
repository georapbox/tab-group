import { elementUpdated, expect, fixture, fixtureCleanup, html, oneEvent } from '@open-wc/testing';
import { TabGroup } from '../src/tab-group.js';

TabGroup.define();

describe('tab-trigger', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  describe('attributes - properties', () => {
    it('reflects attribute "selected" to property "selected"', async () => {
      const el = await fixture(html`<tab-trigger selected></tab-trigger>`);
      expect(el.selected).to.be.true;
    });

    it('reflects property "selected" to attribute "selected"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      el.selected = true;
      await elementUpdated(el);
      expect(el.hasAttribute('selected')).to.be.true;
    });

    it('should remove "selected" attribute when property "selected" is set to false', async () => {
      const el = await fixture(html`<tab-trigger selected></tab-trigger>`);
      el.selected = false;
      await elementUpdated(el);
      expect(el).to.not.have.attribute('selected');
    });

    it('reflects attribute "disabled" to property "disabled"', async () => {
      const el = await fixture(html`<tab-trigger disabled></tab-trigger>`);
      expect(el.disabled).to.be.true;
    });

    it('reflects property "disabled" to attribute "disabled"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      el.disabled = true;
      await elementUpdated(el);
      expect(el.hasAttribute('disabled')).to.be.true;
    });

    it('should remove "disabled" attribute when property "disabled" is set to false', async () => {
      const el = await fixture(html`<tab-trigger disabled></tab-trigger>`);
      el.disabled = false;
      await elementUpdated(el);
      expect(el).to.not.have.attribute('disabled');
    });

    it('reflects attribute "closable" to property "closable"', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      expect(el.closable).to.be.true;
    });

    it('reflects property "closable" to attribute "closable"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      el.closable = true;
      await elementUpdated(el);
      expect(el.hasAttribute('closable')).to.be.true;
    });

    it('should remove "closable" attribute when property "closable" is set to false', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      el.closable = false;
      await elementUpdated(el);
      expect(el).to.not.have.attribute('closable');
    });
  });

  describe('slots', () => {
    it('should have default/unnamed slot', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');
      expect(slot).to.exist;
    });

    it('should add a tab text to the default/unnamed slot', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');
      const tabText = document.createTextNode('TAB');
      el.appendChild(tabText);
      await elementUpdated(el);
      expect(slot.assignedNodes()).to.include(tabText);
    });
  });

  describe('CSS Parts', () => {
    it('should have "base" part', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const base = el.shadowRoot.querySelector('[part="base"]');
      expect(base).to.exist;
    });

    it('should have "close-tab" part', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const closeButton = el.shadowRoot.querySelector('[part="close-tab"]');
      expect(closeButton).to.exist;
    });

    it('should have "close-tab-icon" part', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const closeButtonIcon = el.shadowRoot.querySelector('[part="close-tab-icon"]');
      expect(closeButtonIcon).to.exist;
    });
  });

  describe('custom events', () => {
    it('should fire "tab-close" event on close button click', async () => {
      const el = await fixture(html`<tab-trigger role="heading" closable></tab-trigger>`);
      const listener = oneEvent(el, 'tab-close');
      const closeButton = el.shadowRoot.querySelector('.tab__close');
      closeButton.click();
      const { detail } = await listener;
      expect(detail.tab).to.equal(el);
    });
  });
});
