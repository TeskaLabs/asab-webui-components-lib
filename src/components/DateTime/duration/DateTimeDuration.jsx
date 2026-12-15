import React from 'react';

import { getFormattedTimeDuration } from './getFormattedTimeDuration.js';
import useDateFNSLocale from '../utils/useDateFNSLocale';
import { InvalidDate } from '../components/InvalidDate.jsx';

/*
	Localized duration (date-fns formatDuration + shell language → cs/pl/en).

	Props (mutually exclusive in practice):
		- value — total seconds (≥ 0)
		- start + end — interval;
	If both are passed, start/end win. Invalid input uses InvalidDate (same UX as absolute DateTime).
	Hover title: length in seconds (see getFormattedTimeDuration value field).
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
