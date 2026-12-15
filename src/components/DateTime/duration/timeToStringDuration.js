import { getFormattedTimeDuration } from './getFormattedTimeDuration.js';

// Plain string for renderers (e.g. TimeDurationRenderer.plain). Input: number or { value?, start?, end? }; optional date-fns locale.
export const timeToStringDuration = (input, locale) => {
	const result = getFormattedTimeDuration(input, locale);
	return result.duration;
};

export default timeToStringDuration;