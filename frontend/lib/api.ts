const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

function cryptoRandom() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

async function request(path: string, opts: RequestInit = {}) {
  try {
    const apiPath = path.startsWith('/api/v1') ? path : `/api/v1${path.startsWith('/') ? '' : '/'}${path}`
    const url = `${API}${apiPath}`.replace(/([^:]\/)\/+/g, '$1')
    
    const headers = new Headers(opts.headers || {})
    headers.set('x-correlation-id', cryptoRandom())
    headers.set('Content-Type', 'application/json')

    // Get token from localStorage if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
    }

    const res = await fetch(url, {
      ...opts,
      headers,
      mode: 'cors',
      credentials: 'include'
    })
    
    const contentType = res.headers.get('content-type')
    const isJson = contentType && contentType.includes('application/json')
    const data = isJson ? await res.json() : await res.text()
    
    if (!res.ok) {
      const errorMessage = isJson 
        ? (data.error?.message || data.message || 'Request failed')
        : data
      throw new Error(errorMessage)
    }
    
    return data
  } catch (err) {
    if (err instanceof Error) {
      throw err
    }
    throw new Error('Request failed')
  }
}

// Auth endpoints
export async function register(payload: { email: string; name: string; password: string; handle?: string }) {
  return request('/auth/register', { 
    method: 'POST', 
    body: JSON.stringify(payload) 
  })
}

export async function login(payload: { email: string; password: string }) {
  return request('/auth/login', { 
    method: 'POST', 
    body: JSON.stringify(payload) 
  })
}

// User endpoints
export async function getCurrentUser() {
  return request('/users/me')
}

export async function getUser(id: string) {
  return request(`/users/${id}`)
}

export async function getUserByHandle(handle: string) {
  return request(`/users/handle/${handle}`)
}

export async function getUsers(query = '') {
  return request(`/users${query}`)
}

export async function updateUser(payload: { name?: string; handle?: string }) {
  return request('/users/me', { 
    method: 'PUT', 
    body: JSON.stringify(payload) 
  })
}

// Post endpoints
export async function getPosts(query = '') {
  return request(`/posts${query}`)
}

export async function getPost(id: string) {
  return request(`/posts/${id}`)
}

export async function createPost(payload: { title: string; body: string; tags?: string[] }) {
  return request('/posts', { 
    method: 'POST', 
    body: JSON.stringify(payload) 
  })
}

export async function updatePost(id: string, payload: { title?: string; body?: string; tags?: string[] }) {
  return request(`/posts/${id}`, { 
    method: 'PUT', 
    body: JSON.stringify(payload) 
  })
}

export async function deletePost(id: string) {
  return request(`/posts/${id}`, { 
    method: 'DELETE' 
  })
}

// Comment endpoints
export async function getComments(query = '') {
  return request(`/comments${query}`)
}

export async function getCommentsByPost(postId: string, query = '') {
  return request(`/comments/post/${postId}${query}`)
}

export async function getComment(id: string) {
  return request(`/comments/${id}`)
}

export async function createComment(payload: { postId: string; body: string }) {
  return request('/comments', { 
    method: 'POST', 
    body: JSON.stringify(payload) 
  })
}

export async function updateComment(id: string, payload: { body: string }) {
  return request(`/comments/${id}`, { 
    method: 'PUT', 
    body: JSON.stringify(payload) 
  })
}

export async function deleteComment(id: string) {
  return request(`/comments/${id}`, { 
    method: 'DELETE' 
  })
}
