[![npm version](https://img.shields.io/npm/v/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)
[![npm license](https://img.shields.io/npm/l/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)

[demo]: https://georapbox.github.io/tab-group/
[license]: https://github.com/georapbox/tab-group/blob/main/LICENSE
[changelog]: https://github.com/georapbox/tab-group/blob/main/CHANGELOG.md

# &lt;tab-group&gt;

A set of three custom elements for creating tabbed interfaces: `<tab-group>`, `<tab-trigger>`, and `<tab-panel>`.

[API documentation](#api) • [Demo][demo]

## Installation

Install the package using npm:

```sh
npm install @georapbox/tab-group
```

## Registration

The package exports the `TabGroup` class without automatically registering any custom elements. This gives you control over when and where the elements are defined.

### Manual registration

Import the `TabGroup` class and call its static `define()` method:

```js
import { TabGroup } from '@georapbox/tab-group';

TabGroup.define();
```

This registers all three custom elements in the global `customElements` registry:

- `<tab-group>`
- `<tab-trigger>`
- `<tab-panel>`

You only need to call `TabGroup.define()` once. The method skips elements that are already registered under their respective names.

### Automatic registration

If you don't need control over registration, import the convenience entry point:

```js
import '@georapbox/tab-group/define';
```

This automatically registers all three custom elements with their default names.

You can also import the `TabGroup` class from this entry point:

```js
import { TabGroup } from '@georapbox/tab-group/define';
```

There is no need to call `TabGroup.define()` when using this entry point.

### Custom element names

You can provide a `prefix` to register the elements under different names:

```js
import { TabGroup } from '@georapbox/tab-group';

TabGroup.define({ prefix: 'my' });
```

This registers:

- `<my-tab-group>`
- `<my-tab-trigger>`
- `<my-tab-panel>`

You must use the corresponding prefixed names in your HTML:

```html
<my-tab-group>
  <my-tab-trigger>Tab 1</my-tab-trigger>
  <my-tab-panel>Panel 1</my-tab-panel>
</my-tab-group>
```

> [!NOTE]
> A custom element constructor can only be registered under one name within the same registry. Choose either the default names or a custom prefix for a given registry. Registering the same classes under different names in that registry is not supported.

### Custom element registry

You can specify a custom element registry using the `registry` option:

```js
import { TabGroup } from '@georapbox/tab-group';

const registry = new CustomElementRegistry();

TabGroup.define({ registry });
```

By default, the global `customElements` registry is used. You can also provide a [scoped custom element registry](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements#scoped_custom_element_registries) to register the elements within a specific scope.

> [!NOTE]
> Scoped registries must be associated with a DOM scope before their registered elements can be used. Check browser compatibility if you need to support older browsers.

## Usage

Each `<tab-group>` contains `<tab-trigger>` elements and their corresponding `<tab-panel>` elements.

Every `<tab-trigger>` should be immediately followed by its associated `<tab-panel>` sibling. If no valid panel exists, the tab will not be associated with a panel.

```html
<tab-group>
  <tab-trigger>Tab 1</tab-trigger>
  <tab-panel>Panel 1</tab-panel>

  <tab-trigger>Tab 2</tab-trigger>
  <tab-panel>Panel 2</tab-panel>

  <tab-trigger disabled>Tab 3 (disabled)</tab-trigger>
  <tab-panel>Panel 3</tab-panel>

  <tab-trigger closable>Tab 4 (closable)</tab-trigger>
  <tab-panel>Panel 4</tab-panel>
</tab-group>
```

The component automatically:

- Selects the first non-disabled tab if none is selected.
- Shows the panel associated with the selected tab and hides the others.
- Assigns the required `tab` and `panel` slots.
- Sets the appropriate ARIA roles and relationships between tabs and panels.
- Supports keyboard navigation and configurable tab activation.
- Allows closable tabs to be removed along with their associated panels.

## Styling

The components provide minimal default styling, which you can customize using CSS Parts and CSS Custom Properties.

Each component exposes its own CSS Parts, while the `<tab-group>` defines the CSS Custom Properties used for selected tabs, scrolling, and navigation controls.

See the [API](#api) below for the available styling options, or visit the [demo][demo] for a working example.

## API

### `<tab-group>`

The container element responsible for tab selection, navigation, scrolling, and managing the relationship between tabs and their panels.

#### Properties and attributes

| Property | Attribute | Type | Default | Reflects | Description |
| --- | --- | --- | --- | --- | --- |
| `placement` | `placement` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'` | Yes | Controls the placement of the tabs relative to their panels. Placement is handled through CSS, so custom styling should account for the supported placements. |
| `noScrollControls` | `no-scroll-controls` | boolean | `false` | Yes | Disables the scroll buttons that appear when tabs overflow. |
| `scrollDistance` | `scroll-distance` | number | `200` | Yes | The distance, in pixels, to scroll when a scroll button is clicked. Negative values are converted to positive values, and zero or invalid values fall back to the default. |
| `scrollStartLabel` | `scroll-start-label` | string | `'Scroll tabs towards start'` | Yes | The accessible label of the start scroll button. |
| `scrollEndLabel` | `scroll-end-label` | string | `'Scroll tabs towards end'` | Yes | The accessible label of the end scroll button. |
| `activation` | `activation` | `'auto' \| 'manual'` | `'auto'` | Yes | Controls how tabs are selected during keyboard navigation. In automatic mode, moving focus selects the tab. In manual mode, tabs receive focus without being selected until `Enter` or `Space` is pressed. |
| `noTabCycling` | `no-tab-cycling` | boolean | `false` | Yes | Prevents keyboard navigation from wrapping between the first and last tabs. |

#### Methods

| Name | Type | Description | Arguments |
| --- | --- | --- | --- |
| `define` | Static | Registers the tab group, trigger, and panel custom elements in the specified registry, unless already defined. | `options?: { prefix?: string, registry?: CustomElementRegistry }` |
| `selectTab` | Instance | Selects the given tab. Does nothing if the tab is disabled, already selected, or does not belong to the group. | `tab: HTMLElement` |
| `selectTabByIndex` | Instance | Selects the tab at the specified zero-based index. Does nothing if the index does not identify a selectable tab. | `index: number` |

The `define()` method accepts two optional settings:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `prefix` | string | `''` | Prefix added to all three custom element names. |
| `registry` | `CustomElementRegistry` | `customElements` | The registry in which the elements are defined. |

To select a tab programmatically, use `selectTab()` or `selectTabByIndex()` instead of updating the `selected` attribute directly. These methods keep tab selection and panel visibility synchronized.

```js
const group = document.querySelector('tab-group');

// Select the second tab
group.selectTabByIndex(1);

// Select a specific tab
const tab = group.querySelector('tab-trigger');
group.selectTab(tab);
```

If the component definition is loaded asynchronously, you can wait for registration before calling its instance methods:

```js
await customElements.whenDefined('tab-group');

const group = document.querySelector('tab-group');
group.selectTabByIndex(1);
```

This example uses the global registry and the default tag name.

#### Events

| Name | Type | Description | Event Detail |
| --- | --- | --- | --- |
| `tab-change` | `CustomEvent` | Dispatched when the selected tab changes, except during initial rendering. | `{currentTab: HTMLElement \| null, previousTab: HTMLElement \| null}` |

The `tab-change` event is dispatched after the selection has been updated. It can also be triggered when a selected tab is removed and another tab becomes selected.

Both `currentTab` and `previousTab` reference the corresponding tab elements. Either may be `null` if there was no previously selected tab or no selectable tab remains.

```js
group.addEventListener('tab-change', event => {
  const { currentTab, previousTab } = event.detail;

  console.log('Current tab:', currentTab);
  console.log('Previous tab:', previousTab);
});
```

#### Slots

| Name | Description |
| --- | --- |
| `tab` | Contains the `<tab-trigger>` elements. The slot attribute is assigned automatically by each trigger. |
| `panel` | Contains the `<tab-panel>` elements. The slot attribute is assigned automatically by each panel. |
| `scroll-start-icon` | Custom icon for the start scroll button. |
| `scroll-end-icon` | Custom icon for the end scroll button. |

Custom scroll icons must be direct children of `<tab-group>`. Place them before the first tab/panel pair or after the last one to preserve the required adjacency between each `<tab-trigger>` and its associated `<tab-panel>`.

```html
<tab-group>
  <span slot="scroll-start-icon" aria-hidden="true">←</span>
  <span slot="scroll-end-icon" aria-hidden="true">→</span>

  <tab-trigger>Tab 1</tab-trigger>
  <tab-panel>Panel 1</tab-panel>

  <tab-trigger>Tab 2</tab-trigger>
  <tab-panel>Panel 2</tab-panel>
</tab-group>
```

#### CSS Parts

| Name | Description |
| --- | --- |
| `base` | The tab group's base wrapper. |
| `nav` | The navigation container. |
| `nav--has-scroll-controls` | The navigation container when scroll controls are enabled and tabs overflow. |
| `scroll-button` | The scroll buttons. |
| `scroll-button--start` | The button for scrolling towards the start. |
| `scroll-button--end` | The button for scrolling towards the end. |
| `scroll-button-icon` | The scroll button icons. |
| `scroll-button-icon--start` | The icon for the start scroll button. |
| `scroll-button-icon--end` | The icon for the end scroll button. |
| `tabs` | The container holding the tab triggers. |
| `panels` | The container holding the tab panels. |

> [!NOTE]
> The `scroll-button-icon`, `scroll-button-icon--start`, and `scroll-button-icon--end` CSS Parts apply only to the default SVG icons. Custom icons provided through the corresponding slots replace these SVGs and must be styled directly, rather than through `::part()`.

#### CSS Custom Properties

| Name | Description | Default |
| --- | --- | --- |
| `--tab-group-selected-tab-color` | Text color of the selected tab. | `#005fcc` |
| `--tab-group-selected-tab-background-color` | Background color of the selected tab. | `transparent` |
| `--tab-group-tabs-scroll-behavior` | Scrolling behavior of the tabs container. Defaults to `auto` when reduced motion is preferred, unless overridden. | `smooth` |
| `--tab-group-scroll-button-width` | Width of the scroll buttons. | `2.125em` |
| `--tab-group-scroll-button-height` | Height of the scroll buttons. | `2.125em` |
| `--tab-group-scroll-button-inline-offset` | Inline offset of the start and end scroll buttons. | `0rem` |

### `<tab-trigger>`

Represents an individual tab used to select and display its associated `<tab-panel>`.

#### Properties and attributes

| Property | Attribute | Type | Default | Reflects | Description |
| -------- | --------- | ---- | ------- | -------- | ----------- |
| `selected` | `selected` | boolean | `false` | Yes | Indicates whether the tab is selected. Only one tab is selected at a time. If multiple tabs are initially marked as selected, the first non-disabled selected tab is used. |
| `disabled` | `disabled` | boolean | `false` | Yes | Prevents the tab from being selected or closed. |
| `closable` | `closable` | boolean | `false` | Yes | Adds a close control and allows the tab and its associated panel to be removed using the Delete key. Has no effect when the tab is disabled. |

The `selected` property should generally be set only during initial rendering. To change selection programmatically after initialization, use the `<tab-group>` methods.

If no tab is initially selected, the group selects the first non-disabled tab. A disabled tab marked as selected during initialization is ignored.

#### Events

| Name | Type | Description | Event Detail |
| --- | --- | --- | --- |
| `tab-close` | `CustomEvent` | Dispatched when the close control is clicked or the Delete key is pressed on a closable tab. | `{tab: HTMLElement}` |

The `tab-close` event bubbles and is composed, so it can also be listened for on the parent `<tab-group>`.

```js
group.addEventListener('tab-close', event => {
  console.log('Closing tab:', event.detail.tab);
});
```

The event is dispatched before the tab is removed. The `<tab-group>` handles it by removing the tab and its associated panel.

Closing a selected tab may subsequently cause a `tab-change` event if the group's selection changes.

#### Slot

| Name | Description |
| --- | --- |
| (default) | The visible content of the tab. |
| `close-icon` | Custom icon for the close control. |

Each `<tab-trigger>` is automatically assigned to the `tab` slot of its parent `<tab-group>`.

> [!TIP]
> When providing a decorative close icon, use `aria-hidden="true"` to prevent it from being announced by screen readers.
>
> ```html
> <tab-trigger closable>
>   Settings
>   <span slot="close-icon" aria-hidden="true">×</span>
> </tab-trigger>
> ```

#### CSS Parts

| Name | Description |
| --- | --- |
| `base` | The tab's base wrapper. |
| `close-tab` | The close control, when the tab is closable. |
| `close-tab-icon` | The icon inside the close control. |

> [!NOTE]
> The `close-tab-icon` CSS Part applies only to the default SVG icon. Custom icons provided through the `close-icon` slot replace the default SVG and must be styled directly, rather than through `::part()`.

### `<tab-panel>`

Represents the content associated with a `<tab-trigger>`.

Each panel should immediately follow its associated trigger in the DOM. The `<tab-group>` manages panel visibility based on the currently selected tab.

Panels are initially hidden until the group determines which tab should be selected.

The element does not expose additional component-specific properties, methods, or events.

#### Slot

| Name | Description |
| --- | --- |
| (default) | The content displayed inside the tab panel. |

Each `<tab-panel>` is automatically assigned to the `panel` slot of its parent `<tab-group>`.

#### CSS Parts

| Name | Description |
| --- | --- |
| `base` | The tab panel's base wrapper. |

## Changelog

For API updates and breaking changes, see the [CHANGELOG][changelog].

## Development setup

### Prerequisites

The project requires Node.js and npm.

It is recommended to use [nvm](https://github.com/nvm-sh/nvm) to manage Node.js versions. Run `nvm use` to select the version specified in `.nvmrc`.

### Install dependencies

```sh
npm install
```

### Build for development

Watch for changes and start the development server:

```sh
npm start
```

### Linting

```sh
npm run lint
```

### Testing

```sh
npm test
npm run test:watch # Watch mode
```

### Production build

```sh
npm run build
```

### Git hooks

This repository includes a pre-commit hook that runs linting and formatting checks before each commit.

To enable the hook, run the following command from the repository root:

```sh
git config --local core.hooksPath .githooks
```

This configuration only needs to be applied once per clone and does not affect other repositories.

To verify that the hook is enabled, run:

```sh
git config --local --get core.hooksPath
```

To disable the hook, run:

```sh
git config --local --unset core.hooksPath
```

## License

[The MIT License (MIT)][license]
