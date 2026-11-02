import axios from 'axios'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})
instance.interceptors.response.use(response => {
  const result = response.data
  if (result?.code !== 200) throw new Error(result?.message || 'Request failed')
  return result
}, error => {
  const failure = new Error(error.response?.data?.message || (error.response ? 'Request failed' : 'Cannot connect to server'))
  failure.status = error.response?.status
  if (failure.status === 401) window.dispatchEvent(new Event('cagora-session-expired'))
  return Promise.reject(failure)
})
export const userLogin = data => instance.post('/user/login', data)
export const userRegister = data => instance.post('/user/register', data)
export const updateUserProfile = (id, data) => instance.put(`/user/profile/${id}`, data)
export const getPostList = () => instance.get('/post/browse')
export const publishPost = data => instance.post('/post/publish', data)
export const commentPost = (id, data) => instance.post(`/post/${id}/comment/create`, data)
export const deletePost = id => instance.delete(`/post/delete/${id}`)
export const getCommodityList = () => instance.get('/commodity/browse')
export const createCommodity = data => instance.post('/commodity/create', data)
export const commentCommodity = (id, data) => instance.post(`/commodity/${id}/comment/create`, data)
export const deleteCommodity = id => instance.delete(`/commodity/delete/${id}`)
export const updateCommodity = (id, data) => instance.put(`/commodity/update/${id}`, data)
export default instance
