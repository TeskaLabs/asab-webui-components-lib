import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
	Table,
	CardBody, CardHeader, CardFooter,
	Dropdown, DropdownToggle, DropdownItem, DropdownMenu,
	Badge
} from 'reactstrap';

import { usePubSub } from '../Context/PubSubContext';
import { DataTableContextProvider, useDataTableContext } from './DataTableContext.jsx';
import { computeBaseRowLimit } from './components/utils/updateTableLimit.jsx';

import './DataTable2.scss';

const DEFAULT_LIMIT_VALUES = [10, 20, 50, 100];

// Wrapper for datatable context
export function DataTableCard2({
	columns,
	loader,
	loaderParams,
	header,
	className,
	rowHeight = 38,
	disableParams = undefined,
	hideFooter = false,
	rowStyle,
	limitValues = DEFAULT_LIMIT_VALUES,
	initialParams = null,
}) {
	return (
		<DataTableContextProvider disableParams={disableParams} initialParams={initialParams}>
			<DataTableCardContent
				columns={columns}
				loader={loader}
				loaderParams={loaderParams}
				header={header}
				className={className}
				rowHeight={rowHeight}
				rowStyle={rowStyle}
				hideFooter={hideFooter}
				limitValues={limitValues}
			/>
		</DataTableContextProvider>
	);
}

function DataTableCardContent({ columns, loader, loaderParams, header, className, rowHeight, rowStyle, hideFooter, limitValues }) {
	// Getting application object and PubSub subscription
	const { app, subscribe } = usePubSub();
	const { watchParams, getParam, serializeParams, initializeTableParams, resetParams } = useDataTableContext();

	const [ rows, setRows ] = useState([]);
	const [ count, setCount ] = useState(0);
	const [ isLoading, setLoading ] = useState(true);

	const cardRef = useRef(null);
	const timeoutRef = useRef(null);

	const { t } = useTranslation();

	const loadRows = async ({ transparentReload = undefined } = {}) => {
		if (getParam('i') == 0) {
			setLoading(false);
			return;
		}
		// Display loading placeholders when transparent reload is undefined
		if (!transparentReload) {
			setLoading(true);
		}

		const params = serializeParams();
		try {
			/*
				For simple DataTable cases - return { count, rows } from loader;
				For Websocket or advanced cases - use state hook for setRows(data.rows) and setCount(data.count) in loader;
			*/
			const ret = await loader({ params, loaderParams, setRows, setCount });
			if (ret != undefined) {
				const { count, rows } = ret;
				// Validation on rows type. If not an array, it will fallback to the defaults.
				if (!Array.isArray(rows)) {
					setRows([]);
					setCount(0);
					app.addAlert('danger', t('General|Failed to load rows to the data table. Rows are of unsupported type {{type}}.', { type: typeof rows }));
					return;
				}
				setRows(rows);
				setCount(count);
			}
		}
		catch (e) {
			app.addAlertFromException(e, t('General|Failed to load rows to the data table'));
			setRows([]);
			setCount(0);
		}
		finally {
			setLoading(false);
			calculateAndSetColumnWidths();
		}
	}

	// Load rows on search params change
	useEffect(() => {
		// Load rows on every parameter change when limit is bigger than 0
		if (getParam('i') > 0) {
			// Load rows when filter is undefined or empty string
			if ((getParam('f') == undefined) || (getParam('f') == '')) {
				// Clear the timeout if filter value is empty to avoid race condition
				if (timeoutRef.current !== null) {
					clearTimeout(timeoutRef.current);
					timeoutRef.current = null;
				}
				loadRows();
			}
			/*
				Load rows with timeout on cases where filter is not undefined
				and it's not an empty string. It avoids triggering requests to service
				on every filter change and thus overloading the service.
			*/
			if ((getParam('f') != '') && (getParam('f') != undefined)) {
				if (timeoutRef.current !== null) {
					clearTimeout(timeoutRef.current);
				}
				timeoutRef.current = setTimeout(() => {
					timeoutRef.current = null;
					loadRows();
				}, 500);
			}
		} else if (cardRef.current?.parentElement) {
			/*
				Compute the table limit when i is missing.
				This happens on initial table setup and after resetting parameters.
				InitialParams are applied in the same update when no user parameters exist.
			*/
			const height = cardRef.current.parentElement.getBoundingClientRect().height;
			initializeTableParams(computeBaseRowLimit(height, rowHeight));
		}

		/*
			Subscription to Application.reload! message.
			DataTable will be reloaded for particular search params
			when the `Application.reload!` message will be published
			in any of the parent/children components
		*/
		const subscription = subscribe('Application.reload!', (message) => {
			// Reset action: discard current params and restore initialParams defaults
			if (message?.action === 'resetFilters') {
				resetParams();
				return;
			}

			/*
				TODO: use message passed from the published event to distinguish between tables
				if there is more than 1 on the screen
			*/
			if (message?.mode === 'transparent') {
				// Use transparent reloading
				loadRows({transparentReload: true});
			} else {
				loadRows();
			}
		});
		// Clean up subscription on component unmount / params change
		return () => {
			subscription();
		};
		// TODO: .catch(console.error);
	}, [watchParams, loaderParams]);

	// Calculate and set new column widths
	const calculateAndSetColumnWidths = () => {
		if (cardRef.current != null) {
			const columns = cardRef.current.querySelectorAll('th');
			const newWidth = {};
			columns.forEach(column => {
				const { id, offsetWidth } = column;
				newWidth[id] = offsetWidth;
				if (newWidth.hasOwnProperty(id)) {
					column.style.width = `${newWidth[id]}px`;
				}
			});
		}
	};

	return (
		<div className={`card ${className || ''}`} ref={cardRef}>
			<CardHeader className='card-header-flex'>
				{header}
			</CardHeader>
			<CardBody className='datatable2-card-body'>
				<DataTableCardPill2 isLoading={isLoading} rowHeight={rowHeight}/>
				{isLoading
					? <DataTable2
						loading
						columns={columns}
						rows={Array(getParam('i') ? getParam('i') : 10).fill({})} // Simulate rows
						limit={getParam('i')}
						rowHeight={rowHeight}
						rowStyle={rowStyle}
					/>
					: <DataTable2
						columns={columns}
						rows={rows}
						limit={getParam('i')}
						rowHeight={rowHeight}
						rowStyle={rowStyle}
					/>
				}
			</CardBody>
			{!hideFooter &&
			<DataTableCardFooter2
				page={getParam('p')}
				limit={getParam('i')}
				count={count}
				rows={rows}
				isLoading={isLoading}
				limitValues={limitValues}
			/>}
		</div>
	);
}

export function DataTableCardFooter2({ page, limit, count, rows, isLoading, limitValues = DEFAULT_LIMIT_VALUES }) {
	const { setParams } = useDataTableContext();
	const { t } = useTranslation();
	const [ isLimitDropDownOpen, setLimitDropDownOpen ] = useState(false);

	const nextPage = () => {
		if ((count == undefined) && (limit === rows.length)) {
			setParams({p: page + 1});
			return;
		}

		if (page < Math.ceil(count / limit)) {
			setParams({p: page + 1});
		}
	};

	const prevPage = () => {
		if (page > 1) {
			setParams({p: page - 1});
		}
	}

	const setLimitValue = (value) => {
		setParams({p: 1, i: value});
	}

	return (
		<CardFooter className='card-footer-flex'>
			<div className='border-end flex-fill'>
				{(count != undefined) &&
					`${1 + (page - 1) * limit} - ${Math.min(limit + (page - 1) * limit, count)} ${t('General|of')} ${count} ${t('General|item(s)')}`
				}
			</div>
			<div className='border-end'>
				{`${t('General|Page')}: ${page}`}
				{(count != undefined) &&
					` ${t('General|of')} ${Math.ceil(count / limit)} ${t('General|page(s)')}`
				}
			</div>

			<div className='pe-0'>
				{t('General|Items per page')}:
			</div>
			<Dropdown
				className='border-end'
				toggle={() => setLimitDropDownOpen(!isLimitDropDownOpen)}
				isOpen={isLimitDropDownOpen}
				direction='up'
			>
				<DropdownToggle outline caret>
					{!isNaN(limit) ? limit : 0}
				</DropdownToggle>
				<DropdownMenu>
					{
						limitValues.map((value, idx) => <DropdownItem onClick={() => setLimitValue(value)} key={idx}>{value}</DropdownItem>)
					}
				</DropdownMenu>
			</Dropdown>
			<button disabled={isLoading} type='button' className='btn btn-outline-secondary' onClick={prevPage}>
				<i className='bi bi-chevron-double-left' />
			</button>
			<button disabled={isLoading} type='button' className='btn btn-outline-secondary' onClick={nextPage}>
				<i className='bi bi-chevron-double-right' />
			</button>
		</CardFooter>
	);
}


export function DataTable2({ columns, rows, limit, loading, rowHeight, rowStyle }) {
	return (
		<Table className='datatable2 placeholder-glow'>
			<colgroup>
				{columns.map((column, idx) => (
					<col key={idx} style={column?.colStyle} />
				))}
			</colgroup>

			<thead>
				<tr>
					{columns.map((column, idx) => (
						<th key={idx} style={column?.thStyle} className='pt-0' id={`datatable-column-${idx}`}>
							{column?.sort ?
								<DataTableSort2
									title={column?.title}
									field={column.sort}
									sortDirection={column?.sortDirection}
								/>
							: column?.title}
						</th>

					))}
				</tr>
			</thead>

			<tbody>
				{rows.map((row, ridx) => (
					<tr key={ridx} style={{ ...rowStyle ? rowStyle(row) : {}, height: rowHeight }}>
						{loading
						? <td colSpan={columns.length}>
							<span className='placeholder w-100 bg-secondary'></span>
						</td>
						: columns.map((column, cidx) =>
							<td key={cidx} style={column?.tdStyle}>
								{(column?.render != undefined)
								? column.render({row, column, ridx})
								: <span className='placeholder w-100 bg-secondary' title='Missing render method'></span>
								}
							</td>
						)}
					</tr>
				))}
			</tbody>

			{(limit - rows.length > 0) && <tfoot /* This is rendering of the empty rows to make height of table fixed */>
				{Array(limit - rows.length).fill(0).map((_, ridx) => (
					<tr key={'e'+ridx} style={{ height: rowHeight }}>
						<td colSpan={columns.length}>&nbsp;</td>
					</tr>
				))}
			</tfoot>}
		</Table>
	);

}

// Renders filter pills based on data table filter params
function DataTableCardPill2({ isLoading, rowHeight }) {
	const { getParam, watchParams, getAllParams, removeMultiPill, removeSinglePill } = useDataTableContext();

	const displayPillArea = useMemo(() => {
		const params = getAllParams();

		return Boolean(params && Object.keys(params).some(key => key.startsWith('a') || key.startsWith('r')));
	}, [watchParams]);

	const params = getAllParams() || {};

	// Collects filter parameters to render pills, grouping range boundaries into a single item
	const badgeItems = Object.keys(params).reduce((items, paramKey) => {
		// Ignore parameters that are not advanced filters (a) or range filters (r)
		if (!paramKey.startsWith('a') && !paramKey.startsWith('r')) {
			return items;
		}

		// Group range parameters by their prefix (e.g. r_c.tsc and r_c.tec become r_c). Keep the original parameter key for advanced filters
		const key = paramKey.startsWith('r')
			? paramKey.split('.')[0]
			: paramKey;

		// Add the filter only once to avoid rendering duplicate pills for range boundaries
		if (!items.some(item => item.key === key)) {
			items.push({ key, paramKey });
		}

		// Return the collected filter items for the next iteration
		return items;
	}, []);

	return (
		displayPillArea &&
			<div className='datatable-cardpill-area' style={{ minHeight: rowHeight }}>
				{badgeItems.map(({ key, paramKey }) => {
					if (key.startsWith('a')) {
						const value = getParam(paramKey, { splitBy: ',' });
						return Array.isArray(value) && value.length > 1
							? value.map(val => (
								<span
									key={`${paramKey}-${val}`}
									className='datatable-cardpill mx-1'
								>
									<DataTableBadge
										item={paramKey}
										value={val}
										isLoading={isLoading}
										onRemove={() => removeMultiPill(paramKey, val)}
									/>
								</span>
							))
							:
								<span
									key={paramKey}
									className='datatable-cardpill mx-1'
								>
									<DataTableBadge
										item={paramKey}
										value={value}
										isLoading={isLoading}
										onRemove={() => removeSinglePill(paramKey)}
									/>
								</span>
					}

					if (key.startsWith('r')) {
						return (
							<span
								key={key}
								className='datatable-cardpill mx-1'
							>
								<DataTableBadge
									item={key}
									value={getParam(paramKey)}
									isLoading={isLoading}
								/>
							</span>
						);
					}

					return null;
				})}
			</div>
	);
}

// Render a filter badge with custom or default content
function DataTableBadge({ item, value, isLoading, onRemove }) {
	const { getFilterFieldLabel, getNormalizedFieldItems, getCustomPill } = useDataTableContext();
	const { t } = useTranslation();

	/*
		Resolves the logical filter key used to retrieve a custom pill or filter label.
		Range parameters (e.g. r_c.tsc and r_c.tec) share the same key (r_c),
		while advanced filter keys have their leading 'a' prefix removed.
	*/
	const fieldKey = item.startsWith('r') ? item.split('.')[0] : item.substring(1);

	// Get custom pill
	const CustomBadge = getCustomPill(fieldKey);

	if (CustomBadge) {
		return React.cloneElement(CustomBadge, { isLoading });
	}

	const normalizedFieldItems = getNormalizedFieldItems(fieldKey);

	let displayValue = Array.isArray(value) ? value[0] : value;

	if (normalizedFieldItems) {
		const matchingItem = normalizedFieldItems.find(item => item.value === displayValue);
		if (matchingItem) {
			displayValue = matchingItem.label;
		}
	}

	return (
		<Badge pill color='primary'>
			{`${getFilterFieldLabel(fieldKey)}: ${displayValue}`}
			{isLoading ?
				<i
					className='bi bi-x ps-1'
					title={t('General|Remove')}
				/>
			:
				<i
					className='bi bi-x ps-1 datatable-cardpill-icon'
					title={t('General|Remove')}
					onClick={onRemove}
				/>
			}
		</Badge>
	);
}

// Inner sorting function
function DataTableSort2({title, field, sortDirection}) {
	const { onTriggerSort, getParam } = useDataTableContext();
	const { t } = useTranslation();

	// Get the current sorting direction for this field from URL/search params (e.g. 'a' or 'd')
	const currentSort = getParam(`s${field}`);

	// Determine what the start sorting direction should be after click
	const getInitialSortDirection = () => {
		if (sortDirection && !currentSort) {
			// If there is a SortDirection and the field is not sorted yet, we use SortDirection
			return sortDirection;
		}

		// Otherwise standard behavior (sorted in ascending order)
		return 'a';
	};

	return (
		currentSort ?
			(currentSort === 'd') ?
				<span className='sort-span-wrapper' onClick={(e) => onTriggerSort(e, field, 'a')}>
					{title}
					<i
						title={`${t('General|Sort ascend')}. ${t('General|Shift + left mouse click to remove from sorting')}`}
						className='bi bi-sort-up sort-icon-active ms-2'
					/>
				</span>
			:
				<span className='sort-span-wrapper' onClick={(e) => onTriggerSort(e, field, 'd')}>
					{title}
					<i
						title={`${t('General|Sort descend')}. ${t('General|Shift + left mouse click to remove from sorting')}`}
						className='bi bi-sort-down-alt sort-icon-active ms-2'
					/>
				</span>
		:
			<span className='sort-span-wrapper' onClick={(e) => onTriggerSort(e, field, getInitialSortDirection())}>
				{title}
				<i
					title={t('General|Shift + left mouse click for advanced sorting')}
					className='bi bi-arrow-down-up ms-2'
				/>
			</span>
	);
}
