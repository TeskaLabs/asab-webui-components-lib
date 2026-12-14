import { differenceInSeconds, formatDuration, intervalToDuration } from 'date-fns';

import { validateDateTime } from '../utils/validateDateTime.jsx';

const SECONDS_PRECISION = 2;
const DURATION_FORMAT = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds'];

/** Unix / calendar timestamps (seconds or ms) are usually above this; smaller numbers are treated as a ms interval (case 2). */
const MS_INTERVAL_MAX = 1e11;

function isValidDate(date) {
	return date instanceof Date && !Number.isNaN(date.getTime());
}

function normalizeInput(input) {
	if (input != null && typeof input === 'object' && !Number.isFinite(input)) {
		return input;
	}

	return { value: input };
}

function resolveSecondsFromStartEnd(start, end) {
	if (start == null || end == null) {
		return undefined;
	}

	if (
		typeof start === 'string' || typeof end === 'string'
		|| typeof start === 'bigint' || typeof end === 'bigint'
	) {
		const startDate = validateDateTime(start);
		const endDate = validateDateTime(end);

		if (!isValidDate(startDate) || !isValidDate(endDate)) {
			return undefined;
		}

		return differenceInSeconds(endDate, startDate);
	}

	if (typeof start === 'number' && typeof end === 'number') {
		if (!Number.isFinite(start) || !Number.isFinite(end)) {
			return undefined;
		}

		const max = Math.max(Math.abs(start), Math.abs(end));

		// Numeric start/end below threshold: milliseconds on a timeline (e.g. 0 … 93784000).
		if (max < MS_INTERVAL_MAX) {
			return (end - start) / 1000;
		}

		const startDate = validateDateTime(start);
		const endDate = validateDateTime(end);

		if (!isValidDate(startDate) || !isValidDate(endDate)) {
			return undefined;
		}

		return differenceInSeconds(endDate, startDate);
	}

	return undefined;
}

function localizedSecondsUnit(locale) {
	const localeOptions = locale ? { locale } : {};
	const zeroLabel = formatDuration(
		{ seconds: 0 },
		{ ...localeOptions, format: ['seconds'] },
	);
	const stripped = zeroLabel.replace(/^0\s*/, '').trim();
	return stripped || 'seconds';
}

function formatSecondsDuration(seconds, locale) {
	const sign = seconds < 0 ? '-' : '';
	const absSeconds = Math.abs(seconds);
	const localeOptions = locale ? { locale } : {};

	// Sub-minute fractions: formatDuration only uses whole seconds.
	if (!Number.isInteger(absSeconds) && absSeconds < 60) {
		const label = parseFloat(absSeconds.toFixed(SECONDS_PRECISION));
		return `${sign}${label} ${localizedSecondsUnit(locale)}`;
	}

	const remainderMs = Math.round(absSeconds * 1000);
	const duration = intervalToDuration({ start: 0, end: remainderMs });
	let formatted = formatDuration(duration, {
		...localeOptions,
		format: DURATION_FORMAT,
	});

	if (!formatted) {
		formatted = formatDuration(
			{ seconds: 0 },
			{ ...localeOptions, format: ['seconds'] },
		);
	}

	return `${sign}${formatted}`;
}

/*
	Formats a duration for display.

	Case 1: `value` — total length in seconds (number).
	Case 2: `start` + `end` — numeric ms offsets (e.g. 0 and 93784 * 1000) when both < 1e11.
	Case 3: `start` + `end` — datetimes (ISO string, BigInt, unix number, …) via validateDateTime.
*/
export const getFormattedTimeDuration = (input, locale) => {
	const { value, start, end } = normalizeInput(input);

	let seconds;
	let rawTitle;

	if (start != null || end != null) {
		if (start == null || end == null) {
			return { duration: 'Invalid value', value: input };
		}

		seconds = resolveSecondsFromStartEnd(start, end);

		if (seconds == null || !Number.isFinite(seconds)) {
			return { duration: 'Invalid value', value: { start, end } };
		}

		rawTitle = seconds;
	} else if (value == null || value === '') {
		return { duration: 'Invalid value', value };
	} else if (!Number.isFinite(Number(value))) {
		return { duration: 'Invalid value', value };
	} else {
		seconds = Number(value);
		rawTitle = seconds;
	}

	return {
		duration: formatSecondsDuration(seconds, locale),
		value: rawTitle,
	};
};
