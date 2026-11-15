import { expect, fixture, fixtureCleanup, html } from '@open-wc/testing';
import { TabGroup } from '../src/tab-group.js';

describe('tab-group upgrading', () => {
  afterEach(() => {
    fixtureCleanup();
  });

  it('should preserve properties set before the custom element is defined', async () => {
    const container = await fixture(html`<div></div>`);
    const el = document.createElement('tab-group');

    // Set properties before upgrading
    el.placement = 'start';
    el.noScrollControls = true;
    el.scrollDistance = 100;
    el.scrollStartLabel = 'Scroll to left';
    el.scrollEndLabel = 'Scroll to right';
    el.activation = 'manual';
    el.noTabCycling = true;

    // Register and explicitly upgrade the detached element.
    TabGroup.define();
    customElements.upgrade(el);

    // Connect the element so connectedCallback runs
    container.appendChild(el);

    expect(el.getAttribute('placement')).to.equal('start');
    expect(el.getAttribute('no-scroll-controls')).to.equal('');
    expect(el.getAttribute('scroll-distance')).to.equal('100');
    expect(el.getAttribute('scroll-start-label')).to.equal('Scroll to left');
    expect(el.getAttribute('scroll-end-label')).to.equal('Scroll to right');
    expect(el.getAttribute('activation')).to.equal('manual');
    expect(el.getAttribute('no-tab-cycling')).to.equal('');
  });
});
