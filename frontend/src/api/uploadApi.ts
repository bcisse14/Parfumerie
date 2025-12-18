import { authFetch } from '../utils/authFetch'

export async function uploadImage(
  apiBaseUrl: string,
  token: string,
  file: File,
): Promise<string> {
  const formData = new FormData()
  formData.append('image', file)

  const response = await authFetch(`${apiBaseUrl}/api/upload/image`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Upload failed (${response.status}): ${text}`)
  }

  const data = (await response.json()) as { url: string }
  return apiBaseUrl + data.url
}
