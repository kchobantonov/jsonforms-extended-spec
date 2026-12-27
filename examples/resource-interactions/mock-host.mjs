const directories = {
  research: [
    { value: 'u1', label: 'Alex Morgan' },
    { value: 'u2', label: 'Alexandra Lee' },
    { value: 'u3', label: 'Bea Patel' },
    { value: 'u4', label: 'Chen Park' },
    { value: 'u5', label: 'Dani Ellis' },
  ],
  design: [
    { value: 'u6', label: 'Alex Rivera' },
    { value: 'u7', label: 'Morgan Chen' },
    { value: 'u8', label: 'Sam Lee' },
  ],
};

export function interactionDirectoryPolicy(request) {
  if (!['directory.search', 'directory.pages'].includes(request.source))
    return undefined;
  const search = request.source === 'directory.search';
  return {
    inputs: search
      ? { query: (value) => typeof value === 'string' && value.length <= 100 }
      : undefined,
    debounceMs: 250,
    initialNavigation: { page: 1 },
    navigate: (command, { navigation, snapshot }) => {
      const page = Number(navigation.page);
      if (
        (search ? command === 'loadMore' : command === 'next') &&
        snapshot.hasMore
      )
        return { page: page + 1 };
      if (search || page <= 1) return undefined;
      if (command === 'previous') return { page: page - 1 };
      if (command === 'first') return { page: 1 };
      // The numbered provider intentionally does not know the total.
      return undefined;
    },
  };
}

function validPage(page) {
  return (
    typeof page === 'number' &&
    Number.isSafeInteger(page) &&
    page >= 1 &&
    page <= 10
  );
}
function validQuery(search, query) {
  return (
    query === undefined ||
    (search && typeof query === 'string' && query.length <= 100)
  );
}
function requestTeam({ params }) {
  const { team } = params;
  if (
    Object.keys(params).length !== 1 ||
    typeof team !== 'string' ||
    !Object.prototype.hasOwnProperty.call(directories, team)
  )
    return;
  return team;
}
function requestPage({ origin, interaction }, search) {
  if (origin?.alias !== (search ? 'users' : 'pageUsers') || !interaction)
    return;
  if (Object.keys(interaction).some((key) => key !== 'page' && key !== 'query'))
    return;
  const { page, query } = interaction;
  if (!validPage(page) || !validQuery(search, query)) return;
  return { page, query };
}

export function authorizeInteractionDirectory(request) {
  const search = request.source === 'directory.search';
  if (!search && request.source !== 'directory.pages')
    return { status: 'denied' };
  const team = requestTeam(request);
  const cursor = requestPage(request, search);
  if (!team || !cursor) return { status: 'denied' };
  const { page, query } = cursor;
  const records = directories[team].filter(
    (record) =>
      typeof query !== 'string' ||
      record.label.toLowerCase().includes(query.toLowerCase()),
  );
  const size = 2;
  const pageValues = records.slice(search ? 0 : (page - 1) * size, page * size);
  return {
    status: 'authorized',
    source: request.source,
    revision: 'mock-1',
    partition: 'local-demo',
    params: { team, page, ...(query === undefined ? {} : { query }) },
    resultMode: search ? 'accumulate' : 'replace',
    validateResult: Array.isArray,
    load: (_params, signal) =>
      directoryResponse(signal, 200, {
        data: pageValues,
        hasMore: page * size < records.length,
        total: search ? records.length : null,
      }),
  };
}

export const reviewerScopes = ['#/properties/reviewer', '#/properties/pageReviewer'];

export function isReviewerControl(element) {
  return element.type === 'Control' && reviewerScopes.includes(element.scope);
}

export function isReviewerExample(name) {
  return ['spec-resource-reviewer', 'spec-kitchen-sink', 'spec-resource-interactions'].includes(name);
}

/** Serve the shared fixed reviewer list or the interactive directory example. */
export function authorizeReviewerDirectory(request) {
  if (request.source !== 'workflow.assignees') return authorizeInteractionDirectory(request);
  if (request.origin?.alias !== 'users' || Object.keys(request.params).length !== 0)
    return { status: 'denied' };
  return {
    status: 'authorized',
    source: request.source,
    revision: 'mock-1',
    partition: 'local-demo',
    params: request.params,
    validateResult: Array.isArray,
    load: (_params, signal) => directoryResponse(signal, 350, [
      { value: 'u1', label: 'Alex' },
      { value: 'u2', label: 'Bea' },
    ]),
  };
}

/** Bind the example's trusted targets to the renderer supplied by the host. */
export function createReviewerDirectory(choiceRenderer, targets) {
  const acceptsRenderer = (renderer) => !choiceRenderer || renderer === choiceRenderer;
  return {
    interactionPolicy: interactionDirectoryPolicy,
    authorize: authorizeReviewerDirectory,
    rendererTargets: (renderer) => acceptsRenderer(renderer) ? targets : [],
    allowTargets: (renderer, element) =>
      acceptsRenderer(renderer) && isReviewerControl(element) ? targets : [],
    allowCommand: (command) => ['users', 'pageUsers'].includes(command.alias),
  };
}

export function bindReviewerRegistration(rankWith, targets) {
  return {
    reviewerRenderer: (renderer) => ({ tester: rankWith(50, isReviewerControl), renderer }),
    createReviewerDirectory: (renderer) => createReviewerDirectory(renderer, targets),
  };
}

/** Simulate asynchronous lookup without retaining settled requests on a signal. */
export function directoryResponse(signal, delay, value) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Cancelled'));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel);
      resolve(value);
    }, delay);
    function cancel() {
      clearTimeout(timer);
      reject(new Error('Cancelled'));
    }
    signal.addEventListener('abort', cancel, { once: true });
  });
}
