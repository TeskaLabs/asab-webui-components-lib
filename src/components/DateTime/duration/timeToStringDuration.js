import { getFormattedTimeDuration } from './getFormattedTimeDuration.js';

// Localized duration string; accepts the same input shape as getFormattedTimeDuration.
export const timeToStringDuration = (input, locale) => {
	const result = getFormattedTimeDuration(input, locale);
	return result.duration;
};

export default timeToStringDuration;