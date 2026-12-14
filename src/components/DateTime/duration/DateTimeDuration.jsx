import React from 'react';

import { getFormattedTimeDuration } from './getFormattedTimeDuration.js';
import useDateFNSLocale from '../utils/useDateFNSLocale';
import { InvalidDate } from '../components/InvalidDate.jsx';

/*
	Displays a duration in a localized, human-readable form (date-fns formatDuration).

	- value: total duration in seconds
	- start + end: interval in seconds (e.g. 0 … 93784) or between datetimes (`Date`, ISO, Unix ≥ 1e9, …)
*/
export function DateTimeDuration(props) {
	const hasTotalSeconds = props.value != null && props.value !== '';
	const hasInterval = props.start != null && props.end != null;

	// Enough input: either `value` alone, or both `start` and `end` (not all three).
	if (!hasTotalSeconds && !hasInterval) {
		return (
			<span className='datetime'>{' '}</span>
		);
	}

	return <DateTimeDurationValue {...props} />;
}

function DateTimeDurationValue(props) {
	const locale = useDateFNSLocale();
	const duration = getFormattedTimeDuration(
		{
			value: props?.value,
			start: props?.start,
			end: props?.end,
		},
		locale,
	);

	if (duration.duration === 'Invalid value') {
		return (
			<InvalidDate value={duration.value} />
		);
	}

	return (
		<span
			className='datetime text-nowrap'
			title={duration.value}
		>
			<i className='bi bi-watch pe-1' />
			{duration.duration}
		</span>
	);
}
