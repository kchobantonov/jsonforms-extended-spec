import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examples } from '../../examples/index.js';

const dataRoot = fileURLToPath(new URL('../local/examples-audit/', import.meta.url));
const variants = [
  'vue-antdv', 'vue-shadcn', 'vue-vuetify', 'react-antd', 'react-shadcn',
  'svelte-flowbite', 'svelte-skeleton', 'svelte-shadcn', 'svelte-shadcn-sketch',
];
const get = async (variant, id, locale, width = 1280) => {
  const base = resolve(dataRoot, String(width), id, locale, variant);
  const value = JSON.parse(await readFile(base + '.json', 'utf8'));
  await access(base + '.png');
  assert.deepEqual(value.errors, [], `${variant}/${id}/${locale}`);
  return value;
};

function checkLabelActions(geometry, name, actionNames) {
  const label = geometry.find(({ type, text, height }) =>
    (type === 'label' || type === 'legend') && text === name && height > 1);
  const editor = geometry.find(({ type, text }) => type === 'input' && text === name);
  assert.ok(label && editor, `The label and editor for ${name} must be visible`);
  const actions = actionNames.map((actionName) => {
    const action = geometry.find(({ type, text }) => type === 'button' && text === actionName);
    assert.ok(action, `Missing action ${actionName}`);
    assert.ok(Math.abs(label.y + label.height / 2 - action.y - action.height / 2) <= 3.5,
      `${actionName} must align with the label`);
    assert.ok(action.y + action.height <= editor.y + 1, `${actionName} must sit above the editor`);
    return action;
  });
  return { editor, actions };
}

let screenshots = 0;
const failures = [];
for (const variant of variants) {
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { propertyHeadings, referenceClear, referenceClearStartup } = await get(variant, 'property-pagination', locale, width);
        assert.deepEqual(propertyHeadings, { defaultHeading: false, authoredTitle: true, rejectionHeading: true });
        assert.ok(referenceClear?.field && referenceClear.action);
        await access(resolve(dataRoot, String(width), 'property-pagination', locale, variant + '-focused.png'));
        if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
          assert.ok(referenceClear.hovered && referenceClearStartup?.frames >= 12);
          assert.equal(referenceClearStartup.visibleFrames, 0);
          assert.equal(referenceClearStartup.outsideFrames, 0);
        }
      } catch (error) {
        failures.push(`${variant}/property-pagination/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { passwordReveal } = await get(variant, 'password-control', locale, width);
        assert.equal(passwordReveal, true);
        if (variant === 'vue-shadcn') {
          await access(resolve(dataRoot, String(width), 'password-control', locale, variant + '-focused.png'));
        }
      } catch (error) {
        failures.push(`${variant}/password-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { nullCheckboxes } = await get(variant, 'null-control', locale, width);
        assert.deepEqual(nullCheckboxes, ['checked', 'unchecked', 'mixed']);
      } catch (error) {
        failures.push(`${variant}/null-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { mixedTypeLabels } = await get(variant, 'mixed-control', locale, width);
        assert.deepEqual(mixedTypeLabels, { selected: 3, options: 9, liveLocale: true });
      } catch (error) {
        failures.push(`${variant}/mixed-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
    for (const width of [420, 1280]) {
      for (const locale of ['en', 'bg']) {
        try {
          const { firstNameClearStartup, firstNameClear } = await get(variant, 'kitchen-sink', locale, width);
          assert.ok(firstNameClearStartup?.frames >= 12, 'First name Clear must be observed from mount');
          assert.equal(firstNameClearStartup.visibleFrames, 0, 'First name Clear must stay hidden at startup');
          assert.equal(firstNameClearStartup.outsideFrames, 0, 'First name Clear must stay centered on mount');
          assert.ok(firstNameClear?.hovered && firstNameClear?.action, 'Check the First name Clear button on hover and focus');
        } catch (error) {
          failures.push(`${variant}/kitchen-sink/${locale}/${width}: ${error.message.split('\n')[0]}`);
        }
      }
    }
  }
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { jobStepper } = await get(variant, 'job-application', locale, width);
        assert.equal(jobStepper.navigation, true, 'Next and Previous must navigate the Job Application');
        if (['svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
          assert.equal(jobStepper.firstStepFits, true, 'The first step number and label must fit');
        }
        if (['react-antd', 'vue-antdv'].includes(variant)) {
          assert.ok(jobStepper.gap >= 8, 'Previous and Next need a visible gap');
        }
      } catch (error) {
        failures.push(`${variant}/job-application/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  if (['react-shadcn', 'svelte-flowbite', 'svelte-shadcn', 'svelte-shadcn-sketch',
    'svelte-skeleton', 'vue-vuetify'].includes(variant)) {
    for (const width of [420, 1280]) {
      for (const locale of ['en', 'bg']) {
        try {
          const { adornedPickers, adornmentText, adornedNativeSelects } =
            await get(variant, 'input-adornments', locale, width);
          if (variant === 'vue-vuetify') {
            assert.ok(adornmentText >= 30, 'Text adornments must occupy one line in their native slots');
          } else if (variant === 'svelte-flowbite') {
            assert.equal(adornedNativeSelects, 2, 'Each adorned select must display one arrow');
          } else {
            assert.equal(adornedPickers, variant === 'react-shadcn' ? 18 : 21,
              'Picker and reveal buttons must fit between the prefix and the value');
          }
        } catch (error) {
          failures.push(`${variant}/input-adornments/${locale}/${width}: ${error.message.split('\n')[0]}`);
        }
      }
    }
  }
  if (variant === 'svelte-skeleton') {
    for (const locale of ['en', 'bg']) {
      try {
        const { skeletonTableFields: { selectHeight, inputHeight, iconHeight, iconFits, iconCenterOffset, font } } =
          await get(variant, 'table-layout', locale);
        assert.ok(selectHeight >= 30, 'Rollout status must use the themed field height');
        assert.ok(Math.abs(selectHeight - inputHeight) < 1, 'Deployment note and Rollout status must align');
        assert.ok(iconFits && iconHeight > 0 && iconHeight < selectHeight, 'The chevron must fit inside Rollout status');
        assert.ok(iconCenterOffset < 2, 'The chevron must be centered vertically');
        assert.equal(font, 'system-ui', 'The form must use the shipped Cerberus typography on an unstyled host');
      } catch (error) {
        failures.push(`${variant}/table-layout/${locale}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const example of examples) {
    for (const locale of example.translations?.bg ? ['en', 'bg'] : ['en']) {
      try {
        await get(variant, example.id, locale);
        screenshots++;
      } catch (error) {
        failures.push(error.message);
      }
    }
  }
  if (!['react-antd', 'vue-antdv'].includes(variant)) {
    for (const locale of ['en', 'bg']) {
      try {
        const { arrayDetailPresentation } = await get(variant, 'array-detail-modes', locale);
        assert.equal(arrayDetailPresentation, true, 'Trailing item actions must put Delete before Collapse');
      } catch (error) {
        failures.push(`${variant}/array-detail-modes/${locale}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const width of [1280, 420]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { colorPickerFrames } = await get(variant, 'color-control', locale, width);
        assert.equal(colorPickerFrames, 4, 'Each text field must contain its color picker trigger');
      } catch (error) {
        failures.push(`${variant}/color-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
      try {
        const { cronPickerFrames } = await get(variant, 'cron-control', locale, width);
        assert.equal(cronPickerFrames, 3, 'The three schema-selected Cron pickers must be centered inside their fields');
      } catch (error) {
        failures.push(`${variant}/cron-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
      if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
        try {
          const { mixedTypeClear } = await get(variant, 'editor-details', locale, width);
          assert.ok(mixedTypeClear?.field && mixedTypeClear?.action && mixedTypeClear?.arrow,
            'Measure the focused mixed type selector, Clear button and arrow');
        } catch (error) {
          failures.push(`${variant}/editor-details/${locale}/${width}: ${error.message.split('\n')[0]}`);
        }
      }
      if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
        try {
          const { gateClearStartup, gateClear } = await get(variant, 'destructive-confirmation', locale, width);
          assert.ok(gateClearStartup?.frames >= 12, 'The gate Clear button must be observed from mount');
          assert.equal(gateClearStartup.visibleFrames, 0, 'The gate Clear button must stay hidden at startup');
          assert.equal(gateClearStartup.outsideFrames, 0, 'The gate Clear button must stay inside the input at startup');
          assert.ok(gateClear?.hovered && gateClear?.action, 'Capture the gate Clear button on hover and focus');
        } catch (error) {
          failures.push(`${variant}/destructive-confirmation/${locale}/${width}: ${error.message.split('\n')[0]}`);
        }
      }
    }
  }
  for (const locale of ['en', 'bg']) {
    try {
      const { categorizationValidation, categoryDataIndicators, categoryIndicatorVariants } =
        await get(variant, 'categorization', locale);
      const expected = locale === 'bg' ? 'Използвайте поне 3 символа.' : 'Use at least 3 characters.';
      assert.equal(categorizationValidation, expected, 'The visible Contact name error must interpolate the AJV limit');
      assert.equal(categoryDataIndicators, 6, 'Each populated category tab must expose its localized data marker');
      if (variant.startsWith('vue-')) {
        assert.equal(categoryIndicatorVariants, true, 'Vue category data markers must work across category presentations');
      }
    } catch (error) {
      failures.push(`${variant}/categorization/${locale}: ${error.message.split('\n')[0]}`);
    }
  }
  if (['react-shadcn', 'svelte-shadcn'].includes(variant)) {
    for (const locale of ['en', 'bg']) {
      try {
        const { outlinedButtons } = await get(variant, 'button-actions', locale);
        assert.equal(outlinedButtons, 4, 'Both locale buttons, Reset and the actionless button must show outlines');
      } catch (error) {
        failures.push(`${variant}/button-actions/${locale}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  if (['vue-antdv', 'vue-shadcn'].includes(variant)) {
    for (const width of [420, 1280]) {
      for (const locale of ['en', 'bg']) {
        try {
          const { fileFields } = await get(variant, 'file-control', locale, width);
          assert.equal(fileFields, 2, 'Supporting files must keep picker, attachment and actions inline');
        } catch (error) {
          failures.push(`${variant}/file-control/${locale}/${width}: ${error.message.split('\n')[0]}`);
        }
      }
    }
  }
  for (const locale of ['en', 'bg']) {
    try {
      const { tableToolbarOrder, gridToolbarOrder } = await get(variant, 'array-controls', locale);
      assert.equal(tableToolbarOrder, true, 'The table toolbar must order Collapse, Delete and Add visually and in the tab order');
      if (variant.startsWith('react-')) {
        assert.equal(gridToolbarOrder, true, 'The React grid toolbar must order Collapse, Delete and Add');
      }
    } catch (error) {
      failures.push(`${variant}/array-controls/${locale}: ${error.message.split('\n')[0]}`);
    }
  }
  for (const locale of ['en', 'bg']) {
    try {
      const evidence = await get(variant, 'ag-grid', locale);
      assert.equal(evidence.applicantsTable, true, 'The Applicants table must pass the checkbox and bulk deletion checks');
      assert.equal(evidence.applicantEditors.length, 3, 'The audit must measure the three inline fields');
      for (const { editorWidth, cellWidth, borderVisible } of evidence.applicantEditors) {
        assert.ok(borderVisible && Math.abs(cellWidth - editorWidth) <= 3,
          'Each inline field must have a visible boundary and fill its cell');
      }
      if (variant === 'vue-vuetify') {
        assert.equal(evidence.applicantCellErrors, true, 'Both Vuetify tables must expose cell errors through their indicators');
      }
    } catch (error) {
      failures.push(`${variant}/ag-grid/${locale}: ${error.message.split('\n')[0]}`);
    }
  }
  if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch', 'svelte-skeleton'].includes(variant)) {
    for (const locale of ['en', 'bg']) {
      try {
        const { arrayChoiceFrames } = await get(variant, 'array-choices', locale);
        assert.equal(arrayChoiceFrames.length, 2, 'Both multi-selects must pass the themed boundary and keyboard checks');
      } catch (error) {
        failures.push(`${variant}/array-choices/${locale}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  for (const width of [420, 820, 1280]) {
    if (variant.startsWith('svelte-')) {
      for (const locale of ['en', 'bg']) {
        const bg = locale === 'bg';
        const rename = bg ? 'Преименуване на' : 'Rename';
        const remove = bg ? 'Изтриване на' : 'Delete';
        const position = bg ? 'Елемент 2' : 'Item 2';
        try {
          const properties = await get(variant, 'additional-properties', locale, width);
          const items = await get(variant, 'additional-items-pagination', locale, width);
          const [valid, invalid] = ['sensor-gallery-a', 'sensor-x'].map((name) =>
            checkLabelActions(properties.geometry, name, [`${rename} ${name}`, `${remove} ${name}`]));
          const tail = checkLabelActions(items.geometry, position, [`${remove} ${position}`]);
          assert.equal(invalid.editor.width, valid.editor.width, 'A name error must preserve the editor width');
          if (variant === 'svelte-skeleton') {
            assert.equal(tail.actions[0].height, valid.actions[1].height, 'Both Delete buttons must have the same height');
            assert.equal(tail.actions[0].width, valid.actions[1].width, 'Both Delete buttons must have the same width');
          }
        } catch (error) {
          failures.push(`${variant}/collection label actions/${locale}/${width}: ${error.message}`);
        }
        try {
          const lesson = bg ? 'Урок' : 'Lesson';
          const { geometry, composedTupleGeometry } = await get(variant, 'composed-regions', locale, width);
          await access(resolve(dataRoot, String(width), 'composed-regions', locale, variant + '-lessons.png'));
          const [secondary, training] = ['ref_secondary', 'ref_training'].map((name) =>
            checkLabelActions(geometry, name, [`${rename} ${name}`, `${remove} ${name}`]));
          const tail = checkLabelActions(composedTupleGeometry, lesson, [`${remove} ${position}`]);
          assert.equal(secondary.editor.width, training.editor.width, 'Both reference editors must have equal widths');
          if (variant === 'svelte-skeleton') {
            assert.equal(tail.actions[0].height, secondary.actions[1].height, 'Composed Delete buttons must have equal heights');
            assert.equal(tail.actions[0].width, secondary.actions[1].width, 'Composed Delete buttons must have equal widths');
          }
        } catch (error) {
          failures.push(`${variant}/composed region label actions/${locale}/${width}: ${error.message}`);
        }
      }
    }
    try {
      const { geometry } = await get(variant, 'responsive-horizontal-layout', 'en', width);
      const order = geometry.find(({ type, text }) => type === 'input' && text === 'Order reference');
      const delivery = geometry.find(({ type, text }) => type === 'input' && text === 'Delivery city');
      assert.ok(order && delivery, 'Both groups must expose their bound editors');
      if (width === 420) {
        assert.ok(delivery.y > order.y && Math.abs(delivery.x - order.x) <= 2, 'Groups must stack below 640px');
      } else {
        assert.ok(Math.abs(delivery.y - order.y) <= 3 && delivery.x > order.x, 'Groups must share a row');
        if (width === 820) {
          assert.ok(Math.abs(order.width / delivery.width - 1) <= 0.2, 'Groups must split the medium band evenly');
        } else {
          assert.ok(order.width / delivery.width > 1.8, 'Order detail must be the wider group');
        }
      }
    } catch (error) {
      failures.push(`${variant}/responsive-horizontal-layout/${width}: ${error.message}`);
    }
  }

  if (['vue-antdv', 'vue-shadcn'].includes(variant)) {
    for (const width of [420, 820, 1280]) {
      try {
        const { propertyRows, aria } = await get(variant, 'additional-properties', 'en', width);
        assert.ok(propertyRows, 'The browser must measure both sensor rows');
        const { editor: valid } = propertyRows['sensor-gallery-a'];
        const { row, label, indicator, editor, actions, valueInvalid } = propertyRows['sensor-x'];
        assert.ok(label && indicator && editor && valid, 'Both editors and the name-error indicator must be visible');
        const center = ({ y, height }) => y + height / 2;
        assert.ok(indicator.x >= label.x + label.width, 'The error indicator follows the property name');
        assert.ok(indicator.x - (label.x + label.width) <= 12 && Math.abs(center(indicator) - center(label)) <= 2,
          'The error indicator sits next to the property name');
        assert.ok(Math.abs(editor.x - valid.x) <= 2 && Math.abs(editor.width - valid.width) <= 2,
          'The error indicator must not shift or narrow the value editor');
        assert.ok(editor.width >= row.width - 40, 'The editor uses the whole row');
        assert.equal(valueInvalid, false, 'A name error must not invalidate a valid value');
        assert.equal(actions.length, 2);
        for (const action of actions) {
          assert.ok(Math.abs(center(action) - center(label)) <= 2 && action.y + action.height <= editor.y + 1,
            'Rename and Delete share the label row above the editor');
          if (variant === 'vue-antdv') {
            assert.ok(action.borderTopWidth === '0px' || action.borderTopColor === 'rgba(0, 0, 0, 0)',
              'Ant Design row actions have no visible border');
          }
        }
        assert.match(aria, /spinbutton "sensor-x": "9\.1"/u, 'The value editor retains its accessible name');
      } catch (error) {
        failures.push(`${variant}/additional-properties/en/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }

  if (['svelte-flowbite', 'svelte-shadcn'].includes(variant)) {
    try {
      const { geometry } = await get(variant, 'responsive-horizontal-layout', 'en');
      const input = geometry.find(({ type, text }) => type === 'input' && text === 'Order reference');
      assert.match(input?.chrome?.border ?? '', /^1px solid /);
    } catch (error) {
      failures.push(`${variant}/input border: ${error.message}`);
    }
  }

  if (['vue-shadcn', 'vue-antdv', 'svelte-flowbite', 'react-antd'].includes(variant)) {
    for (const width of [420, 1280]) {
      try {
        const { geometry, aria } = await get(variant, 'additional-items-pagination', 'en', width);
        const label = geometry.find(({ type, text }) =>
          (type === 'label' || type === 'legend') && text === 'Item 2');
        const remove = geometry.find(({ type, text }) => type === 'button' && text === 'Delete Item 2');
        const fixed = geometry.find(({ type, text }) => type === 'input' && text === 'Course code');
        const editor = geometry.find(({ type, y }) => type === 'input' && label && y >= label.y);
        assert.ok(label && remove && fixed && editor, 'The label, Delete button and both editors must be visible');
        assert.ok(Math.abs(label.y + label.height / 2 - remove.y - remove.height / 2) <= 3,
          'Delete must align with the positional label');
        assert.ok(remove.y + remove.height <= editor.y + 1, 'Delete must sit above the editor');
        assert.ok(Math.abs(fixed.x - editor.x) <= 2 && Math.abs(fixed.width - editor.width) <= 2,
          'The tail editor must use the same full row width as the fixed editor');
        if (variant === 'svelte-flowbite') {
          assert.ok(remove.width <= 24 && remove.height <= 24, 'Use a compact Delete button');
        }
        if (variant === 'react-antd') {
          assert.match(label.borderBottom ?? '', /^0px /, 'The label row must not draw a divider');
        } else {
          assert.match(aria, /textbox "Item 2": Lesson 01/, 'The item editor must retain its accessible label');
        }
      } catch (error) {
        failures.push(`${variant}/additional-items-pagination/en/${width}: ${error.message}`);
      }
    }
  }

  for (const width of [420, 820, 1280]) {
    try {
      const english = await get(variant, 'additional-items-pagination', 'en', width);
      const { aria, geometry, pageSizeInteraction, stableLocalPager } =
        await get(variant, 'additional-items-pagination', 'bg', width);
      assert.equal(english.stableLocalPager, true, 'The English footer must stay mounted through local pagination changes');
      assert.equal(stableLocalPager, true, 'The Bulgarian footer must stay mounted through local pagination changes');
      assert.match(aria, /Допълнителни елементи/u, 'Missing Bulgarian section heading');
      assert.match(aria, /button "Добавяне на елемент"/u, 'Missing Bulgarian Add action');
      for (const position of [2, 3, 4, 5, 6]) {
        assert.ok(aria.includes(`- text: Елемент ${position}\n`), `Missing Bulgarian label for item ${position}`);
        assert.ok(aria.includes(`button "Изтриване на Елемент ${position}"`), `Missing Bulgarian Delete action for item ${position}`);
      }
      assert.doesNotMatch(aria, /\b(?:Additional items|Add item|(?:Delete )?Item \d+)\b/u);
      if (variant === 'vue-shadcn') {
        assert.equal(pageSizeInteraction, true, 'Changing page size and moving to the next page must work');
        const size = geometry.find(({ type, text }) => type === 'combobox' && text === 'Елементи на страница');
        const previous = geometry.find(({ type, text }) => type === 'button' && text === 'Предишна страница');
        assert.ok(size && size.width >= 72 && size.width <= 96, 'Page size uses the compact shadcn Select');
        assert.ok(previous && Math.abs(size.y + size.height / 2 - previous.y - previous.height / 2) <= 2,
          'The shadcn Select shares a row with the page buttons');
        assert.match(aria, /- text: Страница 1 от 3/u, 'The shadcn pager shows the current page between the arrows');
        assert.doesNotMatch(aria, /button "Страница \d+ от \d+"/u);
      }
      if (variant === 'vue-antdv') {
        assert.equal(pageSizeInteraction, true, 'Changing page size and moving to the next page must work');
        assert.doesNotMatch(aria, /- text: Елементи на страница/u, 'Ant Design has no separate page-size caption');
        assert.match(aria, /- text: 5 \/ страница/u, 'Ant Design displays the page size in its own changer');
        assert.match(aria, /combobox "Елементи на страница"/u, 'The native size changer must have a Bulgarian accessible name');
      }
      if (variant === 'vue-vuetify') {
        assert.match(aria, /- text: Елементи на страница/u, 'Vuetify follows the native data-table footer caption');
      }
    } catch (error) {
      failures.push(`${variant}/additional-items-pagination/bg/${width}: ${error.message.split('\n')[0]}`);
    }
  }

  for (const id of ['conditional-fields', 'conditional-template-slots']) {
    try {
      const { aria } = await get(variant, id, 'bg');
      assert.match(aria, /Вид клиент/u, 'Missing Bulgarian discriminator label');
    } catch (error) {
      failures.push(`${variant}/${id}/bg: ${error.message.split('\n')[0]}`);
    }
  }
  for (const locale of ['en', 'bg']) {
    try {
      const { draft07TreeLabel } = await get(variant, 'draft-07-metaschema', locale);
      const label = locale === 'bg' ? 'Документ на схемата' : 'Schema document';
      assert.equal(draft07TreeLabel, label, 'The Draft-07 tree must name the root and expose its selected detail');
    } catch (error) {
      failures.push(`${variant}/draft-07-metaschema/${locale}: ${error.message.split('\n')[0]}`);
    }
  }
  for (const width of [420, 1280]) {
    for (const locale of ['en', 'bg']) {
      try {
        const { groupIndicatorOrder } = await get(variant, 'container-validation-indicator', locale, width);
        assert.ok(groupIndicatorOrder?.validationFirst, 'Validation must precede data presence in reading order');
        const { validationRight, dataLeft, verticalCenterOffset } = groupIndicatorOrder;
        assert.ok(validationRight <= dataLeft + 1 && verticalCenterOffset <= 4,
          'Emergency contact must show validation before data presence on the same row');
      } catch (error) {
        failures.push(`${variant}/group indicator order/${locale}/${width}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  if (['vue-shadcn', 'vue-vuetify'].includes(variant)) {
    try {
      const { aria } = await get(variant, 'numeric-controls', 'bg');
      assert.match(aria, /button "Увеличи стойността"/u);
      assert.match(aria, /button "Намали стойността"/u);
      assert.doesNotMatch(aria, /button "(?:Increase|Decrease) value"/u);
    } catch (error) {
      failures.push(`${variant}/numeric-controls/bg: ${error.message.split('\n')[0]}`);
    }
  }

  try {
    const { aria } = await get(variant, 'boolean-controls', 'bg');
    assert.match(aria, /Трябва да приемете, за да продължите\./u);
  } catch (error) {
    failures.push(`${variant}/boolean-controls/bg: ${error.message}`);
  }
  try {
    const { aria } = await get(variant, 'json-inference', 'en');
    assert.match(aria, /textbox "[^"]*Name[^"]*": Sample/);
    assert.match(aria, /textbox "[^"]*City[^"]*": Portland/);
  } catch (error) {
    failures.push(`${variant}/json-inference/en: ${error.message}`);
  }
  try {
    const { aria } = await get(variant, 'json-inference', 'bg');
    assert.match(aria, /textbox "[^"]*Име[^"]*": Sample/u);
    assert.match(aria, /textbox "[^"]*Град[^"]*": Portland/u);
  } catch (error) {
    failures.push(`${variant}/json-inference/bg: ${error.message.split('\n')[0]}`);
  }
  try {
    const { aria } = await get(variant, 'additional-errors', 'bg');
    assert.match(aria, /button "Изпрати \(отхвърлено\)"/u);
    assert.match(aria, /button "Изчисти грешките"/u);
    assert.match(aria, /Контакт/u);
    assert.match(aria, /textbox "Имейл"/u);
    assert.match(aria, /textbox "Телефон"/u);
    if (variant.startsWith('vue-')) assert.match(aria, /button "Изчисти стойността"/u);
  } catch (error) {
    failures.push(`${variant}/additional-errors/bg: ${error.message.split('\n')[0]}`);
  }
  try {
    const { aria } = await get(variant, 'array-choices', 'bg');
    assert.match(aria, /checkbox "Имейл" \[checked\]/u);
    assert.match(aria, /checkbox "Поща"/u);
    assert.match(aria, /Операции/u);
    assert.doesNotMatch(aria, /\b(?:Email|Post|Operations)\b/u);
  } catch (error) {
    failures.push(`${variant}/array-choices/bg: ${error.message.split('\n')[0]}`);
  }
  try {
    const { aria } = await get(variant, 'collection-pagination', 'bg');
    for (const name of ['Кандидати', 'Име', 'Имейл', 'Бележки']) assert.ok(aria.includes(name), `Missing authored label: ${name}`);
    assert.match(aria, /button "Предишна страница"/u);
    assert.match(aria, /button "Следваща страница"/u);
    assert.match(aria, /combobox "(?:Брой елементи|Елементи) на страница"/u);
  } catch (error) {
    failures.push(`${variant}/collection-pagination/bg: ${error.message.split('\n')[0]}`);
  }
}

console.log(`${screenshots} verified screenshots from the desktop matrix`);
if (failures.length) {
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
} else {
  console.log('All targeted placement, translation, table interaction and inference checks passed.');
}
