import React, { useEffect, useMemo } from 'react';

import { useDataTableContext } from '../../DataTableContext.jsx';

const EMPTY_PARAM_KEYS = [];

export function DataTableExternalFilter({ id, content: Content, contentProps = {}, badge, paramKeys = EMPTY_PARAM_KEYS }) {
	const {updateSingleValueFilter, registerExternalFilter, unregisterExternalFilter } = useDataTableContext();

	const filter = useMemo(() => ({
		badge,
		paramKeys
	}), [badge, paramKeys]);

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
