export function createCritiqueFeedLayout(pours = []) {
  const orderedPours = Array.isArray(pours) ? pours : [];

  return {
    heroPour: orderedPours[0] ?? null,
    previousPours: orderedPours.slice(1),
    logPours: orderedPours,
  };
}
