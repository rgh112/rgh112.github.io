export const figures = {
  paths: {
    description: 'From the same starting point, edit A keeps a route to the goal. Edit B leads to a dead end within the remaining edit budget.',
    prompt: 'Compare two possible edits',
    note: 'Illustrative paths under a fixed edit budget.',
    options: [
      { id: 'good', label: 'Preserve a path', text: 'After edit A, one sequence of allowed edits still reaches the goal. The state remains recoverable.' },
      { id: 'bad', label: 'Take the dead end', text: 'Edit B follows the rules, but every remaining route falls short of the goal. Recoverability is lost.' },
    ],
  },
  learning: {
    description: 'Example checkpoints A, B and C all score zero out of four on exact match. Their mean target-token log probabilities rise from −2.8 to −2.1 to −1.6.',
    prompt: 'Compare checkpoint signals',
    note: 'Illustrative checkpoints with four labeled targets. Higher likelihood on these targets does not guarantee better generalization.',
    options: [
      { id: 'both', label: 'See both signals', text: 'A, B and C miss all four answers. The model assigns progressively higher probability to the target tokens.' },
      { id: 'hard', label: 'Exact match only', text: 'Each checkpoint scores 0 out of 4. Exact match alone cannot rank these checkpoints.' },
    ],
  },
  agents: {
    description: 'Each study has its own agent. The agents cross-check entries against the source pages before a separate module pools verified data.',
    prompt: 'Follow one study through AutoMETA',
    note: 'Illustrative record from the AutoMETA workflow. Follow-up times in the example are fictional.',
    options: [
      { id: 'check', label: 'Check source', text: 'A reviewer flags a mismatch. The middle agent recorded 12 months, but its cited page says 30 days.' },
      { id: 'revise', label: 'Revise', text: 'The study agent corrects the follow-up to 30 days and keeps the link to the source page.' },
      { id: 'pool', label: 'Pool data', text: 'After verification, a separate statistical module combines the study estimates.' },
    ],
  },
  partners: {
    description: 'Early targets received 46.9% of later waits. The menu-position reference gives 45.5% and the uniform-choice reference gives 11.8%.',
    prompt: 'Compare observed waits with a reference',
    note: 'Principal waiting cohort · 54 participant records · 1,192 later waits. The position reference was estimated from other runs.',
    options: [
      { id: 'position', label: 'Menu position', text: 'The position reference is only 1.4 percentage points below the observed share. Repeated waits alone leave individual preference unresolved.' },
      { id: 'uniform', label: 'Uniform choice', text: 'The observed share is 35.1 percentage points higher than expected if agents chose uniformly among the available candidates.' },
    ],
  },
  'peer-review': {
    description: 'Two programming agents draft solutions and can exchange feedback before revision. Public tests guide selection. Hidden tests evaluate the selected answer.',
    prompt: 'Follow two candidate solutions',
    note: 'Illustrative pair of agents. The pilot covered 48 programming tasks.',
    options: [
      { id: 'drafts', label: 'Drafts', text: 'Two agents solve the same Python task separately. Each can revise its own draft without seeing the other solution.' },
      { id: 'peer', label: 'Peer review', text: 'The crossed links show what changes with peer review. Each agent can use feedback from its peer when revising its own solution.' },
      { id: 'tests', label: 'Select & score', text: 'Public tests help select one candidate. Hidden tests score that answer only after selection, so their results cannot influence the choice.' },
    ],
  },
  trust: {
    description: 'A reader checks an AI claim about group B against a source covering group A, revisits the claim and judges the remaining uncertainty.',
    prompt: 'Trace a reader’s reasoning',
    note: 'Illustrative reading sequence. The exploratory pilot involved three medically trained participants.',
    options: [
      { id: 'read', label: 'Read claim', text: 'The AI answer makes a claim about group B. The study kept the wording fixed across three ways of accessing evidence.' },
      { id: 'inspect', label: 'Open source', text: 'The cited study describes group A. Finding a citation raises a new question about whom the evidence covers.' },
      { id: 'revisit', label: 'Compare groups', text: 'Returning to the answer reveals the gap. Does evidence for group A also apply to group B?' },
      { id: 'judge', label: 'Assess support', text: 'Support for group B remains uncertain. The reader can look for another source and repeat the check.' },
    ],
  },
  profiles: {
    description: 'Four agents respond to a shared kitchen task, receive individual contribution feedback and carry memories into the next round.',
    prompt: 'Follow a task through the shared dormitory',
    note: 'Scripted example. The small bars distinguish illustrative profiles and do not represent measured scores.',
    options: [
      { id: 'actions', label: 'Agent choices', text: 'Four agents with different profile prompts face the same messy kitchen. Two clean, one suggests a rota and one continues another task.' },
      { id: 'feedback', label: 'Feedback', text: 'After the round, QMIX provides feedback on individual contributions. Each agent can also remember what happened in the kitchen.' },
      { id: 'recall', label: 'Recall', text: 'The group now needs supplies. Each agent can draw on its own experience and feedback when deciding what to do next.' },
    ],
  },
  norms: {
    description: 'A four-row, fifteen-column matrix crosses institutional rules with group compositions. Each circle represents one experimental setting.',
    prompt: 'Choose what to hold constant',
    note: 'The 60 settings show the experimental design. No outcome values are plotted.',
    options: [
      { id: 'setting', label: 'Single setting', text: 'One circle represents group composition G8 under rule regime R2. Either part of the setting can change.' },
      { id: 'rules', label: 'Fix group G8', text: 'Read down the column to compare the same group under all four institutional rule regimes.' },
      { id: 'groups', label: 'Fix rule R2', text: 'Read across the row to compare fifteen group compositions under the same institutional rule.' },
    ],
  },
  axes: {
    description: 'A chart grid contains two dark axes, two stray dark pixels and a lighter data series. The longest runs intersect at the lower left.',
    prompt: 'Detect axes from chart pixels',
    note: 'Synthetic chart with 12 columns and 10 rows.',
    options: [
      { id: 'pixels', label: 'Source image', text: 'A small chart contains a lighter data series and dark pixels. Two stray dark pixels share the axis color.' },
      { id: 'counts', label: 'Pixel counts', text: 'Count the dark pixels along each row and column. The largest totals are 10 in one row and 8 in one column.' },
      { id: 'locate', label: 'Locate axes', text: 'The two long runs meet at the lower left. Their geometry supports an axis pair and excludes the two isolated pixels.' },
    ],
  },
};

export type DiagramKind = keyof typeof figures;
