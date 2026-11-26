// Spam pipeline: runs every check; any hit flags the submission.
// TODO: wire real checks and record which check fired.
export async function isSpam(_request: Request): Promise<boolean> {
	return false;
}
