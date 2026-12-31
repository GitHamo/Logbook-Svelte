import { goto } from '$app/navigation';
import { authStore } from '#lib/stores/auth.ts';

/**
 * fetch for this app's own `/api/...` routes. A 401 means that there is no valid login:
 * the login data held by the browser is cleared and the user is sent to the login page.
 * Other failures are returned unchanged and do not log the user out.
 */
export async function appFetch(input: string, init?: RequestInit): Promise<Response> {
	const response = await fetch(input, init);

	if (response.status === 401) {
		authStore.logout();
		await goto('/login');
	}

	return response;
}
