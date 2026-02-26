import { axiosInstance } from './request'
import { message } from 'antd'

export function download(url: string, params?: Record<string, unknown>, filename?: string) {
  return axiosInstance
    .post(url, params, {
      responseType: 'blob',
      headers: { 'Content-Type': 'application/json' },
    })
    .then(async (data) => {
      const blob = data as unknown as Blob
      const isValid = await blobValidate(blob)
      if (!isValid) {
        message.error('下载文件出错')
        return
      }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename || 'download'
      link.click()
      URL.revokeObjectURL(link.href)
    })
    .catch(() => {
      message.error('下载文件出错')
    })
}

function blobValidate(data: Blob) {
  return new Promise<boolean>((resolve) => {
    if (data.type !== 'application/json') {
      resolve(true)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result as string)
        resolve(json.code === 200)
      } catch {
        resolve(false)
      }
    }
    reader.readAsText(data)
  })
}
