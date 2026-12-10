/** Built-in texts of the data components (key figure, description list, tree, timeline), spread into `en`. */
export const dataEn = {
  notProvided: 'not provided',
  treeEmpty: 'No items',
  timelineEmpty: 'No events',
  changeUp: (percent: string, period?: string) => `up ${percent}${period ? ` ${period}` : ''}`,
  changeDown: (percent: string, period?: string) => `down ${percent}${period ? ` ${period}` : ''}`,
  changeSteady: (period?: string) => `steady${period ? ` ${period}` : ''}`,
};
