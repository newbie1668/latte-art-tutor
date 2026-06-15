export function getPracticeFocus(pours) {
  const latestDiagnosedPour = [...pours]
    .filter((pour) => pour?.diagnosis)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  if (!latestDiagnosedPour) {
    return null;
  }

  return {
    pourId: latestDiagnosedPour.id,
    issueTitle: latestDiagnosedPour.diagnosis.primaryIssue.title,
    correctionCue: latestDiagnosedPour.diagnosis.correctionCue,
    nextDrillTitle: latestDiagnosedPour.diagnosis.nextDrill.title,
    createdAt: latestDiagnosedPour.createdAt,
  };
}
