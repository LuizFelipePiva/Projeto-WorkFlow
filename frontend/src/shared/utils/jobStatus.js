const parseLocalDate = (value) => {
  if (value == null || value === "") return null;

  const match = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }

  return date;
};

export const getJobStatus = (job, now = new Date()) => {
  const isCompleted = Number(job?.flag_status) === 1;
  const deadline = parseLocalDate(job?.data_final);
  const hasDeadline = job?.data_final != null && job.data_final !== "";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const hasValidDeadline = deadline !== null;

  const isExpired =
    !isCompleted && hasDeadline && hasValidDeadline && deadline < today;
  const isInProgress =
    !isCompleted && (!hasDeadline || (hasValidDeadline && deadline >= today));

  return { isCompleted, isExpired, isInProgress };
};
