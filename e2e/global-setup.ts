import { API_URL, APP_URL } from './settings.ts';

// The last guard for the live system: no test starts unless the app that is served has the local
// addresses. The page of a server-rendered route carries the public variables.
export default async function checkAddresses() {
	const page = await (await fetch(`${APP_URL}/login`)).text();

	for (const [name, address] of [
		['PUBLIC_APP_URL', APP_URL],
		['PUBLIC_APP_RESOURCES_API_URL', API_URL]
	]) {
		if (!page.includes(`${name}:"${address}"`)) {
			throw new Error(`The app under test does not use ${address} as ${name}.`);
		}
	}
}
