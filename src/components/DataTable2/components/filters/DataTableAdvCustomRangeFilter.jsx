import React, { useEffect } from 'react';
import { useDataTableContext } from '../../DataTableContext.jsx';

export function DataTableAdvCustomRangeFilter({ modes, content, customPill }) {
	const { setCustomPill } = useDataTableContext();

	useEffect(() => {
		modes.forEach((mode) => {
			const rangeKey = `r${mode}`;

			setCustomPill(
				React.cloneElement(customPill, { rangeKey }),
				rangeKey,
			);
		});
	}, [modes, customPill, setCustomPill]);

	return content();
}
