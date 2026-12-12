/*!
 * @georapbox/tab-group
 * A set of three custom elements for creating tabbed interfaces.
 *
 * @version 1.0.0
 * @homepage https://github.com/georapbox/tab-group#readme
 * @author George Raptis <georapbox@gmail.com>
 * @license MIT
 */
var x=`
  :host {
    box-sizing: border-box;
    display: inline-block;
    scroll-margin: 2px;
    cursor: pointer;
  }

  :host(:focus-visible) {
    outline: 2px solid currentColor;
  }

  :host([disabled]) {
    opacity: 0.7;
    cursor: not-allowed;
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
`,p=document.createElement("template");p.innerHTML=`
  <style>${x}</style>

  <div part="base" class="tab">
    <span part="label" class="label">
      <slot></slot>
    </span>
  </div>
`;var u="Press Delete to close this tab.",m=document.createElement("template");m.innerHTML=`
  <span part="close" class="close">
    <slot name="close-icon">
      <svg part="close-icon" aria-hidden="true" width="0.875em" height="0.875em" viewBox="0 0 16 16" fill="currentColor">
        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z" />
      </svg>
    </slot>
  </span>
`;var a=class extends HTMLElement{#s=!1;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(p.content.cloneNode(!0)))}static get observedAttributes(){return["selected","disabled","closable"]}attributeChangedCallback(t,e,s){t==="selected"&&e!==s&&(this.setAttribute("aria-selected",this.selected.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0")),t==="disabled"&&e!==s&&(this.setAttribute("aria-disabled",this.disabled.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0")),(t==="closable"||t==="disabled")&&e!==s&&this.#n()}connectedCallback(){this.#a("selected"),this.#a("disabled"),this.#a("closable"),this.setAttribute("slot","tab"),this.setAttribute("role","tab"),this.setAttribute("aria-selected",this.selected.toString()),this.setAttribute("tabindex",this.disabled||!this.selected?"-1":"0"),this.#n(),this.addEventListener("keydown",this.#e)}disconnectedCallback(){this.removeEventListener("keydown",this.#e)}get selected(){return this.hasAttribute("selected")}set selected(t){this.toggleAttribute("selected",!!t)}get disabled(){return this.hasAttribute("disabled")}set disabled(t){this.toggleAttribute("disabled",!!t)}get closable(){return this.hasAttribute("closable")}set closable(t){this.toggleAttribute("closable",!!t)}#n(){let t=this.shadowRoot?.querySelector('[part~="close"]')??null;if(this.closable&&!this.disabled){if(this.setAttribute("aria-keyshortcuts","Delete"),this.hasAttribute("aria-description")||(this.setAttribute("aria-description",u),this.#s=!0),!t){let e=m.content.querySelector('[part~="close"]')?.cloneNode(!0);e&&(e.addEventListener("click",this.#l),this.shadowRoot?.querySelector('[part~="base"]')?.appendChild(e))}}else this.removeAttribute("aria-keyshortcuts"),this.#s&&(this.getAttribute("aria-description")===u&&this.removeAttribute("aria-description"),this.#s=!1),t&&(t.removeEventListener("click",this.#l),t.remove())}#l=t=>{t.stopPropagation(),this.#i()};#e=t=>{t.key!=="Delete"||!this.closable||this.disabled||t.target!==this||t.altKey||t.ctrlKey||t.metaKey||t.shiftKey||(t.preventDefault(),this.#i())};#i(){let t=new CustomEvent("tab-close",{bubbles:!0,composed:!0,detail:{tab:this}});this.dispatchEvent(t)}#a(t){let e=this;if(Object.hasOwn(e,t)){let s=e[t];delete e[t],e[t]=s}}};var A=`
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
`,f=document.createElement("template");f.innerHTML=`
  <style>${A}</style>

  <div part="base">
    <slot></slot>
  </div>
`;var o=class extends HTMLElement{#s=!1;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(f.content.cloneNode(!0)))}connectedCallback(){this.setAttribute("slot","panel"),this.setAttribute("role","tabpanel"),this.#s||(this.hidden=!0,this.#s=!0)}};var E=`
  :host {
    box-sizing: border-box;
    display: block;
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
    flex-direction: column;
    width: 100%;
  }

  .tablist {
    display: flex;
    min-width: 0;
    padding: 0.25rem;
    overflow-x: auto;
    scroll-behavior: smooth;
  }

  @media (prefers-reduced-motion: reduce) {
    .tablist {
      scroll-behavior: auto;
    }
  }

  .panels {
    padding: 1rem 0;
  }

  /* placement="bottom" */
  :host([placement="bottom"]) .tablist {
    order: 1;
  }

  /* placement="start" and placement="end" */
  :host([placement="start"]) .tab-group,
  :host([placement="end"]) .tab-group {
    flex-direction: row;
  }

  :host([placement="start"]) .tablist,
  :host([placement="end"]) .tablist {
    flex-direction: column;
    align-items: flex-start;
  }

  :host([placement="start"]) .panels,
  :host([placement="end"]) .panels {
    flex: 1;
    padding: 0 1rem;
  }

  /* placement="end" */
  :host([placement="end"]) .tablist {
    order: 1;
  }
`,y=document.createElement("template");y.innerHTML=`
  <style>${E}</style>

  <div part="base" class="tab-group">
    <div part="tablist" class="tablist" role="tablist" tabindex="-1">
      <slot name="tab"></slot>
    </div>

    <div part="panels" class="panels">
      <slot name="panel"></slot>
    </div>
  </div>
`;var g=class extends HTMLElement{#s=!1;#n=null;#l=null;#e=null;#i=null;constructor(){super();let t=this.shadowRoot;t||(t=this.attachShadow({mode:"open"}),t.appendChild(y.content.cloneNode(!0))),this.#n=t.querySelector('slot[name="tab"]'),this.#l=t.querySelector('slot[name="panel"]'),this.#e=t.querySelector('[part~="tablist"]')}static get observedAttributes(){return["placement","tablist-label"]}attributeChangedCallback(t,e,s){e!==s&&(t==="placement"&&this.#m(),t==="tablist-label"&&(s===null?this.#e?.removeAttribute("aria-label"):this.#e?.setAttribute("aria-label",s)))}get placement(){let t=this.getAttribute("placement");return t==="top"||t==="bottom"||t==="start"||t==="end"?t:"top"}set placement(t){t!=null&&this.setAttribute("placement",t)}get activation(){return this.getAttribute("activation")==="manual"?"manual":"auto"}set activation(t){this.setAttribute("activation",t||"auto")}get noTabCycling(){return this.hasAttribute("no-tab-cycling")}set noTabCycling(t){this.toggleAttribute("no-tab-cycling",!!t)}get tablistLabel(){return this.getAttribute("tablist-label")}set tablistLabel(t){t==null?this.removeAttribute("tablist-label"):this.setAttribute("tablist-label",t)}connectedCallback(){this.#r("placement"),this.#r("activation"),this.#r("noTabCycling"),this.#r("tablistLabel"),this.#n?.addEventListener("slotchange",this.#o),this.#l?.addEventListener("slotchange",this.#o),this.#e?.addEventListener("click",this.#y),this.#e?.addEventListener("keydown",this.#g),this.addEventListener("tab-close",this.#v),this.#b(),this.#m()}disconnectedCallback(){this.#n?.removeEventListener("slotchange",this.#o),this.#l?.removeEventListener("slotchange",this.#o),this.#e?.removeEventListener("click",this.#y),this.#e?.removeEventListener("keydown",this.#g),this.removeEventListener("tab-close",this.#v)}#a(){return CSS.supports("selector(:dir(rtl))")?this.matches(":dir(rtl)")?"rtl":"ltr":getComputedStyle(this).direction==="rtl"?"rtl":"ltr"}#b(){this.hidden=this.#t().length===0}#A(){let t=this.#t();this.#b(),t.forEach(e=>{let s=e.nextElementSibling;if(!(s instanceof o)){e.ariaControlsElements=[];return}e.ariaControlsElements=[s],s.ariaLabelledByElements=[e]})}#E(){return Array.from(this.children).filter(t=>t instanceof o)}#t(){return Array.from(this.children).filter(t=>t instanceof a)}#u(t){if(!(t instanceof a)||t.parentElement!==this)return null;let e=t.nextElementSibling;return e instanceof o?e:null}#C(){return this.#t().find(e=>!e.disabled)||null}#w(){let t=this.#t();for(let e=t.length-1;e>=0;e--)if(!t[e].disabled)return t[e];return null}#c(){let t=this.#t(),e=this.#p(),s=e===-1?t.length:e;for(let i=1;i<=t.length;i++){let l=s-i;if(this.noTabCycling&&l<0)return null;let n=t[(l+t.length)%t.length];if(!n.disabled)return n}return null}#h(){let t=this.#t(),e=this.#p();for(let s=1;s<=t.length;s++){let i=e+s;if(this.noTabCycling&&i>=t.length)return null;let l=t[i%t.length];if(!l.disabled)return l}return null}#p(){let t=this.#t();return this.activation==="manual"?t.findIndex(e=>e.matches(":focus")):t.findIndex(e=>e.selected)}#T(){let t=this.#t(),e=this.#E();t.forEach(s=>s.selected=!1),e.forEach(s=>s.hidden=!0)}#m(){let t=this.placement==="start"||this.placement==="end";this.#e?.setAttribute("aria-orientation",t?"vertical":"horizontal")}#f(t){this.#T(),t&&(t.selected=!0);let e=this.#u(t);e&&(e.hidden=!1),this.#i=t}#d(t,{focus:e=!0}={}){e&&t.focus({preventScroll:!0}),requestAnimationFrame(()=>{t.scrollIntoView({inline:"nearest",block:"nearest"})})}#o=t=>{this.#A();let e=this.#t(),s=e.find(n=>n.selected&&!n.disabled)??e.find(n=>!n.disabled)??null,i=this.#i;this.#f(s),this.#s&&this.#x(s,i),t.currentTarget.name==="tab"&&(this.#s=!0)};#g=t=>{if(!(t.target instanceof a)||t.target.parentElement!==this||t.altKey||t.ctrlKey||t.metaKey||t.shiftKey)return;if(t.key==="Enter"||t.key===" "){this.selectTab(t.target),t.preventDefault();return}let e=this.placement,s=e==="top"||e==="bottom"?"horizontal":"vertical";if(s==="horizontal"&&(t.key==="ArrowUp"||t.key==="ArrowDown")||s==="vertical"&&(t.key==="ArrowLeft"||t.key==="ArrowRight"))return;let i;switch(t.key){case"ArrowLeft":i=this.#a()==="ltr"?this.#c():this.#h();break;case"ArrowRight":i=this.#a()==="ltr"?this.#h():this.#c();break;case"ArrowUp":i=this.#c();break;case"ArrowDown":i=this.#h();break;case"Home":i=this.#C();break;case"End":i=this.#w();break;default:return}i&&(this.activation==="manual"?this.#d(i):this.selectTab(i)),t.preventDefault()};#y=t=>{let e=t.composedPath().find(s=>s instanceof a);e?.parentElement===this&&this.selectTab(e)};#v=t=>{let{tab:e}=t.detail;if(!(e instanceof a)||e.parentElement!==this)return;let s=e===this.#i,i=e.matches(":focus"),l=this.#u(e),n=this.#t(),r=n.indexOf(e),c=n.slice(r+1).find(d=>!d.disabled),v=n.slice(0,r).reverse().find(d=>!d.disabled),h=c??v??null;e.remove(),l?.remove(),h&&(s?this.selectTab(h):i&&this.#d(h))};#x(t,e){if(t===e)return;let s=new CustomEvent("tab-change",{bubbles:!0,composed:!0,detail:{currentTab:t,previousTab:e}});this.dispatchEvent(s)}#r(t){let e=this;if(Object.hasOwn(e,t)){let s=e[t];delete e[t],e[t]=s}}selectTab(t,e={}){if(!t||t.disabled||t.selected||!this.#t().includes(t))return;let s=this.#i;this.#f(t),this.#d(t,e),this.#x(t,s)}selectTabByIndex(t,e){let i=this.#t()[t];i&&this.selectTab(i,e)}static define(t={}){let{prefix:e="",registry:s=globalThis.customElements}=t,i=n=>`${e?`${e}-`:""}${n}`,l=(n,r)=>{let c=i(n);s.get(c)||s.define(c,r)};l("tab-trigger",a),l("tab-panel",o),l("tab-group",this)}};export{g as TabGroup,o as TabPanel,a as TabTrigger};
//# sourceMappingURL=tab-group.js.map
