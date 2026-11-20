/*!
 * @georapbox/tab-group
 * A custom element for creating accessible, keyboard-navigable tabs and tab panels.
 *
 * @version 1.0.0
 * @homepage https://github.com/georapbox/tab-group#readme
 * @author George Raptis <georapbox@gmail.com>
 * @license MIT
 */
var _=`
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
`,u=document.createElement("template");u.innerHTML=`
  <style>${_}</style>

  <div part="base" class="tab">
    <slot></slot>
  </div>
`;var d="Press Delete to close this tab.",p=document.createElement("template");p.innerHTML=`
  <span part="close-tab" class="tab__close">
    <slot name="close-icon">
      <svg part="close-tab-icon" aria-hidden="true" width="0.875em" height="0.875em" viewBox="0 0 16 16" fill="currentColor">
        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
      </svg>
    </slot>
  </span>
`;var r=class extends HTMLElement{#t=!1;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(u.content.cloneNode(!0)))}static get observedAttributes(){return["selected","disabled","closable"]}attributeChangedCallback(t,e,s){t==="selected"&&e!==s&&(this.setAttribute("aria-selected",this.selected.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0")),t==="disabled"&&e!==s&&(this.setAttribute("aria-disabled",this.disabled.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0")),(t==="closable"||t==="disabled")&&e!==s&&this.#s()}connectedCallback(){this.#n("selected"),this.#n("disabled"),this.#n("closable"),this.setAttribute("slot","tab"),this.setAttribute("role","tab"),this.setAttribute("aria-selected",this.selected.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0"),this.#s(),this.addEventListener("keydown",this.#l)}disconnectedCallback(){this.removeEventListener("keydown",this.#l)}get selected(){return this.hasAttribute("selected")}set selected(t){this.toggleAttribute("selected",!!t)}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get closable(){return this.hasAttribute("closable")}set closable(t){this.toggleAttribute("closable",!!t)}#s(){let t=this.shadowRoot?.querySelector(".tab__close")??null;if(this.closable&&!this.disabled){if(this.setAttribute("aria-keyshortcuts","Delete"),this.hasAttribute("aria-description")||(this.setAttribute("aria-description",d),this.#t=!0),!t){let e=p.content.querySelector(".tab__close")?.cloneNode(!0);e&&(e.addEventListener("click",this.#r),this.shadowRoot?.querySelector(".tab")?.appendChild(e))}}else this.removeAttribute("aria-keyshortcuts"),this.#t&&(this.getAttribute("aria-description")===d&&this.removeAttribute("aria-description"),this.#t=!1),t&&(t.removeEventListener("click",this.#r),t.remove())}#r=t=>{t.stopPropagation(),this.#a()};#l=t=>{t.key!=="Delete"||!this.closable||this.disabled||t.target!==this||t.altKey||t.ctrlKey||t.metaKey||t.shiftKey||(t.preventDefault(),this.#a())};#a(){let t=new CustomEvent("tab-close",{bubbles:!0,composed:!0,detail:{tab:this}});this.dispatchEvent(t)}#n(t){let e=this;if(Object.hasOwn(e,t)){let s=e[t];delete e[t],e[t]=s}}};var y=`
  :host {
    box-sizing: border-box;
    display: block;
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
`,g=document.createElement("template");g.innerHTML=`
  <style>${y}</style>

  <div part="base" class="tab-panel">
    <slot></slot>
  </div>
`;var a=class extends HTMLElement{#t=!1;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(g.content.cloneNode(!0)))}connectedCallback(){this.setAttribute("slot","panel"),this.setAttribute("role","tabpanel"),this.#t||(this.hidden=!0,this.#t=!0)}};var w=`
  :host {
    --tab-group-selected-tab-color: #005fcc;
    --tab-group-selected-tab-background-color: transparent;
    --tab-group-tabs-scroll-behavior: smooth;
    --tab-group-scroll-button-width: 2.125em;
    --tab-group-scroll-button-height: 2.125em;
    --tab-group-scroll-button-inline-offset: 0rem;

    box-sizing: border-box;
    display: block;
    contain: content;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --tab-group-tabs-scroll-behavior: auto;
    }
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

  .tab-group {
    display: flex;
    width: 100%;
  }

  .tab-group__nav {
    position: relative;
  }

  .tab-group__nav--has-scroll-controls {
    padding: 0 calc(var(--tab-group-scroll-button-width) + var(--tab-group-scroll-button-inline-offset));
  }

  .tab-group__scroll-button {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: var(--tab-group-scroll-button-width);
    height: var(--tab-group-scroll-button-height);
    padding: 0; /* Required for iOS, otherwise the svg is not visible: https://stackoverflow.com/questions/66532071/flex-svg-behaving-strange-in-ios-safari-14-0-3 */
    border: 0;
    z-index: 1;
    background-color: transparent;
    font-size: inherit;
    cursor: pointer;
    color: currentColor;
  }

  .tab-group__scroll-button--start {
    left: var(--tab-group-scroll-button-inline-offset);
  }

  .tab-group__scroll-button--end {
    right: var(--tab-group-scroll-button-inline-offset);
  }

  :host([dir="rtl"]) .tab-group__scroll-button--start,
  :host(:dir(rtl)) .tab-group__scroll-button--start {
    right: var(--tab-group-scroll-button-inline-offset);
    left: auto;
    transform: translateY(-50%) rotate(180deg);
  }

  :host([dir="rtl"]) .tab-group__scroll-button--end,
  :host(:dir(rtl)) .tab-group__scroll-button--end {
    left: var(--tab-group-scroll-button-inline-offset);
    right: auto;
    transform: translateY(-50%) rotate(180deg);
  }

  .tab-group__tabs {
    display: flex;
    padding: 0.25rem;
    overflow-x: auto;
    scroll-behavior: var(--tab-group-tabs-scroll-behavior);
    scrollbar-width: none;
  }

  .tab-group__tabs::-webkit-scrollbar {
    display: none;
  }

  .tab-group__panels {
    padding: 1rem 0;
  }

  /* placement="top" */
  .tab-group,
  :host([placement="top"]) .tab-group {
    flex-direction: column;
  }

  /* placement="bottom" */
  :host([placement="bottom"]) .tab-group {
    flex-direction: column;
  }

  :host([placement="bottom"]) .tab-group__nav {
    order: 1;
  }

  /* placement="start" */
  :host([placement="start"]) .tab-group {
    flex-direction: row;
  }

  :host([placement="start"]) .tab-group__tabs {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement="start"]) .tab-group__panels {
    flex: 1;
    padding: 0 1rem;
  }

  /* placement="end" */
  :host([placement="end"]) .tab-group {
    flex-direction: row;
  }

  :host([placement="end"]) .tab-group__nav {
    order: 1;
  }

  :host([placement="end"]) .tab-group__tabs {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement="end"]) .tab-group__panels {
    flex: 1;
    padding: 0 1rem;
  }
`,m=document.createElement("template");m.innerHTML=`
  <style>${w}</style>

  <div part="base" class="tab-group">
    <div part="nav" class="tab-group__nav">
      <button type="button" part="scroll-button scroll-button--start" class="tab-group__scroll-button tab-group__scroll-button--start" aria-label="Scroll tabs towards start">
        <slot name="scroll-start-icon">
          <svg part="scroll-button-icon scroll-button-icon--start" aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor">
            <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
          </svg>
        </slot>
      </button>

      <div part="tabs" class="tab-group__tabs" role="tablist" tabindex="-1">
        <slot name="tab"></slot>
      </div>

      <button type="button" part="scroll-button scroll-button--end" class="tab-group__scroll-button tab-group__scroll-button--end" aria-label="Scroll tabs towards end">
        <slot name="scroll-end-icon">
          <svg part="scroll-button-icon scroll-button-icon--end" aria-hidden="true" width="1rem" height="1em" viewBox="0 0 16 16" fill="currentColor">
            <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
          </svg>
        </slot>
      </button>
    </div>

    <div part="panels" class="tab-group__panels">
      <slot name="panel"></slot>
    </div>
  </div>
`;var f=class extends HTMLElement{#t=null;#s=null;#r=!1;#l=null;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(m.content.cloneNode(!0)))}static get observedAttributes(){return["placement","no-scroll-controls","scroll-start-label","scroll-end-label"]}attributeChangedCallback(t,e,s){t==="placement"&&e!==s&&this.#i(),t==="no-scroll-controls"&&e!==s&&this.#i(),(t==="scroll-start-label"||t==="scroll-end-label")&&e!==s&&this.#g()}get placement(){let t=this.getAttribute("placement");return t==="top"||t==="bottom"||t==="start"||t==="end"?t:"top"}set placement(t){t!=null&&this.setAttribute("placement",t)}get noScrollControls(){return this.hasAttribute("no-scroll-controls")}set noScrollControls(t){this.toggleAttribute("no-scroll-controls",!!t)}get scrollDistance(){let t=Number(this.getAttribute("scroll-distance"));return Math.abs(t)||200}set scrollDistance(t){this.setAttribute("scroll-distance",Math.abs(t).toString()||"200")}get scrollStartLabel(){return this.getAttribute("scroll-start-label")||"Scroll tabs towards start"}set scrollStartLabel(t){t==null?this.removeAttribute("scroll-start-label"):this.setAttribute("scroll-start-label",t)}get scrollEndLabel(){return this.getAttribute("scroll-end-label")||"Scroll tabs towards end"}set scrollEndLabel(t){t==null?this.removeAttribute("scroll-end-label"):this.setAttribute("scroll-end-label",t)}get activation(){return this.getAttribute("activation")==="manual"?"manual":"auto"}set activation(t){this.setAttribute("activation",t||"auto")}get noTabCycling(){return this.hasAttribute("no-tab-cycling")}set noTabCycling(t){this.toggleAttribute("no-tab-cycling",!!t)}connectedCallback(){this.#o("placement"),this.#o("noScrollControls"),this.#o("scrollDistance"),this.#o("scrollStartLabel"),this.#o("scrollEndLabel"),this.#o("activation"),this.#o("noTabCycling");let t=this.shadowRoot?.querySelector("slot[name=tab]")??null,e=this.shadowRoot?.querySelector("slot[name=panel]")??null,s=this.shadowRoot?.querySelector(".tab-group__tabs")??null,l=this.shadowRoot?.querySelector(".tab-group__nav")??null,o=Array.from(this.shadowRoot?.querySelectorAll(".tab-group__scroll-button")||[]);t?.addEventListener("slotchange",this.#c),e?.addEventListener("slotchange",this.#c),s?.addEventListener("click",this.#v),s?.addEventListener("keydown",this.#m),o.forEach(n=>n.addEventListener("click",this.#_)),this.addEventListener("tab-close",this.#y),"ResizeObserver"in window&&(this.#t=new ResizeObserver(n=>{this.#s=window.requestAnimationFrame(()=>{let i=n?.[0]?.target,h=i?.scrollWidth>i?.clientWidth;o.forEach(v=>v.toggleAttribute("hidden",!h)),l?.part.toggle("nav--has-scroll-controls",h),l?.classList.toggle("tab-group__nav--has-scroll-controls",h)})})),this.#u(),this.#i(),this.#g()}disconnectedCallback(){let t=this.shadowRoot?.querySelector("slot[name=tab]")??null,e=this.shadowRoot?.querySelector("slot[name=panel]")??null,s=this.shadowRoot?.querySelector(".tab-group__tabs")??null,l=Array.from(this.shadowRoot?.querySelectorAll(".tab-group__scroll-button")||[]);t?.removeEventListener("slotchange",this.#c),e?.removeEventListener("slotchange",this.#c),s?.removeEventListener("click",this.#v),s?.removeEventListener("keydown",this.#m),l.forEach(o=>o.removeEventListener("click",this.#_)),this.removeEventListener("tab-close",this.#y),this.#n()}#a(){if(!this.#t)return;let t=this.shadowRoot?.querySelector(".tab-group__tabs")??null;t&&(this.#t.unobserve(t),this.#t.observe(t))}#n(){this.#t&&(this.#t.disconnect(),this.#s!==null&&(window.cancelAnimationFrame(this.#s),this.#s=null))}#d(){return window.CSS.supports("selector(:dir(ltr))")?this.matches(":dir(ltr)")?"ltr":"rtl":window.getComputedStyle(this).direction||"ltr"}#u(){this.hidden=this.#e().length===0}#A(){let t=this.#e();this.#u(),t.forEach(e=>{let s=e.nextElementSibling;if(!(s instanceof a)){e.ariaControlsElements=[];return}e.ariaControlsElements=[s],s.ariaLabelledByElements=[e]})}#S(){return Array.from(this.children).filter(t=>t instanceof a)}#e(){return Array.from(this.children).filter(t=>t instanceof r)}#p(t){if(!(t instanceof r)||t.parentElement!==this)return null;let e=t.nextElementSibling;return e instanceof a?e:null}#C(){return this.#e().find(e=>!e.disabled)||null}#E(){let t=this.#e();for(let e=t.length-1;e>=0;e--)if(!t[e].disabled)return t[e];return null}#h(){let t=this.#e(),e=this.activation==="manual"?t.findIndex(l=>l.matches(":focus")):t.findIndex(l=>l.selected),s=e===-1?t.length:e;for(let l=1;l<=t.length;l++){let o=s-l;if(this.noTabCycling&&o<0)return null;let n=t[(o+t.length)%t.length];if(!n.disabled)return n}return null}#b(){let t=this.#e(),e=this.activation==="manual"?t.findIndex(s=>s.matches(":focus")):t.findIndex(s=>s.selected);for(let s=1;s<=t.length;s++){let l=e+s;if(this.noTabCycling&&l>=t.length)return null;let o=t[l%t.length];if(!o.disabled)return o}return null}#x(){let t=this.#e(),e=this.#S();t.forEach(s=>s.selected=!1),e.forEach(s=>s.hidden=!0)}#i(){let t=this.shadowRoot?.querySelector(".tab-group__nav")??null,e=this.shadowRoot?.querySelector(".tab-group__tabs")??null,s=Array.from(this.shadowRoot?.querySelectorAll(".tab-group__scroll-button")||[]),l=this.placement==="start"||this.placement==="end";e?.setAttribute("aria-orientation",l?"vertical":"horizontal"),this.noScrollControls||l?(this.#n(),s.forEach(o=>o.hidden=!0),t?.part.remove("nav--has-scroll-controls"),t?.classList.remove("tab-group__nav--has-scroll-controls")):(this.#a(),s.forEach(o=>o.hidden=!1))}#g(){let t=this.shadowRoot?.querySelector(".tab-group__scroll-button--start")??null,e=this.shadowRoot?.querySelector(".tab-group__scroll-button--end")??null;t?.setAttribute("aria-label",this.scrollStartLabel),e?.setAttribute("aria-label",this.scrollEndLabel)}#L(){let t=this.#e(),e=t.find(l=>l.selected&&!l.disabled)||t.find(l=>!l.disabled)||null,s=this.#l;this.#f(e),this.#r&&this.#w(e,s)}#f(t){this.#x(),t&&(t.selected=!0);let e=this.#p(t);e&&(e.hidden=!1),this.#l=t}#c=t=>{this.#A(),this.#i(),this.#L(),t.currentTarget.name==="tab"&&(this.#r=!0)};#m=t=>{if(!(t.target instanceof r)||t.target.parentElement!==this||t.altKey)return;let e=this.placement,s=e==="top"||e==="bottom"?"horizontal":"vertical",l=this.#d(),o;switch(t.key){case"ArrowLeft":s==="horizontal"&&(o=l==="ltr"?this.#h():this.#b(),o&&(this.activation==="manual"?o.focus():this.selectTab(o)));break;case"ArrowRight":s==="horizontal"&&(o=l==="ltr"?this.#b():this.#h(),o&&(this.activation==="manual"?o.focus():this.selectTab(o)));break;case"ArrowUp":s==="vertical"&&(o=this.#h(),o&&(this.activation==="manual"?o.focus():this.selectTab(o)));break;case"ArrowDown":s==="vertical"&&(o=this.#b(),o&&(this.activation==="manual"?o.focus():this.selectTab(o)));break;case"Home":o=this.#C(),o&&(this.activation==="manual"?o.focus():this.selectTab(o));break;case"End":o=this.#E(),o&&(this.activation==="manual"?o.focus():this.selectTab(o));break;case"Enter":case" ":o=t.target,o&&this.selectTab(o);break;default:return}t.preventDefault()};#v=t=>{let e=t.composedPath().find(s=>s instanceof r);e?.parentElement===this&&this.selectTab(e)};#_=t=>{let e=t.currentTarget,s=this.shadowRoot?.querySelector(".tab-group__tabs")??null;if(!e||!s)return;let l=e.classList.contains("tab-group__scroll-button--start"),o=this.#d()==="ltr",n=l?o?-1:1:o?1:-1,c=s.scrollLeft;s.scrollTo({left:c+n*this.scrollDistance})};#y=t=>{let{tab:e}=t.detail;if(!(e instanceof r)||e.parentElement!==this)return;let s=this.#p(e);e.remove(),s?.remove()};#w(t,e){if(t===e)return;let s=new CustomEvent("tab-change",{bubbles:!0,composed:!0,detail:{currentTab:t,previousTab:e}});this.dispatchEvent(s)}#o(t){let e=this;if(Object.hasOwn(e,t)){let s=e[t];delete e[t],e[t]=s}}selectTabByIndex(t){let s=this.#e()[t];s&&this.selectTab(s)}selectTab(t){if(!t||t.disabled||t.selected||!this.#e().includes(t))return;let e=this.#l;this.#f(t),window.requestAnimationFrame(()=>{t.scrollIntoView({inline:"nearest",block:"nearest"}),t.focus()}),this.#w(t,e)}static define(t={}){let{prefix:e="",registry:s=globalThis.customElements}=t,l=n=>`${e?`${e}-`:""}${n}`,o=(n,c)=>{let i=l(n);s.get(i)||s.define(i,c)};o("tab-trigger",r),o("tab-panel",a),o("tab-group",this)}};export{f as TabGroup};
//# sourceMappingURL=tab-group.js.map
