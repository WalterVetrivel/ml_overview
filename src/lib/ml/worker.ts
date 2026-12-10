/**
 * Runs the playground's models off the main thread, so the page stays responsive while a model
 * trains. The data is bundled into this worker; the page sends only settings. Every message is
 * checked before use, and errors are sent back as messages.
 */
import { cleanChips, railLog, sensorNodes } from '#lib/data/datasets.ts';
import { handle, parseRequest, type PlaygroundData, type Session } from './playground.ts';

/** The parts of the worker's global scope used here, typed without the full webworker lib. */
const scope = self as unknown as {
	postMessage(message: unknown): void;
	addEventListener(type: 'message', listener: (event: MessageEvent<unknown>) => void): void;
};

let data: PlaygroundData | null = null;
const session: Session = {};

scope.addEventListener('message', (event) => {
	const request = parseRequest(event.data);
	if (!request) {
		const id = (event.data as { id?: unknown } | null)?.id;
		scope.postMessage({
			id: Number.isInteger(id) ? id : 0,
			ok: false,
			error: 'Those settings are not valid.'
		});
		return;
	}
	// Prepare the data on the first request rather than when the worker starts.
	data ??= { chips: cleanChips(), nodes: sensorNodes, rail: railLog };
	scope.postMessage(handle(request, data, session));
});
