[![npm version](https://img.shields.io/npm/v/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)
[![npm license](https://img.shields.io/npm/l/@georapbox/tab-group.svg)](https://www.npmjs.com/package/@georapbox/tab-group)

[demo]: https://georapbox.github.io/tab-group/
[license]: https://github.com/georapbox/tab-group/blob/main/LICENSE
[changelog]: https://github.com/georapbox/tab-group/blob/main/CHANGELOG.md

# &lt;tab-group&gt;

A set of three custom elements for creating tabbed interfaces: `<tab-group>`, `<tab-trigger>`, and `<tab-panel>`.

[API documentation](#api) • [Demo][demo]

## Installation

```sh
npm install @georapbox/tab-group
```

## Registration

The package exports the `TabGroup`, `TabTrigger`, and `TabPanel` classes without registering the custom elements by default.

### Manual registration

```js
import { TabGroup } from '@georapbox/tab-group';

TabGroup.define();
```

This registers all three custom elements in the global `customElements` registry:

- `<tab-group>`
- `<tab-trigger>`
- `<tab-panel>`

The method skips elements whose tag names are already defined in the specified registry.

#### Registration options

The static `define()` method accepts an optional configuration object:

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `prefix` | `string` | `""` | Prefix to prepend to all three custom element names. |
| `registry` | `CustomElementRegistry` | `globalThis.customElements` | The registry in which to define the elements. |

Alternatively, to register the elements with a custom tag name prefix:

```js
TabGroup.define({ prefix: 'my' });
```

This registers `<my-tab-group>`, `<my-tab-trigger>`, and `<my-tab-panel>`.

Use the corresponding prefixed names in your HTML:

```html
<my-tab-group>
  <my-tab-trigger>Tab 1</my-tab-trigger>
  <my-tab-panel>Panel 1</my-tab-panel>
</my-tab-group>
```

> [!NOTE]
> Choose either the default names or a custom prefix for a given registry.
> A custom element constructor cannot be registered under multiple names within the same registry.

### Automatic registration

Import the `/define` entry point to automatically register all three custom elements with their default tag names.

```js
import '@georapbox/tab-group/define';
```

## Usage

Each `<tab-group>` contains `<tab-trigger>` elements and their corresponding `<tab-panel>` elements.

Every `<tab-trigger>` should be immediately followed by its associated `<tab-panel>` sibling. If no valid panel exists, the tab will not be associated with a panel.

```html
<tab-group tablist-label="Example tabs">
  <tab-trigger>Tab 1</tab-trigger>
  <tab-panel tabindex="0">Panel 1</tab-panel>

  <tab-trigger>Tab 2</tab-trigger>
  <tab-panel tabindex="0">Panel 2</tab-panel>

  <tab-trigger disabled>Tab 3 (disabled)</tab-trigger>
  <tab-panel tabindex="0">Panel 3</tab-panel>

  <tab-trigger closable>Tab 4 (closable)</tab-trigger>
  <tab-panel tabindex="0">Panel 4</tab-panel>
</tab-group>
```

The component automatically:

- Selects the first non-disabled tab if none is selected.
- Shows the panel associated with the selected tab and hides the others.
- Assigns the required `tab` and `panel` slots.
- Sets the appropriate ARIA roles and relationships between tabs and panels.
- Supports keyboard navigation and configurable tab activation.
- Allows closable tabs to be removed along with their associated panels.

> [!TIP]
> **JavaScript availability:** The components require JavaScript to initialize. Before they are defined, their content remains in the DOM, but tab functionality and Shadow DOM styling are unavailable. Consumers can use the `:not(:defined)` CSS selector to control how the components appear before initialization or when JavaScript is unavailable.

## Keyboard navigation

The component supports keyboard navigation following the [WAI-ARIA Tabs Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

| Key | Behavior |
| --- | -------- |
| `Tab` | Moves focus into or out of the tablist. When entering, focus moves to the selected tab. |
| `Arrow Left` / `Arrow Right` | Navigates between enabled tabs when `placement` is `top` or `bottom`. Direction is reversed in RTL layouts. |
| `Arrow Up` / `Arrow Down` | Navigates between enabled tabs when `placement` is `start` or `end`. |
| `Home` | Moves focus to the first enabled tab, regardless of placement. |
| `End` | Moves focus to the last enabled tab, regardless of placement. |
| `Enter` / `Space` | Selects the focused tab. |
| `Delete` | Closes the focused tab and its associated panel when the tab has the `closable` attribute. |

### Activation modes

By default, `activation="auto"` selects a tab automatically as focus moves between tabs.

With `activation="manual"`, keyboard navigation moves focus without changing the selection. Press `Enter` or `Space` to select the focused tab.

Arrow key navigation wraps between the first and last enabled tabs by default. Set `no-tab-cycling` to disable this behavior.

## Styling

The components are intentionally minimally styled, providing only the essential layout, spacing, and visual indicators needed for a functional and accessible tab interface. They do not impose specific colors, backgrounds, borders, or other decorative styles, allowing them to blend naturally into any application.

Each component exposes CSS Parts for customizing its appearance using standard CSS, without the need for additional CSS custom properties.

See the [API](#api) below for the available CSS Parts, or visit the [demo][demo] for styling examples.

## API

### `<tab-group>`

The container element responsible for tab selection, keyboard navigation, and managing the relationship between tabs and their panels.

#### Properties / Attributes

All properties reflect their corresponding HTML attributes. When only one name is listed, the property and attribute share the same name.

| Property / Attribute | Type | Default | Description |
| -------------------- | ---- | ------- | ----------- |
| `placement` | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'` | Controls the placement of the tabs relative to their panels. Placement is handled through CSS, so custom styling should account for the supported placements. |
| `activation` | `'auto' \| 'manual'` | `'auto'` | Controls how tabs are selected during keyboard navigation. In automatic mode, moving focus selects the tab. In manual mode, tabs receive focus without being selected until `Enter` or `Space` is pressed. |
| `noTabCycling`<br>`no-tab-cycling` | `boolean` | `false` | Prevents keyboard navigation from wrapping between the first and last tabs. |
| `tablistLabel`<br>`tablist-label` | `string \| null` | `null` | Provides an accessible name for the tablist. |

#### Methods

| Name | Type | Description | Arguments |
| ---- | ---- | ----------- | --------- |
| `define` | Static | Registers the tab group, trigger, and panel custom elements in the specified registry, unless already defined. | `options?: { prefix?: string, registry?: CustomElementRegistry }` |
| `selectTab` | Instance | Selects the given tab. Does nothing if the tab is disabled, already selected, or does not belong to the group. By default, focuses the selected tab; this can be disabled using the `focus` option. | `tab: TabTrigger, options?: { focus?: boolean }` |
| `selectTabByIndex` | Instance | Selects the tab at the specified zero-based index. Does nothing if the index does not identify a selectable tab. By default, focuses the selected tab; this can be disabled using the `focus` option. | `index: number, options?: { focus?: boolean }` |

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

#### Events

| Name | Type | Description | Event detail |
| ---- | ---- | ----------- | ------------ |
| `tab-change` | `CustomEvent` | Dispatched when the selected tab changes, except during initial rendering. | `{ currentTab: TabTrigger \| null, previousTab: TabTrigger \| null }` |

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
| ---- | ----------- |
| `tab` | Contains the `<tab-trigger>` elements. The slot attribute is assigned automatically by each trigger. |
| `panel` | Contains the `<tab-panel>` elements. The slot attribute is assigned automatically by each panel. |

#### CSS Parts

| Name | Description |
| ---- | ----------- |
| `base` | The tab group's base wrapper. |
| `tablist` | The container holding the tabs. |
| `panels` | The container holding the tab panels. |

### `<tab-trigger>`

Represents an individual tab used to select and display its associated `<tab-panel>`.

#### Properties / Attributes

All properties reflect their corresponding HTML attributes. When only one name is listed, the property and attribute share the same name.

| Property / Attribute | Type | Default | Description |
| -------------------- | ---- | ------- | ----------- |
| `selected` | `boolean` | `false` | Indicates whether the tab is selected. Only one tab is selected at a time. If multiple tabs are initially marked as selected, the first non-disabled selected tab is used. |
| `disabled` | `boolean` | `false` | Prevents the tab from being selected or closed. |
| `closable` | `boolean` | `false` | Adds a close control and allows the tab and its associated panel to be removed using the Delete key. Has no effect when the tab is disabled. |

The `selected` property should generally be set only during initial rendering. To change selection programmatically after initialization, use the `<tab-group>` methods.

If no tab is initially selected, the group selects the first non-disabled tab. A disabled tab marked as selected during initialization is ignored.

If a selected tab is disabled after initialization, the group does not automatically change the selection. Consumers should select another enabled tab using `selectTab()` or `selectTabByIndex()` before disabling the currently selected tab.

#### Events

| Name | Type | Description | Event detail |
| ---- | ---- | ----------- | ------------ |
| `tab-close` | `CustomEvent` | Dispatched when the close control is clicked or the Delete key is pressed on a closable tab. | `{ tab: TabTrigger }` |

The `tab-close` event bubbles and is composed, so it can also be listened for on the parent `<tab-group>`.

```js
group.addEventListener('tab-close', event => {
  console.log('Closing tab:', event.detail.tab);
});
```

The event is dispatched before the tab is removed. The `<tab-group>` handles it by removing the tab and its associated panel.

When the selected tab is closed, the group selects and focuses the next enabled tab, falling back to the previous enabled tab if necessary. If no enabled tabs remain, no tab is selected.

Closing an unselected tab preserves the current selection. If the closed tab had keyboard focus, focus moves to the next enabled tab, falling back to the previous enabled tab if necessary.

A `tab-change` event is dispatched whenever closing a tab changes the selection.

#### Slot

| Name | Description |
| ---- | ----------- |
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
| ---- | ----------- |
| `base` | The tab's base wrapper. |
| `label` | The tab's label wrapper. |
| `close` | The close control, when the tab is closable. |
| `close-icon` | The icon inside the close control. |

> [!NOTE]
> The `close-icon` CSS Part applies only to the default SVG icon. Custom icons provided through the `close-icon` slot replace the default SVG and must be styled directly, rather than through `::part()`.

### `<tab-panel>`

Represents the content associated with a `<tab-trigger>`.

Each panel should immediately follow its associated trigger in the DOM. The `<tab-group>` manages panel visibility based on the currently selected tab.

Panels are initially hidden until the group determines which tab should be selected.

#### Keyboard accessibility

Tab panels are not focusable by default. When a panel has no focusable content, or its first meaningful content is not focusable, set `tabindex="0"` to include the panel in the keyboard tab sequence.

```html
<tab-panel tabindex="0">
  <p>This panel contains some information.</p>
</tab-panel>
```

When a panel begins with focusable content, such as a button or link, `tabindex` can be omitted so keyboard users can navigate directly to that element.

For consistency, if any panel in a tab set requires `tabindex="0"`, it is recommended to make all panels in that set focusable.

#### Slot

| Name | Description |
| ---- | ----------- |
| (default) | The content displayed inside the tab panel. |

Each `<tab-panel>` is automatically assigned to the `panel` slot of its parent `<tab-group>`.

#### CSS Parts

| Name | Description |
| ---- | ----------- |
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
