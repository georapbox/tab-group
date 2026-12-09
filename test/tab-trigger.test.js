import { expect, fixture, fixtureCleanup, html, oneEvent, triggerFocusFor } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { TabGroup } from '../src/tab-group.js';

TabGroup.define();

describe('tab-trigger', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  describe('accessibility', () => {
    // Close accessibility attributes
    it('should add accessibility attributes when closable', async () => {
      const el = await fixture(html`<tab-trigger closable>Tab 1</tab-trigger>`);

      expect(el.getAttribute('aria-keyshortcuts')).to.equal('Delete');
      expect(el.getAttribute('aria-description')).to.equal('Press Delete to close this tab.');
    });

    it('should not add close accessibility attributes when closable but disabled', async () => {
      const el = await fixture(html`<tab-trigger disabled closable>Tab 1</tab-trigger>`);

      expect(el.hasAttribute('aria-keyshortcuts')).to.be.false;
      expect(el.hasAttribute('aria-description')).to.be.false;

      el.disabled = false;

      expect(el.getAttribute('aria-keyshortcuts')).to.equal('Delete');
      expect(el.getAttribute('aria-description')).to.equal('Press Delete to close this tab.');
    });

    it('should remove generated accessibility attributes when no longer closable', async () => {
      const el = await fixture(html`<tab-trigger closable>Tab 1</tab-trigger>`);

      el.closable = false;

      expect(el.hasAttribute('aria-keyshortcuts')).to.be.false;
      expect(el.hasAttribute('aria-description')).to.be.false;
    });

    // Custom accessible descriptions
    it('should preserve a custom aria-description', async () => {
      const el = await fixture(html`
        <tab-trigger closable aria-description="Custom close instructions"> Tab 1 </tab-trigger>
      `);

      expect(el.getAttribute('aria-description')).to.equal('Custom close instructions');
      expect(el.getAttribute('aria-keyshortcuts')).to.equal('Delete');

      el.closable = false;

      expect(el.getAttribute('aria-description')).to.equal('Custom close instructions');
      expect(el.hasAttribute('aria-keyshortcuts')).to.be.false;
    });

    it('should preserve a custom aria-description added after initialization', async () => {
      const el = await fixture(html`<tab-trigger closable>Tab 1</tab-trigger>`);

      el.setAttribute('aria-description', 'Custom close instructions');
      el.closable = false;

      expect(el.getAttribute('aria-description')).to.equal('Custom close instructions');
    });
  });

  describe('attributes - properties', () => {
    // Selected
    it('reflects attribute "selected" to property "selected"', async () => {
      const el = await fixture(html`<tab-trigger selected></tab-trigger>`);
      expect(el.selected).to.be.true;
    });

    it('reflects property "selected" to attribute "selected"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);

      el.selected = true;

      expect(el.hasAttribute('selected')).to.be.true;
    });

    it('should remove "selected" attribute when property "selected" is set to false', async () => {
      const el = await fixture(html`<tab-trigger selected></tab-trigger>`);

      el.selected = false;

      expect(el).to.not.have.attribute('selected');
    });

    // Disabled
    it('reflects attribute "disabled" to property "disabled"', async () => {
      const el = await fixture(html`<tab-trigger disabled></tab-trigger>`);

      expect(el.disabled).to.be.true;
    });

    it('reflects property "disabled" to attribute "disabled"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);

      el.disabled = true;

      expect(el.hasAttribute('disabled')).to.be.true;
    });

    it('should remove "disabled" attribute when property "disabled" is set to false', async () => {
      const el = await fixture(html`<tab-trigger disabled></tab-trigger>`);

      el.disabled = false;

      expect(el).to.not.have.attribute('disabled');
    });

    // Closable
    it('reflects attribute "closable" to property "closable"', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);

      expect(el.closable).to.be.true;
    });

    it('reflects property "closable" to attribute "closable"', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);

      el.closable = true;

      expect(el.hasAttribute('closable')).to.be.true;
    });

    it('should remove "closable" attribute when property "closable" is set to false', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);

      el.closable = false;

      expect(el).to.not.have.attribute('closable');
    });

    // Close control visibility
    it('should not show close control when tab is disabled, even if closable', async () => {
      const el = await fixture(html`<tab-trigger disabled closable></tab-trigger>`);

      expect(el.closable).to.be.true;
      expect(el.shadowRoot.querySelector('[part~="close"]')).to.not.exist;

      el.disabled = false;

      expect(el.shadowRoot.querySelector('[part~="close"]')).to.exist;

      el.disabled = true;

      expect(el.shadowRoot.querySelector('[part~="close"]')).to.not.exist;
    });
  });

  describe('slots', () => {
    // Slot definitions
    it('should have default/unnamed slot', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');

      expect(slot).to.exist;
    });

    it('should have a "close-icon" slot when closable', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const slot = el.shadowRoot.querySelector('slot[name="close-icon"]');

      expect(slot).to.exist;
    });

    // Slotted content
    it('should add a tab text to the default/unnamed slot', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const slot = el.shadowRoot.querySelector('slot:not([name])');
      const tabText = document.createTextNode('TAB');

      el.appendChild(tabText);

      expect(slot.assignedNodes()).to.include(tabText);
    });
  });

  describe('CSS Parts', () => {
    // Exposed CSS parts
    it('should have "base" part', async () => {
      const el = await fixture(html`<tab-trigger></tab-trigger>`);
      const base = el.shadowRoot.querySelector('[part="base"]');

      expect(base).to.exist;
    });

    it('should have "close" part', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const closeButton = el.shadowRoot.querySelector('[part="close"]');

      expect(closeButton).to.exist;
    });

    it('should have "close-icon" part', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const closeButtonIcon = el.shadowRoot.querySelector('[part="close-icon"]');

      expect(closeButtonIcon).to.exist;
    });
  });

  describe('custom events', () => {
    // Pointer interaction
    it('should fire "tab-close" event on close button click', async () => {
      const el = await fixture(html`<tab-trigger closable></tab-trigger>`);
      const listener = oneEvent(el, 'tab-close');
      const closeButton = el.shadowRoot.querySelector('[part~="close"]');

      closeButton.click();

      const { detail } = await listener;

      expect(detail.tab).to.equal(el);
    });

    // Keyboard interaction
    it('should fire "tab-close" event when pressing Delete on a closable tab', async () => {
      const el = await fixture(html`<tab-trigger selected closable></tab-trigger>`);

      await triggerFocusFor(el);

      const listener = oneEvent(el, 'tab-close');

      await sendKeys({ press: 'Delete' });

      const { detail } = await listener;

      expect(detail.tab).to.equal(el);
    });
  });
});
