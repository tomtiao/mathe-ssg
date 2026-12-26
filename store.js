import { fetchJson } from './utils/fetch-json.js'

const API_BASE_URL = 'https://api.neumathe.xyz:8181/'
const API_LOCAL_BASE_URL = 'http://localhost:2333/'

async function fetchTrees (baseURL = API_BASE_URL) {
  const response = await fetchJson(`${baseURL}api/clist`)
  if (response.code !== 0) {
    throw new Error(response.msg)
  }
  return response.data
}

export default {
  API_BASE_URL,
  API_LOCAL_BASE_URL,
  _fetchTrees: fetchTrees
}
