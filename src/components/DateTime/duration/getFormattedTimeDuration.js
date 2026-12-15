import { formatDuration, intervalToDuration } from 'date-fns';

import { validateDateTime } from '../utils/validateDateTime.jsx';

const SECONDS_PRECISION = 2;
const DURATION_FORMAT = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds'];

/*
	Split numeric pairs: values ≥ ~1e9 match Unix seconds since 1970 (case 3).
	Smaller pairs are a relative second counter (case 2), not wall-clock timestamps.
*/
const UNIX_TIMESTAMP_SECONDS_MIN = 1e9;

/** `Date`, or anything `validateDateTime` accepts (may yield an ISO string, e.g. SP-Lang BigInt). */
function toDateFromValidateDateTime(value) {
	if (value instanceof Date) {
		return Number.isNaN(value.getTime()) ? undefined : value;
	}

	const datetime = validateDateTime(value);

	if (datetime === 'Invalid Date') {
		return undefined;
	}

	const date = new Date(datetime);
	return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Wall-clock delta with fractional seconds (date-fns differenceInSeconds truncates). */
function differenceInSecondsPrecise(endDate, startDate) {
	return (endDate.getTime() - startDate.getTime()) / 1000;
}

/** Allows timeToStringDuration(3600) as well as getFormattedTimeDuration({ start, end }). */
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

	if (typeof start === 'number' && typeof end === 'number') {
		if (!Number.isFinite(start) || !Number.isFinite(end)) {
			return undefined;
		}

		const max = Math.max(Math.abs(start), Math.abs(end));

		// Relative timeline in seconds (e.g. 0 … 93784), not Unix timestamps.
		if (max < UNIX_TIMESTAMP_SECONDS_MIN) {
			if (end <= start) {
				return undefined;
			}

			return end - start;
		}
	}

	const startDate = toDateFromValidateDateTime(start);
	const endDate = toDateFromValidateDateTime(end);

	if (startDate == null || endDate == null) {
		return undefined;
	}

	if (endDate.getTime() <= startDate.getTime()) {
		return undefined;
	}

	return differenceInSecondsPrecise(endDate, startDate);
}

function secondsForTitle(seconds) {
	return Number.isInteger(seconds)
		? seconds
		: parseFloat(seconds.toFixed(SECONDS_PRECISION));
}

function localizedSecondsUnit(locale) {
	const localeOptions = locale ? { locale } : {};
	// formatDuration omits zero units by default; zero: true yields e.g. "0 sekund", then we keep the unit word.
	const zeroLabel = formatDuration(
		{ seconds: 0 },
		{ ...localeOptions, format: ['seconds'], zero: true },
	);
	const stripped = zeroLabel.replace(/^0\s*/, '').trim();
	return stripped || 'seconds';
}

function formatSecondsDuration(seconds, locale) {
	const localeOptions = locale ? { locale } : {};

	// Sub-minute fractions: formatDuration only uses whole seconds.
	if (!Number.isInteger(seconds) && seconds < 60) {
		const label = parseFloat(seconds.toFixed(SECONDS_PRECISION));
		return `${label} ${localizedSecondsUnit(locale)}`;
	}

	const remainderMs = Math.round(seconds * 1000);
	const duration = intervalToDuration({ start: 0, end: remainderMs });
	let formatted = formatDuration(duration, {
		...localeOptions,
		format: DURATION_FORMAT,
	});

	if (!formatted) {
		formatted = formatDuration(
			{ seconds: 0 },
			{ ...localeOptions, format: ['seconds'], zero: true },
		);
	}

	return formatted;
}

export const getFormattedTimeDuration = (input, locale) => {
	const { value, start, end } = normalizeInput(input);

	let seconds;

	// Interval mode when either endpoint is present; both start and end are required.
	if (start != null || end != null) {
		if (start == null || end == null) {
			return { duration: 'Invalid value', value: input };
		}

		seconds = resolveSecondsFromStartEnd(start, end);

		if (seconds == null || !Number.isFinite(seconds)) {
			return { duration: 'Invalid value', value: { start, end } };
		}
	} else if (value == null || value === '') {
		return { duration: 'Invalid value', value };
	} else if (!Number.isFinite(Number(value)) || Number(value) < 0) {
		return { duration: 'Invalid value', value };
	} else {
		seconds = Number(value);
	}

	return {
		duration: formatSecondsDuration(seconds, locale),
		value: secondsForTitle(seconds),
	};
};
