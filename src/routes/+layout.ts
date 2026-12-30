import { authStore } from '#lib/stores/auth.ts';
import { preloaderStore } from '#lib/stores/preloader.ts';

export const load = async () => {
    preloaderStore.init();
    authStore.init();
    return {};
};
