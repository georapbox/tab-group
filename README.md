[![npm version](https://img.shields.io/npm/v/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)
[![npm license](https://img.shields.io/npm/l/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)

[demo]: https://georapbox.github.io/tab-group/
[license]: https://github.com/georapbox/tab-group/blob/main/LICENSE
[changelog]: https://github.com/georapbox/tab-group/blob/main/CHANGELOG.md

# &lt;tab-group&gt;

A custom element to create a group of tabs and tab panels.

[API documentation](#api) &bull; [Demo][demo]

## Usage

### Installation

```sh
$ npm install --save @georapbox/tab-group
```

### Importing the component

By default, the package exports the element class without registering it. This lets the application decide when the custom element is defined.

#### Manual definition

```js
import { TabGroup } from '@georapbox/tab-group';

// Define using the default tag name
TabGroup.define();
```

#### Auto-defined (convenience)

If you don't need control over registration, you can import the pre-defined build which immediately registers `<tab-group>`.

```js
import '@georapbox/tab-gorup/define';
```

### Using the component in your HTML

All children of `<tab-group>` should be either `<tab-trigger>` or `<tab-panel>`.
Every `<tab-trigger>` should have a corresponding `<tab-panel>` as a sibling, otherwise the component will log an error.

```html
<tab-group>
  <tab-trigger role="heading">Tab 1</tab-trigger>
  <tab-panel>Panel 1</tab-panel>

  <tab-trigger role="heading">Tab 2</tab-trigger>
  <tab-panel>Panel 2</tab-panel>

  <tab-trigger role="heading" disabled>Tab 3 (disabled)</tab-trigger>
  <tab-panel>Panel 3</tab-panel>

  <tab-trigger role="heading" closable>Tab 4</tab-trigger>
  <tab-panel>Panel 4</tab-panel>
</tab-group>
```

### Component styling

By default, the component comes with the bare minimum styling. However, you can customise the styles of the various elements of the component using either [CSS Parts](#css-parts) or [CSS Custom Properties](#css-custom-properties). You can also check the [demo][demo] for a working example.

## API

### Properties

#### &lt;tab-group&gt; properties

| Name | Reflects | Type | Required | Default | Description |
| ---- | -------- | ---- | -------- | ------- | ----------- |
| `placement` | ✓ | `'top' \| 'bottom' \| 'start' \| 'end'` | - | `'top'` | The placement of the tabs. The placement is achieved purely with CSS, therefore when stylng the component, you should take into account the `placement` attribute if you plan to support more than one placement, eg `tab-group[placement="bottom"] { ... }`. |
| `noScrollControls`<br>*`no-scroll-controls`* | ✓ | boolean | - | `false` | Disables the scroll buttons that appear when tabs overflow. |
| `scrollDistance`<br>*`scroll-distance`* | ✓ | number | - | `200` | The distance to scroll when the scroll buttons are clicked. It fallsback to the default value if not provided, or its value is `0`. |
| `activation` | ✓ | `'auto' \| 'manual'` | - | `'auto'` | If set to `'auto'`, navigating the tabs using the keyboard (`Left`, `Right`, `Up`, `Down`, `Home`, `End` arrow keys) will automatically select the tab. If set to `'manual'`, the tab will receive focus but will not be selected until the user presses the `Enter` or `Space` key. |
| `noTabCycling`<br>*`no-tab-cycling`* | ✓ | boolean | - | `false` | Disables tab cycling when the user reaches the first or last tab using the keyboard. |

#### &lt;tab-trigger&gt; properties

| Name | Reflects | Type | Required | Default | Description |
| ---- | -------- | ---- | -------- | ------- | ----------- |
| `selected` | ✓ | boolean | - | `false` | Determines if a tab is selected. Only one tab is selected at a time. If more than one tab is marked as selected, only the first one will be actually selected. If no tab is marked as selected, the first non-disabled tab will be selected by default. If a disabled tab is marked as selected, it will be ignored and the first non-disabled tab will be selected. It is highly recommended to set this property manually only during the initial render. If you need to programmatically select a tab, use the `selectTab` or `selectTabByIndex` methods instead, that will automatically update the `selected` property and link the tab to its corresponding tab panel. |
| `disabled` | ✓ | boolean | - | `false` | Determines if a tab is disabled. Disabled tabs cannot be selected. |
| `closable` | ✓ | boolean | - | `false` | Determines if a tab is closable. |

### Slots

| Name | Description |
| ---- | ----------- |
| `tab` | Used for groupping tabs in the tab group. Must be `<tab-trigger>` elements. It will be added automatically if not provided. |
| `panel` | Used for groupping tab panels in the tab group. Must be `<tab-panel>` elements. It will be added automatically if not provided. |

### CSS Parts

#### &lt;tab-group&gt; CSS Parts

| Name | Description |
| ---- | ----------- |
| `base` | The tab groups's base wrapper. |
| `nav` | The tab group's navigation container. |
| `nav--has-scroll-controls` | The tab group's navigation container when scroll controls are enabled and visible. |
| `scroll-button` | The scroll buttons that show when tabs are scrollable. |
| `scroll-button--start` | The scroll button for scrolling towards the start. |
| `scroll-button--end` | The scroll button for scrolling towards the end. |
| `scroll-button-icon` | The scroll button icon. |
| `tabs` | The container that wraps the tabs. |
| `panels` | The container that wraps the tab panels. |

#### &lt;tab-trigger&gt; CSS Parts

| Name | Description |
| ---- | ----------- |
| `base` | The tab's base wrapper. |
| `close-tab` | The close tab button. |
| `close-tab-icon` | The close tab icon. |

#### &lt;tab-panel&gt; CSS Parts

| Name | Description |
| ---- | ----------- |
| `base` | The tab panel's base wrapper. |

### CSS Custom Properties

| Name | Description | Default |
| ---- | ----------- | ------- |
| `--selected-tab-color` | The color of the selected tab. | `#005fcc` |
| `--selected-tab-bg-color` | The background color of the selected tab. | `transparent` |
| `--tabs-scroll-behavior` | The scroll behavior of the tabs. If reduce motion is enabled, the scroll behavior will be set to `auto`. | `smooth` |
| `--scroll-button-width` | The width of the scroll buttons. | `2.125em` |
| `--scroll-button-height` | The height of the scroll buttons. | `2.125em` |
| `--scroll-button-inline-offset` | This is the value of the `left` property for the start scroll button and the `right` property for the end scroll button. | `0rem` |

### Methods

| Name | Type | Description | Arguments |
| ---- | ---- | ----------- | --------- |
| `selectTab` | Instance | Selects the given tab. If the given tab is disabled or already selected, this method does nothing. | `tab: HTMLElement` |
| `selectTabByIndex` | Instance | Selects the tab at the given index. If the tab at the given index is disabled or already selected, this method does nothing. | `index: number` |

Instance methods are only available after the component has been defined. To ensure that the components have been defined, you can use the `whenDefined` method of the `CustomElementRegistry` interface. For example:

```js
Promise.all([
  customElements.whenDefined('tab-group'),
  customElements.whenDefined('tab-trigger'),
  customElements.whenDefined('tab-panel')
]).then(() => {
  /* call methods here */
});
```

### Events

| Name | Type | Description | Event Detail |
| ---- | ---- | ----------- | ------------ |
| `tab-show` | CustomEvent | Dispatched when a tab is shown (not in the initial render). | `{tab: HTMLElement}` |
| `tab-hide` | CustomEvent | Dispatched when a tab is hidden. It is also emitted if the user closes a closable tab which is currently selected. | `{tab: HTMLElement}` |
| `tab-close` | CustomEvent | Dispatched when a tab is closed by the user (if the tab is closable). | `{tab: HTMLElement}` |

## Changelog

For API updates and breaking changes, check the [CHANGELOG][changelog].

## Development setup

### Prerequisites

The project requires `Node.js` and `npm` to be installed on your environment. Preferrably, use [nvm](https://github.com/nvm-sh/nvm) Node Version Manager and use the version of Node.js specified in the `.nvmrc` file by running `nvm use`.

### Install dependencies

Install the project dependencies by running the following command.

```sh
npm install
```

### Build for development

Watch for changes and start a development server by running the following command.

```sh
npm start
```

### Linting

Lint the code by running the following command.

```sh
npm run lint
```

### Testing

Run the tests by running any of the following commands.

```sh
npm test
npm run test:watch # watch mode
```

### Build for production

Create a production build by running the following command.

```sh
npm run build
```

## License

[The MIT License (MIT)][license]
