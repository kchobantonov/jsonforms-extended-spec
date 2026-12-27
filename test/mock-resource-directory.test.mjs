import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  authorizeInteractionDirectory,
  authorizeReviewerDirectory,
  directoryResponse,
  interactionDirectoryPolicy,
} from '../examples/resource-interactions/mock-host.mjs';

test('the mock directory demonstrates accumulated search and replace-only pages', async () => {
  const request = {
    source: 'directory.search',
    params: { team: 'research' },
    interaction: { query: 'alex', page: 1 },
    origin: { alias: 'users' },
  };
  const search = authorizeInteractionDirectory(request);
  assert.equal(search.status, 'authorized');
  assert.equal(search.resultMode, 'accumulate');
  const signal = new AbortController().signal;
  assert.deepEqual(await search.load(search.params, signal), {
    data: [{ value: 'u1', label: 'Alex Morgan' }, { value: 'u2', label: 'Alexandra Lee' }],
    hasMore: false,
    total: 2,
  });
  const pages = authorizeInteractionDirectory({
    ...request,
    source: 'directory.pages',
    origin: { alias: 'pageUsers' },
    interaction: { page: 2 },
  });
  assert.equal(pages.status, 'authorized');
  assert.equal(pages.resultMode, 'replace');
  assert.deepEqual(await pages.load(pages.params, signal), {
    data: [{ value: 'u3', label: 'Bea Patel' }, { value: 'u4', label: 'Chen Park' }],
    hasMore: true,
    total: null,
  });
  const policy = interactionDirectoryPolicy({ source: 'directory.pages' });
  assert.deepEqual(policy.navigate('previous', { navigation: { page: 2 }, snapshot: {} }), { page: 1 });
  assert.equal(policy.navigate('last', { navigation: { page: 2 }, snapshot: {} }), undefined);
  assert.deepEqual(authorizeInteractionDirectory({ ...request, interaction: { page: 11 } }), { status: 'denied' });
});

test('the fixed reviewer directory authorizes only the declared alias and parameters', async () => {
  const request = { source: 'workflow.assignees', params: {}, origin: { alias: 'users' } };
  assert.deepEqual(authorizeReviewerDirectory({ ...request, origin: { alias: 'other' } }), { status: 'denied' });
  assert.deepEqual(authorizeReviewerDirectory({ ...request, params: { unknown: 1 } }), { status: 'denied' });
  const decision = authorizeReviewerDirectory(request);
  assert.equal(decision.status, 'authorized');
  assert.deepEqual(await decision.load(decision.params, new AbortController().signal), [
    { value: 'u1', label: 'Alex' },
    { value: 'u2', label: 'Bea' },
  ]);
});

test('the mock response rejects reads cancelled before or after starting', async () => {
  const controller = new AbortController();
  const pending = directoryResponse(controller.signal, 100, 'data');
  controller.abort();
  await assert.rejects(pending, /Cancelled/);
  await assert.rejects(directoryResponse(controller.signal, 100, 'data'), /Cancelled/);
});

test('the ordered test provider exposes controlled reads only while authorized', async () => {
  const { createControlledResource } = await import('../conformance/fixtures/controlled-resource.mjs');
  const provider = createControlledResource(false);
  const request = { source: 'workflow.assignees', params: {} };
  assert.deepEqual(provider.authorize(request), { status: 'denied' });
  provider.setAuthorized(true);
  assert.deepEqual(provider.authorize({ ...request, params: { unknown: true } }), { status: 'invalid' });
  const decision = provider.authorize(request);
  assert.equal(decision.status, 'authorized');
  const signal = new AbortController().signal;
  const result = decision.load(request.params, signal);
  assert.equal(provider.reads[0].signal, signal);
  provider.reads[0].resolve(['Ada']);
  assert.deepEqual(await result, ['Ada']);
  const renderer = {};
  const targets = [{ name: 'reviewer' }];
  const host = provider.hostFor({ renderer, targets, observe() {} })(42);
  assert.equal(host.authorizationRevision, 42);
  assert.equal(host.authorize, provider.authorize);
  assert.deepEqual(host.rendererTargets(renderer), targets);
  assert.deepEqual(host.allowTargets({}), []);
  assert.equal(host.allowCommand({ alias: 'users' }), true);
  assert.equal(host.allowCommand({ alias: 'other' }), false);
});

test('reopening a portable resource case provides fresh authorization and observations', async () => {
  const { controlledResourceFixtures } = await import('../conformance/fixtures/controlled-resource.mjs');
  const [entry] = controlledResourceFixtures([
    { id: 'resource.case', fixture: { authorized: true }, steps: [] },
  ], {}, []);
  const before = entry.open();
  const replacement = entry.open();
  before.observeControl({ scope: '#/properties/reviewer' });
  before.setAuthorized(false);
  assert.equal(before.control().scope, '#/properties/reviewer');
  assert.equal(replacement.control(), undefined);
  const request = { source: 'workflow.assignees', params: {} };
  assert.equal(before.host(0).authorize(request).status, 'denied');
  assert.equal(replacement.host(0).authorize(request).status, 'authorized');
});
