import React, { useEffect } from 'react';
import { useDataTableContext } from '../../DataTableContext.jsx';

/*
 * Registers one custom pill per range mode using its logical key (e.g. r_c or r_m).
 * DataTableCardPill2 groups URL range boundaries by this key and renders a single badge.
 * The custom pill receives the rangeKey to read and display both boundaries
 * and remove the entire range when requested.
 * Unlike DataTableAdvCustomFilter, this component does not pass a single-value
 * filter updater to the content because range filters manage multiple URL parameters.
 */
export function DataTableAdvCustomRangeFilter({ modes, content, customPill }) {
	const { setCustomPill } = useDataTableContext();

	useEffect(() => {
		// Register a custom pill for each supported range mode
		modes.forEach((mode) => {
			// Build the logical key used to group range boundaries in the URL
			const rangeKey = `r${mode}`;

			// Register the custom pill under the range key instead of individual boundaries
			setCustomPill(
				React.cloneElement(customPill, { rangeKey }),
				rangeKey,
			);
		});
	}, [modes, customPill, setCustomPill]);

	// Render the range filter content without passing a single-value updater
	return content();
}
