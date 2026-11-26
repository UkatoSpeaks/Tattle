import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSnippets } from './snippets.ts';

test('every snippet points at the form link and carries the _gotcha honeypot', () => {
	const action = 'https://doorman.example/f/AbC123xyz_-0';
	const snippets = buildSnippets(action);
	assert.deepEqual(
		snippets.map((s) => s.id),
		['html', 'react', 'nextjs', 'sveltekit', 'wordpress', 'webflow']
	);
	for (const s of snippets) {
		assert.ok(s.code.includes(action), `${s.id} has the action URL`);
		assert.ok(s.code.includes('name="_gotcha"'), `${s.id} has the honeypot`);
	}
	assert.ok(snippets.find((s) => s.id === 'nextjs')!.code.startsWith("'use client';"));
});
