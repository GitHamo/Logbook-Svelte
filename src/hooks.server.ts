import { APP_CONSTANTS } from '#lib';
import { redirect } from '@sveltejs/kit';
import { sequence, type Handle } from '@sveltejs/kit/hooks';

// Create a hook to handle authentication
const authHook: Handle = async ({ event, resolve }) => {
    // Get the auth token from cookies
    const authToken = event.cookies.get(APP_CONSTANTS.COOKIES.AUTH.COOKIE_NAME);

    if(event.url.pathname !== '/login' && !authToken) {
        // A script's request cannot follow a redirect to a page: answer 401 so the browser code can react
        if (event.url.pathname.startsWith('/api/')) {
            return new Response(JSON.stringify({ message: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        throw redirect(303, '/login');
    }

    event.locals.authToken = authToken ? JSON.parse(authToken) : null;

    return resolve(event);
};

// Create a hook to handle current book
const currentBookHook: Handle = async ({ event, resolve }) => {
    // Get the current book from cookies
    const currentBook = event.cookies.get(APP_CONSTANTS.COOKIES.CURRENT_BOOK.COOKIE_NAME);
    event.locals.currentBook = currentBook ? JSON.parse(currentBook) : null;

    return resolve(event);
};

// Export the hooks in sequence
export const handle: Handle = sequence(authHook, currentBookHook);
