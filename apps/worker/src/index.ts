// Worker entry: scheduled() maps each cron trigger to its job(s).
import type { Env } from './env';
import { checkDomains } from './jobs/domain-check';
import { sendMonthlyReports } from './jobs/monthly-report';
import { checkSsl } from './jobs/ssl-check';
import { checkUptime } from './jobs/uptime-check';
import { sendWeeklyDigests } from './jobs/weekly-digest';

type Job = (env: Env) => Promise<void>;

const JOBS: Record<string, Job[]> = {
	'*/5 * * * *': [checkUptime],
	'30 2 * * *': [checkSsl, checkDomains],
	'30 3 1 * *': [sendMonthlyReports],
	'30 3 * * 1': [sendWeeklyDigests]
};

export default {
	async scheduled(controller, env, ctx) {
		const jobs = JOBS[controller.cron];
		if (!jobs) {
			console.error(`No job registered for cron "${controller.cron}"`);
			return;
		}
		ctx.waitUntil(Promise.all(jobs.map((job) => job(env))));
	}
} satisfies ExportedHandler<Env>;
