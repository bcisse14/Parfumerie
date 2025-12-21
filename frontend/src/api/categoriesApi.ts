import { authFetch } from '../utils/authFetch'

export type Category = {
  id: string
  name: string
  slug: string
}

export async function listAdminCategories(apiBaseUrl: string, token: string): Promise<Category[]> {
  const res = await authFetch(`${apiBaseUrl}/api/admin/categories`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`List categories failed (${res.status}): ${text || res.statusText}`)
  }

  return (await res.json()) as Category[]
}

export async function createAdminCategory(apiBaseUrl: string, token: string, name: string): Promise<Category> {
  const res = await authFetch(`${apiBaseUrl}/api/admin/categories`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Create category failed (${res.status}): ${text || res.statusText}`)
  }

  return (await res.json()) as Category
}

export async function updateAdminCategory(
  apiBaseUrl: string,
  token: string,
  id: string,
  name: string
): Promise<Category> {
  const res = await authFetch(`${apiBaseUrl}/api/admin/categories/${id}`, {
    method: 'PUT',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Update category failed (${res.status}): ${text || res.statusText}`)
  }

  return (await res.json()) as Category
}

export async function deleteAdminCategory(apiBaseUrl: string, token: string, id: string): Promise<void> {
  const res = await authFetch(`${apiBaseUrl}/api/admin/categories/${id}`, {
    method: 'DELETE',
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Delete category failed (${res.status}): ${text || res.statusText}`)
  }
}
