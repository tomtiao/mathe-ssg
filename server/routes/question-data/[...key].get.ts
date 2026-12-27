export default defineEventHandler(async (event) => {
  const key = getRouterParam(event, 'key', { decode: true })
  if (
    !key ||
    (key !== 'catalog.json' && !/^(?:gs|gl|fb|xd)\/[a-z0-9_-]+\/[1-9][0-9]*\.json$/i.test(key))
  ) {
    throw createError({ statusCode: 404, statusMessage: 'Question data not found' })
  }

  const value = await useStorage('assets:question-bank').getItem(key)
  if (!value) {
    throw createError({ statusCode: 404, statusMessage: 'Question data not found' })
  }
  return value
})
