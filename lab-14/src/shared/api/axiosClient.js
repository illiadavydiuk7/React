import axios from 'axios'
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

// API-клієнт на Axios (§4.5): ті самі методи get і post і той самий
// контракт, що описаний у fetchClient.js, і ті самі тести,
// tests/client.test.js.
const instance = axios.create({ baseURL: '/api' })

instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) throw error

    if (error.response) {
      const { status, data } = error.response
      throw new HttpError(status, data?.message ?? `Помилка ${status}`, data)
    }

    throw new HttpError(0, 'Сервер недоступний')
  },
)

export const axiosClient = {
  get(path, { signal } = {}) {
    return instance.get(path, { signal })
  },
  post(path, body, { signal } = {}) {
    return instance.post(path, body, { signal })
  },
}
