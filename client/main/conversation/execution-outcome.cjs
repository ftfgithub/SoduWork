'use strict';

const terminalStates = new Set(['completed', 'failed', 'stopped']);
const terminalStatuses = new Set(['idle', 'failed', 'unreachable', 'no-output', 'incomplete', 'aborted']);
const incompleteOutput = require('../pi-session/incomplete-output.cjs');

function capture(row, snapshot, reason = snapshot?.completion?.incompleteReason) {
  const state = row?.state || '', status = row?.status || snapshot?.status || '';
  return { version: 1, source: 'runtime', state, status,
    ...(state === 'failed' && status === 'incomplete' && incompleteOutput.text(reason)
      ? { incompleteReason: reason } : {}) };
}

// A normal model stop in the transcript does not prove delivery succeeded.
// Only project the saved result for local Pi chats, never a runnable queue or retry.
function failureView(saved) {
  const row = recover(saved) || saved;
  if (row?.state !== 'failed' || (row.adapterId || 'pi') !== 'pi' || row.cached || row.source ||
      row.importedHistory || row.cloud || row.accountProjection || row.remoteProjection || row.accountConversation ||
      row.taskId || row.taskIds?.length || row.workOnly) return null;
  const outcome = row.executionOutcome;
  const incomplete = row.status === 'incomplete';
  const reason = incomplete && outcome?.version === 1 && outcome.source === 'runtime' &&
    outcome.state === 'failed' && outcome.status === 'incomplete' ? outcome.incompleteReason : '';
  const text = incompleteOutput.text(reason);
  return { status: incomplete ? 'incomplete' : 'failed', statusText: text || '执行失败',
    ...(incomplete ? { completion: { incomplete: true, incompleteReason: text ? reason : '' } } : {}) };
}

function resumeOptions(row) {
  const saved = recover(row) || row;
  return { retainedExecutionFailure: saved?.state === 'failed', retainedFailureView: failureView(saved) };
}

function recover(row) {
  const outcome = row?.executionOutcome;
  if (!row || row.cached || row.source || row.importedHistory || row.cloud || row.accountProjection ||
      row.remoteProjection || row.accountConversation || (row.adapterId || 'pi') !== 'pi' ||
      row.runtimeUnavailable !== true || row.runtimeFailure?.code !== 'RUNTIME_PROCESS_GONE' ||
      row.runtimeFailure.interrupted !== false || outcome?.version !== 1 || outcome.source !== 'runtime' ||
      !terminalStates.has(outcome.state) || !terminalStatuses.has(outcome.status) ||
      !row.creator?.account || outcome.owner !== row.creator.account || outcome.hub !== row.creator.hub) return null;
  // Only the exact outcome saved with this idle-loss marker can repair its overlay.
  return { ...row, state: outcome.state, status: outcome.status, live: false };
}

module.exports = { capture, failureView, resumeOptions, recover };
