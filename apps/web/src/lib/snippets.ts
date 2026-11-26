// Ready-to-paste form snippets for each platform. Every snippet includes the `_gotcha` honeypot.
// Contract for /f/[publicId] (built in the next task): plain form POSTs get a redirect (form's
// redirect URL or /thanks); requests with `Accept: application/json` get JSON `{ ok: boolean }`.

export type SnippetId = 'html' | 'react' | 'nextjs' | 'sveltekit' | 'wordpress' | 'webflow';

export interface Snippet {
	id: SnippetId;
	label: string;
	/** Short instruction shown above the code. */
	note: string;
	language: 'html' | 'jsx' | 'svelte';
	code: string;
}

const honeypot = `<!-- Spam trap: leave this field hidden and empty -->
  <input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off" />`;

const htmlForm = (action: string) => `<form action="${action}" method="POST">
  <label>Name <input type="text" name="name" required /></label>
  <label>Email <input type="email" name="email" required /></label>
  <label>Message <textarea name="message" required></textarea></label>
  ${honeypot}
  <button type="submit">Send</button>
</form>`;

const reactForm = (action: string, directive = '') => `${directive}import { useState } from 'react';

export default function ContactForm() {
  const [status, setStatus] = useState('idle');

  async function onSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    const res = await fetch('${action}', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(event.currentTarget)
    });
    setStatus(res.ok ? 'sent' : 'error');
  }

  if (status === 'sent') return <p>Thanks! We'll get back to you soon.</p>;

  return (
    <form onSubmit={onSubmit}>
      <label>Name <input type="text" name="name" required /></label>
      <label>Email <input type="email" name="email" required /></label>
      <label>Message <textarea name="message" required /></label>
      {/* Spam trap: leave this field hidden and empty */}
      <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send'}
      </button>
      {status === 'error' && <p>Something went wrong. Please try again.</p>}
    </form>
  );
}`;

export function buildSnippets(action: string): Snippet[] {
	return [
		{
			id: 'html',
			label: 'HTML',
			note: 'Paste this where the contact form should appear. It works on any static site.',
			language: 'html',
			code: htmlForm(action)
		},
		{
			id: 'react',
			label: 'React',
			note: 'A drop-in component. Submits in the background and shows a thank-you message.',
			language: 'jsx',
			code: reactForm(action)
		},
		{
			id: 'nextjs',
			label: 'Next.js',
			note: 'Save as a client component, e.g. app/contact/contact-form.jsx, and render it on your page.',
			language: 'jsx',
			code: reactForm(action, "'use client';\n\n")
		},
		{
			id: 'sveltekit',
			label: 'SvelteKit',
			note: 'A plain form posts straight to Doorman. No form action or server code needed.',
			language: 'svelte',
			code: htmlForm(action)
		},
		{
			id: 'wordpress',
			label: 'WordPress',
			note: 'Add a "Custom HTML" block and paste this in. You can remove Contact Form 7 or WPForms: no plugin or SMTP setup needed.',
			language: 'html',
			code: htmlForm(action)
		},
		{
			id: 'webflow',
			label: 'Webflow',
			note: 'Select your form block → Settings → set Action to the link below and Method to POST. Then add an Embed element inside the form with this hidden field.',
			language: 'html',
			code: `<!-- Form settings → Action: ${action}  ·  Method: POST -->
<input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off" />`
		}
	];
}

/**
 * Optional bot check for plain HTML pages (HTML / WordPress / Webflow / SvelteKit snippets). Sets `_t` to
 * the milliseconds between page load and submit, measured in the visitor's browser. Forms work without it.
 */
export const timingScript = `<script>
  // Optional Doorman bot check: forms sent less than 2 seconds after the page loads go to Spam.
  (function () {
    var loadedAt = Date.now();
    document.querySelectorAll('form[action*="/f/"]').forEach(function (form) {
      form.addEventListener('submit', function () {
        var field = form.querySelector('input[name="_t"]');
        if (!field) {
          field = document.createElement('input');
          field.type = 'hidden';
          field.name = '_t';
          form.appendChild(field);
        }
        field.value = String(Date.now() - loadedAt);
      });
    });
  })();
</script>`;
