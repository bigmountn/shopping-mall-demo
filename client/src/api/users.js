export async function createUser(userData) {
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || '회원가입에 실패했습니다.')
  }

  return data
}

export async function loginUser(credentials) {
  const response = await fetch('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || '로그인에 실패했습니다.')
  }

  return data
}

export async function getMe(token) {
  const response = await fetch('/api/users/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || '유저 정보를 가져올 수 없습니다.')
  }

  return data
}

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function getUsers(token) {
  const response = await fetch('/api/users', {
    headers: authHeaders(token),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || '회원 목록을 가져올 수 없습니다.')
  }

  return data
}

export async function deleteUser(token, userId) {
  const response = await fetch(`/api/users/${userId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || '회원 삭제에 실패했습니다.')
  }

  return data
}
