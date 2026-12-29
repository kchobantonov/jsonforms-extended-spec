const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const escape = key => key.replaceAll('~', '~0').replaceAll('/', '~1');
const sequenceParents = new Set(['VerticalLayout', 'HorizontalLayout', 'Group', 'Category']);
const otherStandardTypes = new Set([
  'Control', 'Categorization', 'ListWithDetail', 'Label', 'Button', 'Link',
  'ImageView', 'Spacer', 'Separator', 'TableLayout', 'TemplateLayout', 'Slot', 'Template',
]);

function childEntries(ui) {
  const entries = [];
  if (Array.isArray(ui.elements)) {
    ui.elements.forEach((child, index) => entries.push([child, `/elements/${index}`]));
  }
  if (ui.type === 'TableLayout') {
    entries.push([ui.caption, '/caption']);
    if (Array.isArray(ui.columns)) {
      ui.columns.forEach((column, index) => entries.push([column?.header, `/columns/${index}/header`]));
    }
    if (Array.isArray(ui.rows)) {
      ui.rows.forEach((row, rowIndex) => {
        if (!Array.isArray(row)) return;
        row.forEach((cell, index) => {
          const path = `/rows/${rowIndex}/${index}`;
          entries.push(object(cell) && !('type' in cell) ? [cell.element, path + '/element'] : [cell, path]);
        });
      });
    }
  }
  for (const key of ['detail', 'object-detail', 'array-detail', 'string-detail', 'number-detail',
    'integer-detail', 'boolean-detail', 'null-detail', 'summary', 'layoutTemplate', 'emptyDetail']) {
    entries.push([ui.options?.[key], '/options/' + key]);
  }
  entries.push([ui.options?.rowDetail?.detail, '/options/rowDetail/detail']);
  entries.push([ui.options?.recursiveTree?.detail, '/options/recursiveTree/detail']);
  function cellEntries(cells, path) {
    for (const [key, cell] of Object.entries(cells ?? {})) {
      if (!object(cell)) continue;
      const location = path + '/' + escape(key);
      entries.push([cell.detail, location + '/detail'], [cell.summary, location + '/summary']);
      cellEntries(cell.cells, location + '/cells');
    }
  }
  cellEntries(ui.options?.cells, '/options/cells');
  if (Array.isArray(ui.options?.choices)) {
    ui.options.choices.forEach((choice, index) => {
      for (const key of ['content', 'selectedContent', 'detail']) {
        entries.push([choice?.[key], `/options/choices/${index}/${key}`]);
      }
    });
  }
  return entries;
}

function tableIssues(ui, report) {
  const columns = Array.isArray(ui.columns) ? ui.columns.length : ui.columns;
  if (!Number.isSafeInteger(columns) || columns < 1 || !Array.isArray(ui.rows)) return;
  const occupied = new Map();
  for (const [rowIndex, row] of ui.rows.entries()) {
    if (!Array.isArray(row)) continue;
    if (row.length !== columns) {
      report(`/rows/${rowIndex}`, 'Row length must match the column count.');
      continue;
    }
    for (const [column, cell] of row.entries()) {
      const path = `/rows/${rowIndex}/${column}`;
      if ((occupied.get(column) ?? 0) > rowIndex) {
        if (cell !== null) report(path, 'A covered position must contain null.');
        continue;
      }
      if (!object(cell)) continue;
      const placement = 'type' in cell ? cell.options?.layout : cell;
      const { colSpan = 1, rowSpan = 1 } = placement ?? {};
      if (!Number.isSafeInteger(colSpan) || colSpan < 1 || colSpan > Math.min(1000, columns - column) ||
          !Number.isSafeInteger(rowSpan) || rowSpan < 1 || rowSpan > Math.min(65534, ui.rows.length - rowIndex)) {
        report(path, 'The cell span extends beyond the permitted table bounds.');
        continue;
      }
      const positions = Array.from({ length: colSpan }, (_, index) => column + index);
      if (positions.some(index => (occupied.get(index) ?? 0) > rowIndex)) {
        report(path, 'The cell span overlaps another cell.');
        continue;
      }
      for (const index of positions) occupied.set(index, rowIndex + rowSpan);
    }
  }
}

function breakpointIssues(ui, path, emit) {
  const known = ui.options?.breakpoints ?? {};
  const usable = name => /^[A-Za-z][A-Za-z0-9_-]*$/.test(name) &&
    Object.hasOwn(known, name) && Number.isFinite(known[name]) && known[name] >= 0;
  for (const [index, child] of ui.elements.entries()) {
    for (const name of Object.keys(child?.options?.layout?.responsive ?? {})) {
      if (!usable(name)) {
        emit('layout.unknownBreakpoint', `${path}/elements/${index}/options/layout/responsive/${escape(name)}`,
          `Unknown breakpoint ${JSON.stringify(name)}.`, { name });
      }
    }
  }
}

function composedSlotIssues(shell, path, emit, acceptsSequence) {
  const reserved = 'jsonformsExtended.';
  let resolvedInHost = false;
  let itemCount = 0;
  const report = (location, message) => emit('composition.invalidShell', location, message);

  function visit(ui, location, parent) {
    if (!object(ui)) return;
    if (ui.type === 'Slot' && ui.name === reserved + 'array.items') {
      itemCount++;
      const region = ui.slot;
      const singleGroupRegion = parent?.type === 'Group' &&
        ['cover', 'header', 'footer'].includes(region) &&
        parent.elements?.find(child => child?.slot === region) === ui;
      const splitter = (parent?.type === 'HorizontalLayout' || parent?.type === 'VerticalLayout') &&
        parent.options?.variant === 'splitter';
      const customParent = parent && !sequenceParents.has(parent.type) && !otherStandardTypes.has(parent.type);
      if (!parent || singleGroupRegion || splitter || otherStandardTypes.has(parent.type) ||
          (customParent && acceptsSequence?.(parent, ui) === false)) {
        report(location, 'The items Slot requires a sequence-capable parent.');
      }
      return;
    }
    if (ui.type === 'Template' || (ui.type === 'Slot' &&
        (typeof ui.name !== 'string' || !ui.name.startsWith(reserved)))) {
      resolvedInHost = true;
    }
    for (const [child, suffix] of childEntries(ui)) {
      if (!suffix.startsWith('/options/')) visit(child, location + suffix, ui);
    }
  }
  visit(shell, path);
  if (itemCount > 1 || (!resolvedInHost && itemCount === 0)) {
    report(path, 'A composed shell needs exactly one items Slot.');
  }
}

/** Contextual authoring warnings. Schema validators still own document shapes. */
export function uiSchemaWarnings(uischema, metadata = {}) {
  const warnings = [];
  const emit = (code, path, message, details) => warnings.push({
    code, path, severity: 'warning', message, ...(details && { details }),
  });
  function visit(ui, path) {
    if (!object(ui) || typeof ui.type !== 'string') return;
    if (ui.type === 'HorizontalLayout' && ui.options?.variant !== 'splitter' && Array.isArray(ui.elements)) {
      breakpointIssues(ui, path, emit);
    }
    if (ui.type === 'TableLayout') {
      tableIssues(ui, (suffix, message) => emit('layout.invalidTable', path + suffix, message));
    }
    if (ui.type === 'Control' && (typeof ui.options?.table === 'boolean' || ui.options?.format === 'table')) {
      const property = typeof ui.options?.table === 'boolean' ? 'table' : 'format';
      emit('variant.legacySelector', `${path}/options/${property}`, 'Use options.variant to select the array presentation.');
    }
    if (ui.type === 'Control' && ui.options?.variant === 'composed' && object(ui.options.layoutTemplate)) {
      composedSlotIssues(ui.options.layoutTemplate, `${path}/options/layoutTemplate`, emit, metadata.acceptsSequence);
    }
    for (const warning of metadata.optionWarnings?.(ui) ?? []) {
      emit(warning.code, path + '/options' + warning.path, warning.message, warning.details);
    }
    for (const [child, suffix] of childEntries(ui)) visit(child, path + suffix);
  }
  visit(uischema, '');
  return warnings;
}
