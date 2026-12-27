/** A controlled provider for ordered resource fixture actions. */
export function createControlledResource(initiallyAuthorized) {
  let authorized = initiallyAuthorized;
  const reads = [];
  function authorize(request) {
    if (!authorized) return { status: 'denied' };
    if (request.source !== 'workflow.assignees' || Object.keys(request.params).length) {
      return { status: 'invalid' };
    }
    return {
      status: 'authorized',
      source: request.source,
      revision: '1',
      partition: 'fixture',
      params: request.params,
      validateResult: () => true,
      sanitizeError: () => ({ message: 'Unavailable' }),
      load: (_params, signal) =>
        new Promise((resolve, reject) => reads.push({ resolve, reject, signal })),
    };
  }
  function hostFor({ renderer, targets, observe }) {
    const targetsFor = (candidate) => candidate === renderer ? targets : [];
    return (authorizationRevision) => ({
      authorizationRevision,
      authorize,
      rendererTargets: targetsFor,
      allowTargets: targetsFor,
      allowCommand: (command) => command.alias === 'users',
      observe,
    });
  }
  function setAuthorized(value) {
    authorized = value;
  }
  return {
    reads,
    authorize,
    hostFor,
    setAuthorized,
    scenario(renderer, targets) {
      let current;
      const host = hostFor({ renderer, targets, observe: (_owner, value) => { current = value; } });
      return { host, calls: reads, snapshot: () => current, setAuthorized };
    },
  };
}

/** Give each ordered case a fresh provider and control observation on each run or retry. */
export function controlledResourceFixtures(cases, renderer, targets) {
  return cases.map((scenario) => ({
    id: scenario.id,
    open() {
      let control;
      const provider = createControlledResource(scenario.fixture.authorized);
      return {
        ...scenario,
        ...provider.scenario(renderer, targets),
        control: () => control,
        observeControl: (value) => { control = value; },
      };
    },
  }));
}
