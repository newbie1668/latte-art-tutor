export function calculateProgress(pours, now = new Date().toISOString()) {
  const practiceDates = new Set(pours.map((pour) => dateKey(pour.createdAt)));

  return {
    totalPours: pours.length,
    practiceDays: practiceDates.size,
    currentStreak: calculateCurrentStreak(practiceDates, now),
    recurringIssues: summarizeRecurringIssues(pours),
  };
}

function calculateCurrentStreak(practiceDates, now) {
  let cursor = dateKey(now);
  let streak = 0;

  while (practiceDates.has(cursor)) {
    streak += 1;
    cursor = previousDateKey(cursor);
  }

  return streak;
}

function summarizeRecurringIssues(pours) {
  const counts = new Map();

  for (const pour of pours) {
    const issue = pour.diagnosis?.primaryIssue;
    if (!issue?.id) {
      continue;
    }

    const current = counts.get(issue.id) ?? {
      id: issue.id,
      title: issue.title,
      count: 0,
    };
    current.count += 1;
    counts.set(issue.id, current);
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
    .slice(0, 3);
}

function dateKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function previousDateKey(value) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}
