import {
  aTimeout,
  elementUpdated,
  expect,
  fixture,
  fixtureCleanup,
  html,
  oneEvent,
  triggerFocusFor
} from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import sinon from 'sinon';
import { TabGroup } from '../src/tab-group.js';

TabGroup.define();

describe('tab-group', () => {
  beforeEach(() => {
    sinon.spy(console, 'error');

    // Disable ResizeObserver loop limit exceeded error.
    // https://stackoverflow.com/questions/49384120/resizeobserver-loop-limit-exceeded/64197640#64197640
    const errorHandler = window.onerror;
    window.onerror = (event, source, lineno, colno, error) => {
      if (event.includes('ResizeObserver') || event === 'Script error.') {
        return true;
      } else if (errorHandler) {
        return errorHandler(event, source, lineno, colno, error);
      } else {
        return true;
      }
    };
  });

  afterEach(() => {
    fixtureCleanup();
    console.error.restore();
    sinon.restore();
  });

  describe('accessibility', () => {
    it('passes accessibility test', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" closable>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      await expect(el).to.be.accessible();
    });

    it('the tabs container should have role="tablist"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.getAttribute('role')).to.equal('tablist');
    });

    it('the tablist element should have aria-orientation="horizontal" when placement="top"', async () => {
      const el = await fixture(html`<tab-group placement="top"></tab-group>`);
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.getAttribute('aria-orientation')).to.equal('horizontal');
    });

    it('the tablist element should have aria-orientation="horizontal" when placement="bottom"', async () => {
      const el = await fixture(html`<tab-group placement="bottom"></tab-group>`);
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.getAttribute('aria-orientation')).to.equal('horizontal');
    });

    it('the tablist element should have aria-orientation="vertical" when placement="start"', async () => {
      const el = await fixture(html`<tab-group placement="start"></tab-group>`);
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.getAttribute('aria-orientation')).to.equal('vertical');
    });

    it('the tablist element should have aria-orientation="vertical" when placement="end"', async () => {
      const el = await fixture(html`<tab-group placement="end"></tab-group>`);
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.getAttribute('aria-orientation')).to.equal('vertical');
    });

    it('the selected tab should have aria-selected="true"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);
      const selectedTab = el.querySelector('tab-trigger[selected]');
      expect(selectedTab.getAttribute('aria-selected')).to.equal('true');
    });

    it('the selected tab should have tabindex="0"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);
      const selectedTab = el.querySelector('tab-trigger[selected]');
      expect(selectedTab.getAttribute('tabindex')).to.equal('0');
    });

    it('the non-selected tabs should have tabindex="-1"', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
          <tab-trigger role="heading" disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);
      const disabledTab = el.querySelector('tab-trigger[disabled]');
      expect(disabledTab.getAttribute('aria-disabled')).to.equal('true');
    });
  });

  describe('attributes - properties', () => {
    it('reflects attribute "placement" to property "placement"', async () => {
      const el = await fixture(html`<tab-group placement="top"></tab-group>`);
      expect(el.placement).to.equal('top');
    });

    it('reflects property "placelement" to attribute "placement"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.placement = 'top';
      await elementUpdated(el);
      expect(el.getAttribute('placement')).to.equal('top');
    });

    it('reflects attribute "no-scroll-controls" to property "noScrollControls"', async () => {
      const el = await fixture(html`<tab-group no-scroll-controls></tab-group>`);
      expect(el.noScrollControls).to.be.true;
    });

    it('reflects property "noScrollControls" to attribute "no-scroll-controls"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.noScrollControls = true;
      await elementUpdated(el);
      expect(el).to.have.attribute('no-scroll-controls');
    });

    it('should remove attribute "no-scroll-controls" if property "noScrollControls" is false', async () => {
      const el = await fixture(html`<tab-group no-scroll-controls></tab-group>`);
      el.noScrollControls = false;
      await elementUpdated(el);
      expect(el).to.not.have.attribute('no-scroll-controls');
    });

    it('reflects attribute "scroll-distance" to property "scrollDistance"', async () => {
      const el = await fixture(html`<tab-group scroll-distance="100"></tab-group>`);
      expect(el.scrollDistance).to.equal(100);
    });

    it('reflects property "scrollDistance" to attribute "scroll-distance"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.scrollDistance = 100;
      await elementUpdated(el);
      expect(el.getAttribute('scroll-distance')).to.equal('100');
    });

    it('if "scrollDistance" property is falsy, it should be set to 200', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.scrollDistance = null;
      await elementUpdated(el);
      expect(el.scrollDistance).to.equal(200);
    });

    it('reflects attribute "activation" to property "activation"', async () => {
      const el = await fixture(html`<tab-group activation="manual"></tab-group>`);
      expect(el.activation).to.equal('manual');
    });

    it('reflects property "activation" to attribute "activation"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.activation = 'manual';
      await elementUpdated(el);
      expect(el.getAttribute('activation')).to.equal('manual');
    });

    it('if "activation" property is falsy, it should be set to "auto"', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      el.activation = null;
      await elementUpdated(el);
      expect(el.activation).to.equal('auto');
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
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

    it('should have "nav" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const nav = el.shadowRoot.querySelector('[part*="nav"]');
      expect(nav).to.exist;
    });

    it('should have "nav--has-scroll-controls" CSS part if nav container is small enough and scroll controls are enabled', async () => {
      const el = await fixture(html`
        <!-- Small container to ensure nav is scrollable -->
        <tab-group style="width: 50px;">
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);
      await elementUpdated(el);
      await aTimeout(100); // Wait for ResizeObserver
      const nav = el.shadowRoot.querySelector('[part*="nav--has-scroll-controls"]');
      expect(nav).to.exist;
    });

    it('should not have "nav--has-scroll-controls" CSS part if nav container is small enough but scroll controls are not enabled', async () => {
      const el = await fixture(html`
        <!-- Small container to ensure nav is scrollable -->
        <tab-group no-scroll-controls style="width: 50px;">
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);
      await elementUpdated(el);
      await aTimeout(100); // Wait for ResizeObserver
      const nav = el.shadowRoot.querySelector('[part*="nav--has-scroll-controls"]');
      expect(nav).to.not.exist;
    });

    it('should have "scroll-button" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const scrollButton = el.shadowRoot.querySelector('[part*="scroll-button"]');
      expect(scrollButton).to.exist;
    });

    it('should have "scroll-button--start" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const scrollButtonStart = el.shadowRoot.querySelector('[part*="scroll-button--start"]');
      expect(scrollButtonStart).to.exist;
    });

    it('should have "scroll-button--end" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const scrollButtonEnd = el.shadowRoot.querySelector('[part*="scroll-button--end"]');
      expect(scrollButtonEnd).to.exist;
    });

    it('should have "scroll-button-icon" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const scrollButtonIcon = el.shadowRoot.querySelector('[part*="scroll-button-icon"]');
      expect(scrollButtonIcon).to.exist;
    });

    it('should have "tabs" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const tabs = el.shadowRoot.querySelector('[part*="tabs"]');
      expect(tabs).to.exist;
    });

    it('should have "panels" CSS part', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);
      const panels = el.shadowRoot.querySelector('[part*="panels"]');
      expect(panels).to.exist;
    });
  });

  describe('basic functionality', () => {
    it('should be hidden if no tabs', async () => {
      const el = await fixture(html`<tab-group></tab-group>`);

      expect(el.hidden).to.be.true;
    });

    it('should display 2 tabs and 2 panels', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelectorAll('tab-trigger')).to.have.length(2);
      expect(el.querySelectorAll('tab-panel')).to.have.length(2);
    });

    it('should select the first tab if no tab is selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelector('tab-trigger[selected]')).to.equal(el.querySelector('tab-trigger'));
    });

    it('should select the second tab if the second tab is selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" selected>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      expect(el.querySelector('tab-trigger[selected]')).to.equal(el.querySelectorAll('tab-trigger')[1]);
    });

    it('should hide panels if their tabs are not selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.querySelectorAll('tab-trigger')[1].click();
      await elementUpdated(el);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select tab on click if disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      el.querySelectorAll('tab-trigger')[1].click();
      await elementUpdated(el);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select a tab when calling "selectTab" method', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      await elementUpdated(el);

      el.selectTab(el.querySelectorAll('tab-trigger')[1]);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select a tab when calling "selectTab" method if tab is disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      await elementUpdated(el);

      el.selectTab(el.querySelectorAll('tab-trigger')[1]);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select a tab when calling "selectTabByIndex" method', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      await elementUpdated(el);

      el.selectTabByIndex(1);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.true;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.false;
    });

    it('should not select a tab when calling "selectTabByIndex" method if tab is disabled', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" disabled>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      await elementUpdated(el);

      el.selectTabByIndex(1);

      expect(el.querySelectorAll('tab-trigger')[0].selected).to.be.true;
      expect(el.querySelectorAll('tab-panel')[0].hidden).to.be.false;

      expect(el.querySelectorAll('tab-trigger')[1].selected).to.be.false;
      expect(el.querySelectorAll('tab-panel')[1].hidden).to.be.true;
    });

    it('should select the first non-disabled tab if a tab is disabled but also selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" disabled selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      expect(el.querySelectorAll('tab-trigger').length).to.equal(3);
      expect(el.querySelectorAll('tab-panel').length).to.equal(3);

      el.querySelectorAll('tab-trigger')[1].shadowRoot.querySelector('.tab__close').click();

      expect(el.querySelectorAll('tab-trigger').length).to.equal(2);
      expect(el.querySelectorAll('tab-panel').length).to.equal(2);
    });
  });

  describe('keyboard navigation', () => {
    it('should cycle through tabs using "Right" arrow keys when activation="auto" and placement="top"', async () => {
      const el = await fixture(html`
        <tab-group activation="auto" placement="top">
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" disabled>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading" selected>Tab 4</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger role="heading">Tab 5</tab-trigger>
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
          <tab-trigger role="heading" disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger role="heading" disabled>Tab 5</tab-trigger>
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
          <tab-trigger role="heading" disabled>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading" selected>Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
          <tab-trigger role="heading">Tab 4</tab-trigger>
          <tab-panel>Panel 4</tab-panel>
          <tab-trigger role="heading" disabled>Tab 5</tab-trigger>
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
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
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
  });

  describe('scroll functionality', () => {
    it('should display scroll buttons if tabs overflow', async () => {
      const el = await fixture(html`
        <tab-group style="width: 100px;">
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const scrollButtons = el.shadowRoot.querySelectorAll('.tab-group__scroll-button');
      scrollButtons.forEach(button => {
        expect(button.hidden).to.be.false;
      });
    });

    it('should not display scroll buttons if tabs overflow when "no-scroll-controls" is set', async () => {
      const el = await fixture(html`
        <tab-group no-scroll-controls style="width: 100px;">
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const scrollButtons = el.shadowRoot.querySelectorAll('.tab-group__scroll-button');
      scrollButtons.forEach(button => expect(button.hidden).to.be.true);
    });

    it('should scroll tabs on scroll button click', async () => {
      const el = await fixture(html`
        <tab-group style="width: 100px; --scroll-behavior: auto;">
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
          <tab-trigger role="heading">Tab 3</tab-trigger>
          <tab-panel>Panel 3</tab-panel>
        </tab-group>
      `);

      const scrollEndButton = el.shadowRoot.querySelector('.tab-group__scroll-button--end');
      scrollEndButton.click();
      await aTimeout(250); // Wait for scroll to finish.
      const tabsContainer = el.shadowRoot.querySelector('.tab-group__tabs');
      expect(tabsContainer.scrollLeft).to.be.greaterThan(0);
    });
  });

  describe('custom events', () => {
    it('should fire "tab-show" event when tab is shown', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const secondTab = el.querySelectorAll('tab-trigger')[1];
      const listener = oneEvent(el, 'tab-show');
      secondTab.click();
      const { detail } = await listener;
      expect(detail).to.deep.equal({ tab: secondTab });
    });

    it('should fire "tab-hide" event when tab is hidden', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading">Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const [firstTab, secondTab] = el.querySelectorAll('tab-trigger');
      const listener = oneEvent(el, 'tab-hide');
      secondTab.click();
      const { detail } = await listener;
      expect(detail).to.deep.equal({ tab: firstTab });
    });

    it('should fire "tab-hide" event when tab is hidden if tab is closed by user and is currently selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" selected closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const spy = sinon.spy();
      el.addEventListener('tab-hide', spy);
      el.querySelectorAll('tab-trigger')[1].shadowRoot.querySelector('.tab__close').click();
      sinon.assert.calledOnce(spy);
    });

    it('should not fire "tab-hide" event when tab is hidden if tab is closed by user and is not currently selected', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading" selected>Tab 1</tab-trigger>
          <tab-panel>Panel 1</tab-panel>
          <tab-trigger role="heading" closable>Tab 2</tab-trigger>
          <tab-panel>Panel 2</tab-panel>
        </tab-group>
      `);

      const spy = sinon.spy();
      el.addEventListener('tab-hide', spy);
      el.querySelectorAll('tab-trigger')[1].shadowRoot.querySelector('.tab__close').click();
      sinon.assert.notCalled(spy);
    });
  });

  describe('errors', () => {
    it('should log an error if a tab is not a sibling of a tab-panel element', async () => {
      const el = await fixture(html`
        <tab-group>
          <tab-trigger role="heading">Tab 1</tab-trigger>
        </tab-group>
      `);

      const tab = el.querySelector('tab-trigger');

      sinon.assert.calledOnceWithExactly(console.error, 'Tab trigger must be followed by a tab panel:', tab);
    });
  });
});
