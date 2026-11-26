import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leadFields, leadPreview } from './leads-preview.ts';

test('preview prefers name + message, falls back sensibly', () => {
	assert.deepEqual(leadPreview({ email: 'p@x.in', name: 'Priya', message: 'Need  a\nquote' }), {
		title: 'Priya',
		snippet: 'Need a quote'
	});
	assert.deepEqual(leadPreview({ email: 'p@x.in', comments: 'Hi' }), {
		title: 'p@x.in',
		snippet: 'Hi'
	});
	assert.deepEqual(leadPreview({ phone: '98765', city: 'Pune' }), {
		title: '98765',
		snippet: 'Pune'
	});
	assert.equal(leadPreview({}).title, '(empty)');
	assert.equal(leadPreview({ name: 'A', message: 'x'.repeat(300) }).snippet.length, 140);
});

test('detail fields keep order and join lists', () => {
	assert.deepEqual(leadFields({ name: 'A', interest: ['braces', 'cleaning'] }), [
		{ key: 'name', value: 'A' },
		{ key: 'interest', value: 'braces, cleaning' }
	]);
});
