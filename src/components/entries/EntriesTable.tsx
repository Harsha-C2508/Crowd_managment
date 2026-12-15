import { DataTable } from 'mantine-datatable';
import { Text, Avatar, Group } from '@mantine/core';
import type { EntryExitRecord } from '../../types';
import { formatTime12, localToTime12 } from '../../utils/date';

interface Props {
  records: EntryExitRecord[];
  loading: boolean;
  page: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function EntriesTable({
  records, loading, page, totalRecords, pageSize, onPageChange,
}: Props) {
  return (
    <DataTable
      withTableBorder
      borderRadius="md"
      striped
      highlightOnHover
      minHeight={200}
      fetching={loading}
      records={records}
      idAccessor={(r) => `${r.personId}-${r.entryUtc}`}
      page={page}
      recordsPerPage={pageSize}
      totalRecords={totalRecords}
      onPageChange={onPageChange}
      paginationActiveBackgroundColor="#009490"  // matches the brand teal
      paginationSize="sm"
      columns={[
        {
          accessor: 'personName',
          title: 'Name',
          width: '30%',
          render: (r) => (
            <Group gap="sm" wrap="nowrap">
              <Avatar size={32} radius="xl" color="teal">
                {r.personName?.charAt(0).toUpperCase()}
              </Avatar>
              <Text size="sm" fw={500}>{r.personName}</Text>
            </Group>
          ),
        },
        {
          accessor: 'gender',
          title: 'Gender',
          width: '20%',
          render: (r) => (
            <Text size="sm" fw={500} tt="capitalize">{r.gender}</Text>
          ),
        },
        {
          accessor: 'entryLocal',
          title: 'Entry',
          width: '20%',
          render: (r) => r.entryLocal ? localToTime12(r.entryLocal) : formatTime12(r.entryUtc),
        },
        {
          accessor: 'exitLocal',
          title: 'Exit',
          width: '20%',
          textAlign: 'center',
          render: (r) => r.exitLocal ? localToTime12(r.exitLocal) : (r.exitUtc ? formatTime12(r.exitUtc) : '--'),
        },
        {
          accessor: 'dwellMinutes',
          title: 'Dwell Time',
          width: '20%',
          textAlign: 'center',
          render: (r) => r.dwellMinutes != null ? r.dwellMinutes.toFixed(1) : '--',
        },
      ]}
      noRecordsText="No records found for this range."
    />
  );
}
