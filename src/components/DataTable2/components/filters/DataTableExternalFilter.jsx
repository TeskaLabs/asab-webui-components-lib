import React, { useEffect, useMemo } from 'react';

import { useDataTableContext } from '../../DataTableContext.jsx';

const EMPTY_PARAM_KEYS = [];

export function DataTableExternalFilter({id, content: Content, contentProps = {}, badge, isActive,     managedParams = EMPTY_PARAM_KEYS }) {
	const {updateSingleValueFilter, registerExternalFilter, unregisterExternalFilter } = useDataTableContext();

	const filter = useMemo(() => ({
		badge,
		isActive,
		managedParams,
	}), [badge, isActive, managedParams]);

	useEffect(() => {
		registerExternalFilter(id, filter);

		return () => {
			unregisterExternalFilter(id);
		};
	}, [id, filter, registerExternalFilter, unregisterExternalFilter]);

	return (
		<Content
			{...contentProps}
			updateSingleValueFilter={updateSingleValueFilter}
		/>
	);
}
