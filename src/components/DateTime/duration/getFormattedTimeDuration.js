import { formatDuration, intervalToDuration } from 'date-fns';

import { validateDateTime } from '../utils/validateDateTime.jsx';

const SECONDS_PRECISION = 2;
const DURATION_FORMAT = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds'];

/** Numbers at or above this are treated as Unix time in seconds (case 3); smaller numbers are a seconds timeline (case 2). */
const UNIX_TIMESTAMP_SECONDS_MIN = 1e9;

function isValidDate(date) {
	return date instanceof Date && !Number.isNaN(date.getTime());
}

/** `validateDateTime` may return a `Date` or an ISO string (e.g. SP-Lang BigInt). */
function toDateFromValidateDateTime(value) {
	const datetime = validateDateTime(value);

	if (datetime === 'Invalid Date') {
		return undefined;
	}

	if (datetime instanceof Date) {
		return isValidDate(datetime) ? datetime : undefined;
	}

	const date = new Date(datetime);
	return isValidDate(date) ? date : undefined;
}

function resolveDateTimeEndpoint(value) {
	if (value instanceof Date) {
		return isValidDate(value) ? value : undefined;
	}

	return toDateFromValidateDateTime(value);
}

function differenceInSecondsPrecise(endDate, startDate) {
	return (endDate.getTime() - startDate.getTime()) / 1000;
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

	if (start instanceof Date || end instanceof Date) {
		const startDate = resolveDateTimeEndpoint(start);
		const endDate = resolveDateTimeEndpoint(end);

		if (startDate == null || endDate == null) {
			return undefined;
		}

		return differenceInSecondsPrecise(endDate, startDate);
	}

	if (
		typeof start === 'string' || typeof end === 'string'
		|| typeof start === 'bigint' || typeof end === 'bigint'
	) {
		const startDate = toDateFromValidateDateTime(start);
		const endDate = toDateFromValidateDateTime(end);

		if (startDate == null || endDate == null) {
			return undefined;
		}

		return differenceInSecondsPrecise(endDate, startDate);
	}

	if (typeof start === 'number' && typeof end === 'number') {
		if (!Number.isFinite(start) || !Number.isFinite(end)) {
			return undefined;
		}

		const max = Math.max(Math.abs(start), Math.abs(end));

		// Unix timestamps in seconds (e.g. 1694691607 … 1714691607).
		if (max >= UNIX_TIMESTAMP_SECONDS_MIN) {
			const startDate = toDateFromValidateDateTime(start);
			const endDate = toDateFromValidateDateTime(end);

			if (startDate == null || endDate == null) {
				return undefined;
			}

			return differenceInSecondsPrecise(endDate, startDate);
		}

		// Relative timeline in seconds (e.g. 0 … 93784).
		return end - start;
	}

	return undefined;
}

function localizedSecondsUnit(locale) {
	const localeOptions = locale ? { locale } : {};
	const zeroLabel = formatDuration(
		{ seconds: 0 },
		{ ...localeOptions, format: ['seconds'], zero: true },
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
			{ ...localeOptions, format: ['seconds'], zero: true },
		);
	}

	return `${sign}${formatted}`;
}

/*
	Formats a duration for display.

	Case 1: `value` — total length in seconds (number).
	Case 2: `start` + `end` — numeric seconds on a timeline (e.g. 0 and 93784).
	Case 3: `start` + `end` — datetimes (`Date`, ISO string, BigInt, Unix seconds ≥ 1e9, …).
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

		rawTitle = Number.isInteger(seconds)
			? seconds
			: parseFloat(seconds.toFixed(SECONDS_PRECISION));
	} else if (value == null || value === '') {
		return { duration: 'Invalid value', value };
	} else if (!Number.isFinite(Number(value))) {
		return { duration: 'Invalid value', value };
	} else {
		seconds = Number(value);
		rawTitle = Number.isInteger(seconds)
			? seconds
			: parseFloat(seconds.toFixed(SECONDS_PRECISION));
	}

	return {
		duration: formatSecondsDuration(seconds, locale),
		value: rawTitle,
	};
};
