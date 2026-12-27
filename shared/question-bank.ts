export const subjectCodes: ReadonlyMap<string, string> = new Map([
  ['高等数学', 'gs'],
  ['概率统计', 'gl'],
  ['复变函数', 'fb'],
  ['线性代数', 'xd']
])

export function questionPagePath(subject: string, section: string, page = 1): string {
  return `/page/${subject}/${section}/${page}`
}
