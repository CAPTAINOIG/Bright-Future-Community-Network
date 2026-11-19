import { useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { Avatar, Button, Empty, Input, Select, Spin, Tooltip } from 'antd';
import { Toaster, toast } from 'sonner';
import {
  CalendarCheck as CalendarCheckIcon,
  CalendarX as CalendarXIcon,
  Percent as PercentIcon,
  Users as UsersIcon,
} from 'lucide-react';
import { Drawer } from '../../../components/ui';
import SimpleTable from '../../../components/admin/SimpleTable';
import { PageIntro, StatCard, pillClass } from '../components/AdminUI';
import { useGetPrograms } from '../../../api/program';
import {
  useGetProgrammeAttendance,
  useGetRegistrationAttendanceHistory,
  useMarkProgrammeAttendance,
} from '../../../api/programmeRegistration';
import { formatRegistrationDate, formatRegistrationDateTime } from '../../../utils/programmeRegistration';

const toAttendanceArray = (response) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  const payload = response.data ?? response;
  if (Array.isArray(payload)) return payload;
  return payload?.attendance ?? payload?.registrations ?? payload?.participants ?? payload?.records ?? [];
};

const AttendanceHistory = ({ registration }) => {
  const { data, isPending } = useGetRegistrationAttendanceHistory(registration?._id);
  const history = toAttendanceArray(data);

  if (isPending) {
    return (
      <div className="flex justify-center py-12">
        <Spin />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={<span className="text-sm text-gray-500">No attendance history recorded yet.</span>}
      />
    );
  }

  return (
    <ol className="relative m-0 list-none space-y-4 p-0 ps-6">
      <span className="absolute left-[7px] top-2 bottom-2 w-px bg-gray-200" aria-hidden="true" />
      {history.map((entry, index) => (
        <li key={entry?._id ?? index} className="relative">
          <span
            className={`absolute -left-6 top-1 grid h-4 w-4 place-items-center rounded-full ring-4 ring-white ${
              entry?.status === 'Present' ? 'bg-primary-600' : 'bg-red-500'
            }`}
            aria-hidden="true"
          />
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={pillClass(entry?.status === 'Present' ? 'success' : 'danger')}>
                {entry?.status || 'Absent'}
              </span>
              <span className="text-xs text-gray-500">
                {formatRegistrationDateTime(entry?.attendanceDate ?? entry?.createdAt)}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-2 text-[13px] text-gray-600 sm:grid-cols-2">
              <div>
                <dt className="m-0 text-xs uppercase tracking-wide text-gray-400">Check-in time</dt>
                <dd className="m-0">{entry?.checkInTime || '—'}</dd>
              </div>
              <div>
                <dt className="m-0 text-xs uppercase tracking-wide text-gray-400">Marked by</dt>
                <dd className="m-0">{entry?.markedBy || '—'}</dd>
              </div>
            </dl>
            {entry?.remarks && (
              <p className="mb-0 mt-3 text-[13px] leading-relaxed text-gray-700">{entry.remarks}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
};

const ProgrammeAttendance = () => {
  const [programmeId, setProgrammeId] = useState(undefined);
  const [search, setSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('All');
  const [historyTarget, setHistoryTarget] = useState(null);

  const { data: programmesResponse } = useGetPrograms({ page: 1, limit: 100 });
  const programmes = programmesResponse?.data?.programmes ?? [];

  const { data: attendanceResponse, isPending, isError, refetch, isFetching } = useGetProgrammeAttendance(programmeId);
  const { mutateAsync: markAttendance, isPending: isMarking } = useMarkProgrammeAttendance();

  const participants = useMemo(() => toAttendanceArray(attendanceResponse), [attendanceResponse]);

  const selectedProgramme = programmes.find((p) => p._id === programmeId) || null;

  const approvedParticipants = useMemo(
    () => participants.filter((p) => (p?.status ?? p?.attendanceStatus) !== 'NotRegistered'),
    [participants],
  );

  const stats = useMemo(() => {
    const total = approvedParticipants.length;
    const present = approvedParticipants.filter((p) => (p?.attendanceStatus ?? p?.status) === 'Present').length;
    const absent = approvedParticipants.filter((p) => (p?.attendanceStatus ?? p?.status) === 'Absent').length;
    const unmarked = Math.max(0, total - present - absent);
    const rate = total === 0 ? 0 : Math.round((present / total) * 100);
    return { total, present, absent, unmarked, rate };
  }, [approvedParticipants]);

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();
    return approvedParticipants.filter((participant) => {
      const status = participant?.attendanceStatus ?? participant?.status ?? 'Not marked';
      if (attendanceFilter === 'Present' && status !== 'Present') return false;
      if (attendanceFilter === 'Absent' && status !== 'Absent') return false;
      if (attendanceFilter === 'Unmarked' && (status === 'Present' || status === 'Absent')) return false;
      if (!term) return true;
      return [participant?.fullName, participant?.email, participant?.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [approvedParticipants, search, attendanceFilter]);

  const handleMark = async (participant, status) => {
    const registrationId = participant?.registrationId ?? participant?._id;
    if (!programmeId || !registrationId) return;
    try {
      await markAttendance({ programmeId, registrationId, status });
      toast.success(`${participant?.fullName || 'Participant'} marked ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update attendance.');
    }
  };

  const attendancePill = (status) => {
    const tone = status === 'Present' ? 'success' : status === 'Absent' ? 'danger' : 'neutral';
    return <span className={pillClass(tone)}>{status || 'Not marked'}</span>;
  };

  const tableColumns = [
    {
      accessorKey: 'fullName',
      header: 'Participant',
      cell: (info) => {
        const p = info.row?.original;
        const name = p?.fullName || 'Unnamed participant';
        const initials = name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <Avatar size={36} className="!bg-primary-50 !text-xs !font-semibold !text-primary-700">
              {initials}
            </Avatar>
            <div className="min-w-0">
              <p className="m-0 font-semibold text-gray-900">{name}</p>
              <p className="m-0 mt-0.5 max-w-[220px] truncate text-xs text-gray-500">{p?.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: (info) => <span className="text-[13px] tabular-nums text-gray-700">{info.row?.original?.phone || '—'}</span>,
    },
    {
      accessorKey: 'attendanceStatus',
      header: 'Attendance',
      cell: (info) => attendancePill(info.row?.original?.attendanceStatus ?? info.row?.original?.status),
    },
    {
      accessorKey: 'checkInTime',
      header: 'Check-in',
      cell: (info) => {
        const value = info.row?.original?.checkInTime;
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-gray-700">
            {value ? <><ClockIcon className="h-3.5 w-3.5 text-gray-400" />{value}</> : '—'}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Mark attendance',
      cell: (info) => {
        const participant = info.row?.original;
        return (
          <div className="flex items-center gap-0.5">
            <Tooltip title="Mark present">
              <Button
                type="text"
                size="small"
                aria-label="Mark present"
                disabled={isMarking}
                icon={<CheckCircleIcon className="h-4 w-4 text-primary-600" />}
                onClick={() => handleMark(participant, 'Present')}
              />
            </Tooltip>
            <Tooltip title="Mark absent">
              <Button
                type="text"
                size="small"
                danger
                aria-label="Mark absent"
                disabled={isMarking}
                icon={<XCircleIcon className="h-4 w-4" />}
                onClick={() => handleMark(participant, 'Absent')}
              />
            </Tooltip>
            <Tooltip title="View attendance history">
              <Button
                type="text"
                size="small"
                aria-label="View attendance history"
                icon={<ClockIcon className="h-4 w-4" />}
                onClick={() => setHistoryTarget(participant)}
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      <PageIntro
        title="Programme attendance"
        description="Mark and review attendance for approved programme participants"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="large"
              icon={<QrCodeIcon className="h-[18px] w-[18px]" />}
              disabled
              title="QR check-in will be available in a future update"
            >
              QR check-in
            </Button>
            <Button
              size="large"
              icon={<ArrowPathIcon className="h-[18px] w-[18px]" />}
              loading={isFetching}
              disabled={!programmeId}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl border border-gray-200 bg-white p-4 md:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Select
            size="large"
            value={programmeId}
            onChange={(value) => setProgrammeId(value)}
            className="min-w-72"
            placeholder="Select a programme"
            showSearch={{ optionFilterProp: 'label' }}
            aria-label="Programmes"
            options={programmes.map((p) => ({ value: p._id, label: p.title }))}
          />
          <Input
            allowClear
            size="large"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search approved participants..."
            prefix={<MagnifyingGlassIcon className="h-[18px] w-[18px] text-gray-400" />}
            className="min-w-0 flex-1"
            disabled={!programmeId}
          />
          <Select
            size="large"
            value={attendanceFilter}
            onChange={setAttendanceFilter}
            className="min-w-44"
            aria-label="Attendance status"
            disabled={!programmeId}
            options={[
              { value: 'All', label: 'All attendance' },
              { value: 'Present', label: 'Present only' },
              { value: 'Absent', label: 'Absent only' },
              { value: 'Unmarked', label: 'Not marked' },
            ]}
          />
        </div>
        {selectedProgramme && (
          <p className="mb-0 mt-3 text-[13px] text-gray-500">
            {selectedProgramme.title} · {formatRegistrationDate(selectedProgramme.startDate)} —{' '}
            {formatRegistrationDate(selectedProgramme.endDate)} · {selectedProgramme.location}
          </p>
        )}
      </motion.div>

      {!programmeId ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-primary-50 text-primary-600">
            <CalendarCheckIcon size={26} />
          </span>
          <h3 className="m-0 text-base font-semibold text-gray-900">Select a programme to begin</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Choose a programme above to load its approved participants and mark their attendance.
          </p>
        </div>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
          >
            <StatCard label="Approved participants" value={stats.total.toLocaleString()} icon={UsersIcon} />
            <StatCard label="Present" value={stats.present.toLocaleString()} icon={CalendarCheckIcon} />
            <StatCard label="Absent" value={stats.absent.toLocaleString()} icon={CalendarXIcon} tone="danger" />
            <StatCard label="Not marked" value={stats.unmarked.toLocaleString()} icon={ClockIcon} tone="accent" />
            <StatCard label="Attendance rate" value={`${stats.rate}%`} icon={PercentIcon} tone={stats.rate >= 50 ? 'primary' : 'accent'} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
            {isError ? (
              <p className="m-0 rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700" role="alert">
                Attendance could not be loaded. Check that the attendance endpoint is available.
              </p>
            ) : (
              <SimpleTable
                data={filteredParticipants}
                columns={tableColumns}
                loading={isPending}
                keyField="registrationId"
                emptyTitle="No approved participants"
                emptyDescription="Approved participants for this programme will appear here for attendance marking."
              />
            )}
          </motion.div>
        </>
      )}

      <Drawer
        isOpen={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Attendance history</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {historyTarget?.fullName || 'Participant'}
            </p>
          </div>
        }
        position="right"
        width={520}
      >
        {historyTarget && <AttendanceHistory registration={historyTarget} />}
      </Drawer>
    </div>
  );
}

export default ProgrammeAttendance;