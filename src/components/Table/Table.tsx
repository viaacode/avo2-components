import type { AvoSearchOrderDirection } from '@viaa/avo2-types';
import clsx from 'clsx';
import {
	Fragment,
	type FunctionComponent,
	type ReactNode,
	useCallback,
	useEffect,
	useState,
} from 'react';
import { isNil } from '../../helpers/is-nil';
import { noop } from '../../helpers/noop';
import type { DefaultProps } from '../../types';
import { handleEnterOrSpace } from '../../utils';
import { Checkbox } from '../Checkbox/Checkbox';
import { Flex } from '../Flex/Flex';
import { Icon } from '../Icon/Icon';
import type { IconNameSchema } from '../Icon/Icon.types';
import { Panel } from '../Panel/Panel';
import { PanelBody } from '../Panel/PanelBody/PanelBody';
import { RadioButton } from '../RadioButton/RadioButton';
import { Spacer } from '../Spacer/Spacer';
import styles from './Table.module.scss';

export type TableColumnSchema = {
	col?:
		| '1'
		| '2'
		| '3'
		| '4'
		| '5'
		| '6'
		| '7'
		| '8'
		| '9'
		| '10'
		| '11'
		| '12'
		| '13'
		| '14'
		| '15';
	id: string;
	label?: string;
	icon?: IconNameSchema;
	tooltip?: string;
	sortable?: boolean;
	dataType?: 'string' | 'dateTime' | 'boolean' | 'number' | 'booleanNullsLast';
};

export interface TablePropsSchema extends DefaultProps {
	align?: boolean;
	children?: ReactNode;
	columns?: TableColumnSchema[];
	data?: any[];
	emptyStateMessage?: string;
	isLoading?: boolean;
	horizontal?: boolean;
	/**
	 * Scroll the columns that don't fit horizontally, instead of letting the table overflow its parent.
	 * Has no effect in combination with `useCards`
	 */
	horizontalScroll?: boolean;
	nowrap?: boolean;
	onColumnClick?: (id: string) => void;
	onRowClick?: (rowData: any) => void;
	renderCell?: (rowData: any, columnId: string, rowIndex: number, columnIndex: number) => ReactNode;
	rowKey?: string | ((rowData: any) => string);
	enableRowFocusOnClick?: boolean;
	sortColumn?: string;
	sortOrder?: AvoSearchOrderDirection;
	striped?: boolean;
	untable?: boolean;
	variant?: 'bordered' | 'invisible' | 'styled';
	showCheckboxes?: boolean;
	showRadioButtons?: boolean;
	useCards?: boolean;
	selectedItemIds?: (string | number)[];
	onSelectionChanged?: (selectedItemIds: (string | number)[]) => void;
	onSelectAll?: () => void;
}

export const Table: FunctionComponent<TablePropsSchema> = ({
	align = true,
	children,
	className,
	columns = [],
	data = [],
	emptyStateMessage,
	isLoading = false,
	horizontal,
	horizontalScroll = false,
	nowrap,
	onColumnClick = noop,
	onRowClick,
	renderCell = () => null,
	rowKey,
	enableRowFocusOnClick = false,
	sortColumn,
	sortOrder = 'asc',
	striped,
	untable,
	variant,
	showCheckboxes = false,
	showRadioButtons = false,
	useCards = false,
	selectedItemIds = [],
	onSelectionChanged = noop,
	onSelectAll = noop,
}) => {
	const [focusedRowId, setFocusedRowId] = useState<string | null>(null);

	const getRowKey = useCallback(
		(rowData: any): string => {
			if (typeof rowKey === 'string') {
				return rowData[rowKey];
			}
			if (isNil(rowKey)) {
				return rowData.id;
			}
			return (rowKey as (rowData: any) => any)(rowData);
		},
		[rowKey]
	);

	useEffect(() => {
		// We have row focus enabled, have a focused row but the data changed and the row is not available anymore
		if (
			enableRowFocusOnClick &&
			focusedRowId &&
			!isLoading &&
			!data.find((item) => getRowKey(item) === focusedRowId)
		) {
			setFocusedRowId(null);
		}
	}, [enableRowFocusOnClick, data, isLoading, focusedRowId, getRowKey]);

	const handleRowClick = (rowData: any) => {
		handleRowFocus(rowData);

		if (onRowClick) {
			onRowClick(rowData);
		}
	};

	const handleRowFocus = (rowData: any) => {
		if (enableRowFocusOnClick) {
			setFocusedRowId(getRowKey(rowData));
		}
	};

	const areAllItemsSelected = () => {
		return selectedItemIds.length >= (data || []).length;
	};

	const isItemSelected = (dataItem: any) =>
		selectedItemIds.find((selectedItemId) => selectedItemId === getRowKey(dataItem));

	const toggleAllItemSelection = () => {
		if (areAllItemsSelected()) {
			onSelectionChanged([]);
		} else {
			onSelectAll();
		}
	};

	const toggleItemSelection = (item: any) => {
		if (isItemSelected(item)) {
			onSelectionChanged(
				selectedItemIds.filter((selectedItemId) => selectedItemId !== getRowKey(item))
			);
		} else {
			onSelectionChanged([...selectedItemIds, getRowKey(item)]);
		}
	};

	const toggleRadioItemSelection = (item: any) => {
		if (isItemSelected(item)) {
			onSelectionChanged([]);
		} else {
			onSelectionChanged([getRowKey(item)]);
		}
	};

	const renderHeading = (heading: TableColumnSchema) => {
		const { id, col, sortable, label, icon, tooltip } = heading;

		const isColumnSorted = sortColumn === id;
		const sortIconProps = {
			name: (isColumnSorted
				? sortOrder === 'asc'
					? 'chevron-up'
					: 'chevron-down'
				: 'chevrons-up-and-down') as IconNameSchema,
			className: isColumnSorted
				? undefined
				: clsx('c-table__header--sortable-icon', styles['c-table__header--sortable-icon']),
		};

		if (!children && !rowKey) {
			console.error(
				'A rowKey param is required when not passing any children to the table component'
			);
		}

		return (
			<th
				key={`table-head-${id}`}
				className={clsx({
					// Normal
					[`o-table-col-${col}`]: col,
					'c-table__header--sortable': sortable,

					// Module
					[styles[`o-table-col-${col}`]]: col,
					[styles['c-table__header--sortable']]: sortable,
				})}
				onClick={() => sortable && onColumnClick(id)}
			>
				{
					<div title={tooltip}>
						<Flex>
							{!!icon && (
								<Spacer margin="right-small">
									<Icon name={icon} />
								</Spacer>
							)}
							{label || null}
							{sortable && (
								<Spacer margin="left-small">
									<Icon {...sortIconProps} />
								</Spacer>
							)}
						</Flex>
					</div>
				}
			</th>
		);
	};

	const renderTableElement = () => (
		<table
			className={clsx(className, {
				// Normal
				'c-table': true,
				'c-table--align-middle': align,
				'c-table--bordered': variant === 'bordered',
				'c-table--invisible': variant === 'invisible',
				'c-table--horizontal': horizontal,
				'c-table--nowrap': nowrap,
				'c-table--striped': striped,
				'c-table--styled': variant === 'styled' || variant === 'bordered',
				'c-table--untable': untable,
				'c-table--with-row-focus': enableRowFocusOnClick,

				// Module
				[styles['c-table']]: true,
				[styles['c-table--align-middle']]: align,
				[styles['c-table--bordered']]: variant === 'bordered',
				[styles['c-table--invisible']]: variant === 'invisible',
				[styles['c-table--horizontal']]: horizontal,
				[styles['c-table--nowrap']]: nowrap,
				[styles['c-table--striped']]: striped,
				[styles['c-table--styled']]: variant === 'styled' || variant === 'bordered',
				[styles['c-table--untable']]: untable,
			})}
		>
			{children ? (
				children
			) : (
				<>
					{columns.length > 0 && (
						<thead>
							<tr>
								{enableRowFocusOnClick && (
									// biome-ignore lint/a11y/noAriaHiddenOnFocusable: this is a hidden first column to show a selection indicator. This should not be visible to screen readers
									<th
										aria-hidden={true}
										className={clsx('c-table__focus-cell', styles['c-table__focus-cell'])}
									>
										&nbsp;
									</th>
								)}
								{showCheckboxes && (
									<th
										className={clsx('c-table__checkbox-column', styles['c-table__checkbox-column'])}
									>
										<Checkbox
											label=""
											checked={areAllItemsSelected()}
											onChange={toggleAllItemSelection}
										/>
									</th>
								)}
								{showRadioButtons && (
									<th
										className={clsx('c-table__checkbox-column', styles['c-table__checkbox-column'])}
									/>
								)}
								{columns.map(renderHeading)}
							</tr>
						</thead>
					)}
					{data.length > 0 && rowKey && (
						<tbody>
							{data.map((rowData, rowIndex) => (
								<tr
									key={`table-row-${getRowKey(rowData)}`}
									className={clsx(className, {
										'u-clickable': !!onRowClick,
									})}
									onClick={() => handleRowClick(rowData)}
								>
									{enableRowFocusOnClick && (
										<td
											className={clsx('c-table__focus-cell', styles['c-table__focus-cell'], {
												'c-table__focus-cell--active': getRowKey(rowData) === focusedRowId,
											})}
										>
											<button
												type="button"
												className={clsx(
													'c-table__focus-cell-button',
													styles['c-table__focus-cell-button']
												)}
												onClick={(e) => {
													e.stopPropagation();
													handleRowClick(rowData);
												}}
												onFocus={() => handleRowFocus(rowData)}
												aria-label="Focus row"
											>
												&nbsp;
											</button>
										</td>
									)}
									{showCheckboxes && (
										<td
											className={clsx(
												'u-clickable',
												'c-table__checkbox-column',
												styles['c-table__checkbox-column']
											)}
											onClick={() => toggleItemSelection(rowData)}
											onKeyUp={handleEnterOrSpace(() => toggleItemSelection(rowData))}
											onFocus={() => handleRowFocus(rowData)}
										>
											<Checkbox
												label=""
												checked={
													!!selectedItemIds.find(
														(selectedItemId) => selectedItemId === getRowKey(rowData)
													)
												}
											/>
										</td>
									)}
									{showRadioButtons && (
										<td
											className={clsx(
												'u-clickable',
												'c-table__checkbox-column',
												styles['c-table__checkbox-column']
											)}
											onClick={() => toggleRadioItemSelection(rowData)}
											onKeyUp={handleEnterOrSpace(() => toggleRadioItemSelection(rowData))}
											onFocus={() => handleRowFocus(rowData)}
										>
											<RadioButton
												label=""
												name={getRowKey(rowData)}
												value={getRowKey(rowData)}
												checked={
													!!selectedItemIds.find(
														(selectedItemId) => selectedItemId === getRowKey(rowData)
													)
												}
											/>
										</td>
									)}
									{columns
										.map((col) => col.id)
										.map((columnId, columnIndex) => (
											<td key={columnId}>{renderCell(rowData, columnId, rowIndex, columnIndex)}</td>
										))}
								</tr>
							))}
						</tbody>
					)}
				</>
			)}
		</table>
	);

	const renderTable = () => (
		<>
			{horizontalScroll ? (
				<div className={clsx('c-table__scroll-container', styles['c-table__scroll-container'])}>
					{renderTableElement()}
				</div>
			) : (
				renderTableElement()
			)}
			{!children && !data.length && emptyStateMessage && (
				<Spacer margin={['left-small', 'top']}>{emptyStateMessage}</Spacer>
			)}
		</>
	);

	const renderCards = () => {
		if (!data || !rowKey) {
			return null;
		}
		return (
			<>
				{(data || []).map((rowData, rowIndex) => (
					// biome-ignore lint/a11y/noStaticElementInteractions: TODO fix
					<div
						key={`table-card-${getRowKey(rowData)}`}
						className={clsx(className, 'c-table__card', styles['c-table__card'], {
							'u-clickable': !!onRowClick || showCheckboxes,
						})}
						onClick={() => handleRowClick(rowData)}
						onKeyUp={handleEnterOrSpace(() => handleRowClick(rowData))}
					>
						<Spacer margin="bottom">
							<Panel>
								<PanelBody>
									{columns
										.map((col) => col.id)
										.map((columnId, columnIndex) => (
											<Fragment key={columnId}>
												{renderCell(rowData, columnId, rowIndex, columnIndex)}
											</Fragment>
										))}
								</PanelBody>
							</Panel>
						</Spacer>
					</div>
				))}
			</>
		);
	};

	return useCards ? renderCards() : renderTable();
};
