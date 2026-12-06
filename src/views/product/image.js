const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_IMAGE_SIDE = 560
const IMAGE_QUALITY = 0.82

export function validateImageFile(file) {
  if (!file) return '请选择图片文件'
  if (!file.type.startsWith('image/')) return '仅支持上传图片格式的文件'
  if (file.size > MAX_FILE_SIZE) return '图片大小不能超过 5MB'
  return ''
}

export function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('图片读取失败，请重试'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('图片解析失败，请更换图片'))
      image.onload = () => {
        const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, width, height)
        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', IMAGE_QUALITY))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
