export const TARGET_PATTERNS = [
  { id: 'heart', label: 'Heart' },
  { id: 'tulip', label: 'Tulip' },
  { id: 'rosetta', label: 'Rosetta' },
  { id: 'monks-head', label: 'Monks head' },
  { id: 'swan', label: 'Swan' },
  { id: 'free-pour', label: 'Free pour' },
];

export const GLOSSARY = {
  microfoam: 'Glossy steamed milk with tiny bubbles that can sit on top of espresso.',
  integration: 'Mixing milk into espresso before drawing so the surface becomes a stable canvas.',
  crema: 'The tan foam on espresso that gives latte art contrast.',
  canvas: 'The prepared coffee surface you draw on after the base is mixed.',
  'flow rate': 'How fast milk leaves the pitcher; faster flow spreads, slower flow draws thinner lines.',
  'drop height': 'How far the pitcher spout is from the coffee surface.',
  'pitcher position': 'Where the spout sits over the cup while you draw.',
  'cup tilt': 'Tilting the cup brings the surface closer to the spout for cleaner drawing.',
  'start time': 'The cup fill level when you begin drawing the visible design.',
  contrast: 'How clearly the white milk pattern stands out from the espresso.',
  symmetry: 'How evenly the design sits around the center line of the cup.',
};

export const ISSUES = {
  'milk-texture': {
    id: 'milk-texture',
    title: 'Milk texture needs finer microfoam',
    summary: 'Your next useful lever is milk texture. Aim for glossy paint-like milk before changing the pattern.',
    evidence: ['The design edges suggest the milk may be separating instead of flowing as one glossy layer.'],
    cue: 'Stretch less at the start, then keep a steady whirlpool until the milk looks shiny and wet.',
    terms: ['microfoam'],
  },
  'low-contrast': {
    id: 'low-contrast',
    title: 'The canvas lost contrast',
    summary: 'The pour reads a little washed together, so the fix is to protect contrast while setting the base.',
    evidence: ['The white design does not stand far enough away from the espresso background.'],
    cue: 'Pour higher and thinner while integrating, then lower the spout only when you are ready to draw.',
    terms: ['crema', 'integration', 'contrast', 'canvas'],
  },
  'started-too-late': {
    id: 'started-too-late',
    title: 'The design started too late',
    summary: 'The art is staying narrow because the drawing phase begins after the cup is already too full.',
    evidence: ['The pattern appears narrow and centered instead of spreading across the cup.'],
    cue: 'Start the visible design earlier, while the cup is still tilted and the surface is close to the spout.',
    terms: ['start time', 'cup tilt', 'flow rate'],
  },
  'pitcher-too-high': {
    id: 'pitcher-too-high',
    title: 'The spout is too high while drawing',
    summary: 'The milk is likely sinking under the surface instead of resting on top as clean art.',
    evidence: ['The marks look faint or submerged rather than crisp on the surface.'],
    cue: 'After setting the base, lower the spout until it is almost touching the surface before increasing flow.',
    terms: ['drop height', 'pitcher position'],
  },
  'flow-too-slow': {
    id: 'flow-too-slow',
    title: 'Flow is too slow to spread the shape',
    summary: 'The lines are likely thin because the milk is not moving with enough volume during the drawing phase.',
    evidence: ['The pattern lacks width and the milk trail reads thin.'],
    cue: 'With the cup tilted, lower the spout and pour a little faster for one steady push.',
    terms: ['flow rate', 'cup tilt'],
  },
  'flow-too-fast': {
    id: 'flow-too-fast',
    title: 'Flow is too fast for definition',
    summary: 'The design is becoming blobby because milk is arriving faster than the surface can hold the shape.',
    evidence: ['The design looks heavy in the center and loses clean edges.'],
    cue: 'Slow the push slightly once white appears, then keep your spout low and steady.',
    terms: ['flow rate', 'pitcher position'],
  },
  symmetry: {
    id: 'symmetry',
    title: 'The pour is drifting off center',
    summary: 'The pattern needs a calmer center line before worrying about more complex shapes.',
    evidence: ['The design appears weighted to one side of the cup.'],
    cue: 'Aim the spout at the cup center line and keep your wrist quiet through the pull-through.',
    terms: ['symmetry', 'pitcher position'],
  },
  'pull-through': {
    id: 'pull-through',
    title: 'The pull-through is disrupting the shape',
    summary: 'The finish is cutting through too strongly or too early, so the shape loses its clean ending.',
    evidence: ['The final line appears to drag or split the design.'],
    cue: 'Lift slightly, reduce flow, and pull through once the shape has fully opened.',
    terms: ['flow rate', 'drop height'],
  },
  'photo-quality': {
    id: 'photo-quality',
    title: 'The photo is hard to judge',
    summary: 'The tutor needs a clearer photo before giving a confident latte-art critique.',
    evidence: ['The image quality prevents a reliable read of the milk texture, contrast, and edges.'],
    cue: 'Retake the photo in brighter light, from directly above the cup, with the whole rim visible.',
    terms: ['contrast'],
  },
};

export const DRILLS = {
  heart: {
    title: 'Heart reset drill',
    steps: [
      'Fill the base until the cup is about half full.',
      'Tilt the cup, lower the spout, and push one white circle wide.',
      'Lift slightly and pull through the center once.',
    ],
  },
  tulip: {
    title: 'Three-stack tulip drill',
    steps: [
      'Push one small bulb, pause, then push a second bulb into it.',
      'Add a third smaller bulb while keeping the cup tilted.',
      'Lift and pull through gently to connect the stacks.',
    ],
  },
  rosetta: {
    title: 'Rosetta wiggle-width drill',
    steps: [
      'Start drawing earlier than feels natural.',
      'Keep the spout low and wiggle from the wrist, not the elbow.',
      'Back up slowly, then lift and pull through the center.',
    ],
  },
  'monks-head': {
    title: 'Monks head spread drill',
    steps: [
      'Hold the spout low in the center.',
      'Increase flow until the white circle spreads.',
      'Stop before the cup gets stiff and crowded.',
    ],
  },
  swan: {
    title: 'Swan foundation drill',
    steps: [
      'Pour a small rosetta body first.',
      'Use a slow line for the neck.',
      'Finish with a tiny heart motion for the head.',
    ],
  },
  'free-pour': {
    title: 'Low-spout control drill',
    steps: [
      'Choose one simple shape for the next pour.',
      'Focus only on spout height and steady flow.',
      'Stop after one clean pull-through.',
    ],
  },
};

export function getPatternLabel(patternId) {
  return TARGET_PATTERNS.find((pattern) => pattern.id === patternId)?.label ?? 'Heart';
}

export function getDrill(patternId) {
  return DRILLS[patternId] ?? DRILLS.heart;
}

export function getIssue(issueId) {
  return ISSUES[issueId] ?? ISSUES['started-too-late'];
}

export function glossaryEntries(terms) {
  return terms.map((term) => ({
    term,
    definition: GLOSSARY[term],
  })).filter((entry) => entry.definition);
}
