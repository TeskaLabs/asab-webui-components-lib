import React, { useEffect } from 'react';
import { useDataTableContext } from '../../DataTableContext.jsx';

export function DataTableExternalFilter({ id, paramKeys, content: Content, contentProps = {}, badge }) {
	const { getAllParams, registerExternalFilter, unregisterExternalFilter, updateExternalParams, removeExternalParams } = useDataTableContext();

	const params = getAllParams() || {};

	useEffect(() => {
		registerExternalFilter(id, {
			paramKeys,
			badge,
		});

		return () => unregisterExternalFilter(id);
	}, [id, paramKeys, badge, registerExternalFilter, unregisterExternalFilter ]);

	return (
		<Content
			{...contentProps}
			params={params}
			updateExternalParams={updateExternalParams}
			removeExternalParams={(keys = paramKeys) => removeExternalParams(keys)}
		/>
	);
}
