import { SetMetadata } from '@nestjs/common';

/**
 * Decorator that indicates that controller or route handler should not be cached
 */
export const NO_CACHE_KEY = 'no_cache';
export const NoCache = () => SetMetadata(NO_CACHE_KEY, true); 