export const subjectCodes = new Map([
  ['高等数学', 'gs'],
  ['概率统计', 'gl'],
  ['复变函数', 'fb'],
  ['线性代数', 'xd']
])

export function questionPagePath (subject, section, page = 1) {
  return `/page/${subject}/${section}/${page}`
}
