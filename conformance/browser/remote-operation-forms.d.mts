import type { Locator, Page } from 'playwright';

export function testRemoteOperationForms(
  page: Page,
  host: Locator,
  vector: { input: unknown; expected: unknown },
): Promise<{
  createOmitsServerAssignedId: boolean;
  editLoadsCompleteRecordByProviderId: boolean;
  editCanShowReadOnlyId: boolean;
  cancelDoesNotWrite: boolean;
  saveTargetsOriginalIdAndRefreshesCollection: boolean;
}>;
