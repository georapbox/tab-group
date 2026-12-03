import { expect, fixture, fixtureCleanup, html, oneEvent, triggerFocusFor } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import sinon from 'sinon';
import { TabGroup } from '../src/tab-group.js';

TabGroup.define();

describe('tab-group', () => {
  afterEach(() => {
    fixtureCleanup();
    sinon.restore();
  });

  describe('accessibility', () => {
    it('passes accessibility test', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger closable>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      await expect(el).to.be.accessible();
    });

    it('the tabs container should have role="tablist"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('role')).to.equal('tablist');
    });

    it('the tablist element should have aria-orientation="horizontal" when placement="top"', async () => {
      const el = await fixture(html`<tab-group placement="top"></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('aria-orientation')).to.equal('horizontal');
    });

    it('the tablist element should have aria-orientation="horizontal" when placement="bottom"', async () => {
      const el = await fixture(html`<tab-group placement="bottom"></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('aria-orientation')).to.equal('horizontal');
    });

    it('the tablist element should have aria-orientation="vertical" when placement="start"', async () => {
      const el = await fixture(html`<tab-group placement="start"></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('aria-orientation')).to.equal('vertical');
    });

    it('the tablist element should have aria-orientation="vertical" when placement="end"', async () => {
      const el = await fixture(html`<tab-group placement="end"></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('aria-orientation')).to.equal('vertical');
    });

    it('the selected tab should have aria-selected="true"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const selectedTab = el.querySelector('tab-trigger[selected]');

      expect(selectedTab.getAttribute('aria-selected')).to.equal('true');
    });

    it('the selected tab should have tabindex="0"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const selectedTab = el.querySelector('tab-trigger[selected]');

      expect(selectedTab.getAttribute('tabindex')).to.equal('0');
    });

    it('the non-selected tabs should have tabindex="-1"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const nonSelectedTabs = el.querySelectorAll('tab-trigger:not([selected])');
      nonSelectedTabs.forEach(tab => {
        expect(tab.getAttribute('tabindex')).to.equal('-1');
      });
    });

    it('the disabled tabs should have aria-disabled="true"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const disabledTab = el.querySelector('tab-trigger[disabled]');

      expect(disabledTab.getAttribute('aria-disabled')).to.equal('true');
    });

    it('should not associate a tab with a panel if no valid panel exists', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
        </tab-group>
      `);

      const tab = el.querySelector('tab-trigger');

      expect(tab.ariaControlsElements).to.be.empty;
    });

    it('the tablist element should have aria-label when tablist-label is provided', async () => {
      const el = await fixture(html`<tab-group tablist-label="Account settings"></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList.getAttribute('aria-label')).to.equal('Account settings');
    });

    it('should update the tablist aria-label when tablistLabel changes', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      el.tablistLabel = 'Account settings';

      expect(tabList.getAttribute('aria-label')).to.equal('Account settings');

      el.tablistLabel = null;

      expect(tabList.hasAttribute('aria-label')).to.be.false;
    });
  });

  describe('attributes - properties', () => {
    // placement
    it('reflects attribute "placement" to property "placement"', async () => {
      const el = await fixture(html`<tab-group placement="top"></tab-group>`);

      expect(el.placement).to.equal('top');
    });

    it('reflects property "placement" to attribute "placement"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      el.placement = 'top';

      expect(el.getAttribute('placement')).to.equal('top');
    });

    // activation
    it('reflects attribute "activation" to property "activation"', async () => {
      const el = await fixture(html`<tab-group activation="manual"></tab-group>`);

      expect(el.activation).to.equal('manual');
    });

    it('reflects property "activation" to attribute "activation"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      el.activation = 'manual';

      expect(el.getAttribute('activation')).to.equal('manual');
    });

    it('if "activation" property is falsy, it should be set to "auto"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      el.activation = null;

      expect(el.activation).to.equal('auto');
    });

    // noTabCycling
    it('reflects attribute "no-tab-cycling" to property "noTabCycling"', async () => {
      const el = await fixture(html`<tab-group no-tab-cycling></tab-group>`);

      expect(el.noTabCycling).to.be.true;
    });

    it('reflects property "noTabCycling" to attribute "no-tab-cycling"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      el.noTabCycling = true;

      expect(el.hasAttribute('no-tab-cycling')).to.be.true;

      el.noTabCycling = false;

      expect(el.hasAttribute('no-tab-cycling')).to.be.false;
    });

    // tablistLabel
    it('reflects attribute "tablist-label" to property "tablistLabel"', async () => {
      const el = await fixture(html`<tab-group tablist-label="Account settings"></tab-group>`);

      expect(el.tablistLabel).to.equal('Account settings');
    });

    it('reflects property "tablistLabel" to attribute "tablist-label"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      el.tablistLabel = 'Account settings';

      expect(el.getAttribute('tablist-label')).to.equal('Account settings');

      el.tablistLabel = null;

      expect(el.hasAttribute('tablist-label')).to.be.false;
    });
  });

  describe('slots', () => {
    it('should have "tab" slot', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const tabSlot = el.shadowRoot.querySelector('slot[name="tab"]');

      expect(tabSlot).to.exist;
    });

    it('should have "panel" slot', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const panelSlot = el.shadowRoot.querySelector('slot[name="panel"]');

      expect(panelSlot).to.exist;
    });

    it('should add "tab" and "panel" slot attributes to tabs and panels respectively if not provided by default', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
        </tab-group>
      `);

      expect(el.querySelector('tab-trigger')).to.have.attribute('slot', 'tab');
      expect(el.querySelector('tab-panel')).to.have.attribute('slot', 'panel');
    });
  });

  describe('CSS Parts', () => {
    it('should have "base" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const base = el.shadowRoot.querySelector('[part="base"]');

      expect(base).to.exist;
    });

    it('should have "tablist" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const tabList = el.shadowRoot.querySelector('[part~="tablist"]');

      expect(tabList).to.exist;
    });

    it('should have "panels" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      const panels = el.shadowRoot.querySelector('[part~="panels"]');

      expect(panels).to.exist;
    });
  });

  describe('tab behavior', () => {
    it('should be hidden if no tabs', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      expect(el.hidden).to.be.true;
    });

    it('should display 2 tabs and 2 panels', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelectorAll('tab-trigger')).to.have.length(2);
      expect(el.querySelectorAll('tab-panel')).to.have.length(2);
    });

    it('should select the first tab if no tab is selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelector('tab-trigger[selected]')).to.equal(el.querySelector('tab-trigger'));
    });

    it('should select the second tab if the second tab is selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelector('tab-trigger[selected]')).to.equal(el.querySelectorAll('tab-trigger')[1]);
    });

    it('should hide panels if their tabs are not selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.true;
    });

    it('should select tab on click', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.querySelectorAll('tab-trigger')[1].click();

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select tab on click if disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.querySelectorAll('tab-trigger')[1].click();

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select a tab when calling "selectTab" method', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.selectTab(el.querySelectorAll('tab-trigger')[1]);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select a tab when calling "selectTab" method if tab is disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.selectTab(el.querySelectorAll('tab-trigger')[1]);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select a tab when calling "selectTabByIndex" method', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.selectTabByIndex(1);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select a tab when calling "selectTabByIndex" method if tab is disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.selectTabByIndex(1);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select the first non-disabled tab if a tab is disabled but also selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger disabled selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      // Tab 1 is disabled, so tab 2 should be selected
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should remove a tab and its panel when clicking on the close button', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      expect(el.querySelectorAll('tab-trigger').length).to.equal(3);
      expect(el.querySelectorAll('tab-panel').length).to.equal(3);

      el.querySelectorAll('tab-trigger')[1].shadowRoot.querySelector('[part~="close"]').click();

      expect(el.querySelectorAll('tab-trigger').length).to.equal(2);
      expect(el.querySelectorAll('tab-panel').length).to.equal(2);
    });
  });

  describe('keyboard navigation', () => {
    it('should cycle through tabs using "Right" arrow keys when activation="auto" and placement="top"', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="top">
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Right" arrow key should select tab 2
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Right" arrow key should select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      // Pressing "Right" arrow key should select tab 1 again
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Right" arrow keys when activation="auto", placement="top" and noTabCycle=true', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="top" no-tab-cycling>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Right" arrow key should select tab 2
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Right" arrow key should select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      // Pressing "Right" arrow key should keep tab 4 selected and not cycle to tab 1
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should cycle through tabs using "Down" arrow keys when activation="auto" and placement="start"', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="start">
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Down" arrow key should select tab 2
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Down" arrow key should select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      // Pressing "Down" arrow key should select tab 1 again
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Down" arrow keys when activation="auto", placement="start" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="start" no-tab-cycling>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Down" arrow key should select tab 2
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Down" arrow key should select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      // Pressing "Down" arrow key should keep tab 4 selected and not cycle to tab 1
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should cycle through tabs using "Right" arrow keys when activation="manual" and placement="top"', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="top">
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Right" arrow key should focus but not select tab 2
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Right" arrow key should focus but not select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Pressing "Right" arrow key should focus back on tab 1
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Right" arrow keys when activation="manual", placement="top" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="top" no-tab-cycling>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Right" arrow key should focus but not select tab 2
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Right" arrow key should focus but not select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Pressing "Right" arrow key should keep tab 4 focused and not focus tab 1
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Tab 1 should still be selected but not focused
      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.false;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should cycle through tabs using "Down" arrow keys when activation="manual" and placement="start"', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="start">
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Down" arrow key should focus but not select tab 2
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Down" arrow key should focus but not select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Pressing "Down" arrow key should focus back on tab 1
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Down" arrow keys when activation="manual", placement="start" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="start" no-tab-cycling>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);

      // Pressing "Down" arrow key should focus but not select tab 2
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Down" arrow key should focus but not select tab 4 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Pressing "Down" arrow key should keep tab 4 focused and not focus tab 1
      await sendKeys({ press: 'ArrowDown' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;

      // Tab 1 should still be selected but not focused
      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.false;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should cycle through tabs using "Left" arrow keys when activation="auto" and placement="top"', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="top">
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Left" arrow key should select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 1
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 4 again
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Left" arrow keys when activation="auto", placement="top" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="top" no-tab-cycling>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Left" arrow key should select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 1
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Left" arrow key should keep tab 1 selected and not cycle to tab 4
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should cycle through tabs using "Up" arrow keys when activation="auto" and placement="start"', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="start">
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Up" arrow key should select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Up" arrow key should select tab 1
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Up" arrow key should select tab 4 again
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Up" arrow keys when activation="auto", placement="start" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="start" no-tab-cycling>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Up" arrow key should select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Up" arrow key should select tab 1
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Up" arrow key should keep tab 1 selected and not cycle to tab 4
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('should cycle through tabs using "Left" arrow keys when activation="manual" and placement="top"', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="top">
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Left" arrow key should focus but not select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Left" arrow key should focus but not select tab 1
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Pressing "Left" arrow key should focus back on tab 4
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Left" arrow keys when activation="manual", placement="top" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="top" no-tab-cycling>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Left" arrow key should focus but not select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Left" arrow key should focus but not select tab 1
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Pressing "Left" arrow key should keep tab 1 focused and not focus tab 4
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Tab 4 should still be selected but not focused
      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.false;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should cycle through tabs using "Up" arrow keys when activation="manual" and placement="start"', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="start">
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Up" arrow key should focus but not select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Up" arrow key should focus but not select tab 1
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Pressing "Up" arrow key should focus back on tab 4
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should not cycle through tabs using "Up" arrow keys when activation="manual", placement="start" and noTabCycling=true', async () => {
      const el = await fixture(html`
        <tab-group activation="manual" placement="start" no-tab-cycling>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger selected>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
        </tab-group>
      `);

      // Tab 4 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[3]);

      // Pressing "Up" arrow key should focus but not select tab 2 (tab 3 is disabled)
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      // Pressing "Up" arrow key should focus but not select tab 1
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Pressing "Up" arrow key should keep tab 1 focused and not focus tab 4
      await sendKeys({ press: 'ArrowUp' });

      expect(el.querySelectorAll('tab-trigger')[0].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      // Tab 4 should still be selected but not focused
      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.false;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should select the first and last tab when pressing "Home" and "End" keys respectively', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger>Tab 5</tab-trigger>
          <tab-panel>Panel 5</tab-panel>
        </tab-group>
      `);

      // Tab 3 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);
      await sendKeys({ press: 'Home' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      await sendKeys({ press: 'End' });

      expect(el.querySelectorAll('tab-trigger')[4].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[4].hidden).to.be.false;
    });

    it('should select the first and last non-disabled tabs when pressing "Home" and "End" keys respectively', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger disabled>Tab 5</tab-trigger>
          <tab-panel>Panel 5</tab-panel>
        </tab-group>
      `);

      // Tab 3 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);
      await sendKeys({ press: 'Home' });

      // Tab 1 is disabled, so tab 2 should be selected
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      await sendKeys({ press: 'End' });

      // Tab 5 is disabled, so tab 4 should be selected
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.false;
    });

    it('should focus on the first and last non-disabled tabs when pressing "Home" and "End" keys respectively with activation "manual"', async () => {
      const el = await fixture(html`
        <tab-group activation="manual">
          <tab-trigger disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger>Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger disabled>Tab 5</tab-trigger>
          <tab-panel>Panel 5</tab-panel>
        </tab-group>
      `);

      // Tab 3 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;

      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);
      await sendKeys({ press: 'Home' });

      // Tab 1 is disabled, so tab 2 should be focused
      expect(el.querySelectorAll('tab-trigger')[1].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;

      await sendKeys({ press: 'End' });

      // Tab 5 is disabled, so tab 4 should be focused
      expect(el.querySelectorAll('tab-trigger')[3].matches(':focus')).to.be.true;
      expect(el.querySelectorAll('tab-trigger')[3].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[3].hidden).to.be.true;
    });

    it('should select a tab when focusing on it and pressing "Enter" or "Space" keys', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Tab 2 should be selected when pressing "Enter" key
      await triggerFocusFor(el.querySelectorAll('tab-trigger')[1]);
      await sendKeys({ press: 'Enter' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Tab 3 should be selected when pressing "Space" key
      await triggerFocusFor(el.querySelectorAll('tab-trigger')[2]);
      await sendKeys({ press: 'Space' });

      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;
    });

    it('should ignore any other key press', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Tab 1 should still be selected when pressing "A" key
      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);
      await sendKeys({ press: 'A' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;
    });

    it('test navigation with direcionality set to RTL', async () => {
      const el = await fixture(html`
        <tab-group dir="rtl">
          <tab-trigger>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      // Tab 1 should be selected by default
      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 2
      await triggerFocusFor(el.querySelectorAll('tab-trigger')[0]);
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 3
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;

      // Pressing "Left" arrow key should select tab 1 again
      await sendKeys({ press: 'ArrowLeft' });

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      // Pressing "Right" arrow key should select tab 3
      await sendKeys({ press: 'ArrowRight' });

      expect(el.querySelectorAll('tab-trigger')[2].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[2].hidden).to.be.false;
    });

    it('should remove a closable tab and its panel when pressing Delete', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const tab = el.querySelectorAll('tab-trigger')[1];

      await triggerFocusFor(tab);
      await sendKeys({ press: 'Delete' });

      expect(el.querySelectorAll('tab-trigger')).to.have.length(1);
      expect(el.querySelectorAll('tab-panel')).to.have.length(1);
    });
  });

  describe('custom events', () => {
    describe('custom events', () => {
      it('should fire "tab-change" event when the selected tab changes', async () => {
        const el = await fixture(html`
          <tab-group>
            <tab-trigger selected>Tab 1</tab-trigger>
            <tab-panel>Panel 1</tab-panel>
            <tab-trigger>Tab 2</tab-trigger>
            <tab-panel>Panel 2</tab-panel>
          </tab-group>
        `);

        const [firstTab, secondTab] = el.querySelectorAll('tab-trigger');
        const listener = oneEvent(el, 'tab-change');

        secondTab.click();

        const { detail } = await listener;

        expect(detail.currentTab).to.equal(secondTab);
        expect(detail.previousTab).to.equal(firstTab);
      });

      it('should fire "tab-change" event when the selected tab is closed', async () => {
        const el = await fixture(html`
          <tab-group>
            <tab-trigger>Tab 1</tab-trigger>
            <tab-panel>Panel 1</tab-panel>
            <tab-trigger selected closable>Tab 2</tab-trigger>
            <tab-panel>Panel 2</tab-panel>
          </tab-group>
        `);

        const [firstTab, secondTab] = el.querySelectorAll('tab-trigger');
        const listener = oneEvent(el, 'tab-change');

        secondTab.shadowRoot.querySelector('[part~="close"]').click();

        const { detail } = await listener;

        expect(detail.currentTab).to.equal(firstTab);
        expect(detail.previousTab).to.equal(secondTab);
      });

      it('should not fire "tab-change" event when an unselected tab is closed', async () => {
        const el = await fixture(html`
          <tab-group>
            <tab-trigger selected>Tab 1</tab-trigger>
            <tab-panel>Panel 1</tab-panel>
            <tab-trigger closable>Tab 2</tab-trigger>
            <tab-panel>Panel 2</tab-panel>
          </tab-group>
        `);

        const secondTab = el.querySelectorAll('tab-trigger')[1];
        const tabSlot = el.shadowRoot.querySelector('slot[name="tab"]');
        const slotChanged = oneEvent(tabSlot, 'slotchange');
        const spy = sinon.spy();

        el.addEventListener('tab-change', spy);

        secondTab.shadowRoot.querySelector('[part~="close"]').click();

        await slotChanged;

        sinon.assert.notCalled(spy);
      });

      it('should fire "tab-change" event with a null current tab when the last tab is closed', async () => {
        const el = await fixture(html`
          <tab-group>
            <tab-trigger selected closable>Tab 1</tab-trigger>
            <tab-panel>Panel 1</tab-panel>
          </tab-group>
        `);

        const tab = el.querySelector('tab-trigger');
        const listener = oneEvent(el, 'tab-change');

        tab.shadowRoot.querySelector('[part~="close"]').click();

        const { detail } = await listener;

        expect(detail.currentTab).to.be.null;
        expect(detail.previousTab).to.equal(tab);
      });

      it('should fire "tab-close" event when a closable tab is closed', async () => {
        const el = await fixture(html`
          <tab-group>
            <tab-trigger closable>Tab 1</tab-trigger>
            <tab-panel>Panel 1</tab-panel>
          </tab-group>
        `);

        const tab = el.querySelector('tab-trigger');
        const listener = oneEvent(el, 'tab-close');

        tab.shadowRoot.querySelector('[part~="close"]').click();

        const { detail } = await listener;

        expect(detail.tab).to.equal(tab);
      });
    });
  });
});
