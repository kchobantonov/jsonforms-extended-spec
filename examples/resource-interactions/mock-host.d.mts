type DirectoryParams = Readonly<Record<string, unknown>>;

export interface DirectoryRequest {
  source: string;
  params: DirectoryParams;
  interaction?: DirectoryParams;
  origin?: { alias: string };
}

export function authorizeInteractionDirectory(request: DirectoryRequest):
  | { status: 'denied' }
  | {
      status: 'authorized';
      source: string;
      revision: string;
      partition: string;
      params: { team: string; page: number } | { team: string; page: number; query: string };
      resultMode: 'accumulate' | 'replace';
      validateResult: (value: unknown) => boolean;
      load: (params: unknown, signal: AbortSignal) => Promise<{
        data: { value: string; label: string }[];
        hasMore: boolean;
        total: number | null;
      }>;
    };

export function interactionDirectoryPolicy(request: Pick<DirectoryRequest, 'source'>): {
  inputs: Readonly<Record<string, (value: unknown) => boolean>> | undefined;
  debounceMs: number;
  initialNavigation: { page: number };
  navigate: (command: string, current: {
    navigation: DirectoryParams;
    snapshot: { hasMore?: boolean };
  }) => { page: number } | undefined;
} | undefined;

export const reviewerScopes: readonly ['#/properties/reviewer', '#/properties/pageReviewer'];
export function isReviewerControl(element: { type: string; scope?: unknown }): boolean;
export function isReviewerExample(name: string | undefined): boolean;
export function authorizeReviewerDirectory<Params extends DirectoryParams>(
  request: DirectoryRequest & { params: Params },
): ReturnType<typeof authorizeInteractionDirectory> | {
  status: 'authorized';
  source: string;
  revision: string;
  partition: string;
  params: Params;
  validateResult: (value: unknown) => boolean;
  load: (params: unknown, signal: AbortSignal) => Promise<{ value: string; label: string }[]>;
};
export function createReviewerDirectory<Renderer, Target>(
  choiceRenderer: Renderer | undefined,
  targets: readonly Target[],
): {
  interactionPolicy: typeof interactionDirectoryPolicy;
  authorize: typeof authorizeReviewerDirectory;
  rendererTargets: (renderer: unknown) => readonly Target[];
  allowTargets: (renderer: unknown, element: { type: string; scope?: unknown }) => readonly Target[];
  allowCommand: (command: { alias: string }) => boolean;
};

export function bindReviewerRegistration<Tester, Target>(
  rankWith: (rank: number, matches: typeof isReviewerControl) => Tester,
  targets: readonly Target[],
): {
  reviewerRenderer<Renderer>(renderer: Renderer): { tester: Tester; renderer: Renderer };
  createReviewerDirectory<Renderer>(renderer?: Renderer): ReturnType<typeof createReviewerDirectory<Renderer, Target>>;
};

export function directoryResponse<T>(signal: AbortSignal, delay: number, value: T): Promise<T>;
