interface ControlledRead {
  resolve(value: unknown): void;
  reject(error: unknown): void;
  signal: AbortSignal;
}

type Authorize<Params> = (request: { source: string; params: Params }) =>
  | { status: 'denied' | 'invalid' }
  | {
      status: 'authorized';
      source: string;
      revision: string;
      partition: string;
      params: Params;
      validateResult(value: unknown): boolean;
      sanitizeError(error: unknown): { message: string };
      load(params: Params, signal: AbortSignal): Promise<unknown>;
    };

interface ScenarioHost<Params, Target, Snapshot> {
  authorizationRevision: number;
  authorize: Authorize<Params>;
  rendererTargets(renderer: unknown): readonly Target[];
  allowTargets(renderer: unknown): readonly Target[];
  allowCommand(command: { alias: string }): boolean;
  observe(owner: { alias: string; path: string }, snapshot: Snapshot): void;
}

export function createControlledResource<Params extends Readonly<Record<string, unknown>>>(
  initiallyAuthorized: boolean,
): {
  reads: ControlledRead[];
  setAuthorized(value: boolean): void;
  authorize: Authorize<Params>;
  hostFor<Target, Snapshot>(options: {
    renderer: unknown;
    targets: readonly Target[];
    observe: (owner: { alias: string; path: string }, snapshot: Snapshot) => void;
  }): (authorizationRevision: number) => ScenarioHost<Params, Target, Snapshot>;
  scenario<Snapshot, Target>(renderer: unknown, targets: readonly Target[]): {
    host(authorizationRevision: number): ScenarioHost<Params, Target, Snapshot>;
    calls: ControlledRead[];
    snapshot(): Snapshot | undefined;
    setAuthorized(value: boolean): void;
  };
};

export function controlledResourceFixtures<
  Scenario extends { id: string; fixture: { authorized: boolean } },
  Params extends Readonly<Record<string, unknown>>,
  Snapshot,
  Target,
  Control,
>(cases: readonly Scenario[], renderer: unknown, targets: readonly Target[]): {
  id: string;
  open(): Scenario & {
    host(authorizationRevision: number): ScenarioHost<Params, Target, Snapshot>;
    calls: ControlledRead[];
    snapshot(): Snapshot | undefined;
    setAuthorized(value: boolean): void;
    control(): Control | undefined;
    observeControl(value: Control): void;
  };
}[];
