<script lang="ts">
	import { PUBLIC_BASE_URL } from '$app/env/public';
	import ClientReport from '#lib/components/marketing/ClientReport.svelte';
	import DoorStory from '#lib/components/marketing/DoorStory.svelte';
	import EarningsCalculator from '#lib/components/marketing/EarningsCalculator.svelte';
	import Faq from '#lib/components/marketing/Faq.svelte';
	import FinalCta from '#lib/components/marketing/FinalCta.svelte';
	import Hero from '#lib/components/marketing/Hero.svelte';
	import Pricing from '#lib/components/marketing/Pricing.svelte';
	import type { WaitlistResult } from '#lib/waitlist.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const result = $derived(form as WaitlistResult | null | undefined);

	const title = 'Doorman — Form backend + site monitor for Indian freelancers';
	const description =
		'Catch every contact-form lead, stop spam, watch uptime, SSL and domains, and send clients a monthly report under your name. Turn every website you build into monthly income.';
	const ogImage = `${PUBLIC_BASE_URL}/og.png`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{PUBLIC_BASE_URL}/" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Doorman" />
	<meta property="og:url" content="{PUBLIC_BASE_URL}/" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Doorman: Greets every lead. Guards every site." />
	<meta property="og:locale" content="en_IN" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<Hero form={result} source={data.source} />
<DoorStory />
<ClientReport />
<EarningsCalculator />
<Pricing />
<Faq />
<FinalCta form={result} source={data.source} />
