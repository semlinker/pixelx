// 图片处理工具函数

export const downloadImage = async (imageUrl: string, filename: string = 'image-dream.png') => {
  try {
    const response = await fetch(imageUrl)
    const blob = await response.blob()
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('下载图片失败:', error)
    throw error
  }
}

export const copyImageToClipboard = async (imageUrl: string) => {
  try {
    // 检查浏览器是否支持 Clipboard API
    if (!navigator.clipboard || !window.ClipboardItem) {
      throw new Error('浏览器不支持剪贴板 API')
    }

    const response = await fetch(imageUrl)
    if (!response.ok) {
      throw new Error('图片加载失败')
    }
    
    const blob = await response.blob()
    
    // 确保 blob 类型是支持的格式
    const supportedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
    if (!supportedTypes.includes(blob.type)) {
      throw new Error('不支持的图片格式')
    }
    
    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob
      })
    ])
  } catch (error) {
    console.error('复制图片失败:', error)
    throw error
  }
}

export const uploadImage = (): Promise<File> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        resolve(file)
      } else {
        reject(new Error('未选择文件'))
      }
    }
    
    input.click()
  })
}

export const convertFileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      resolve(e.target?.result as string)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const resizeImage = (file: File, maxWidth: number = 1024, maxHeight: number = 1024): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      let { width, height } = img
      
      // 计算缩放比例
      const ratio = Math.min(maxWidth / width, maxHeight / height)
      if (ratio < 1) {
        width *= ratio
        height *= ratio
      }
      
      canvas.width = width
      canvas.height = height
      
      ctx?.drawImage(img, 0, 0, width, height)
      
      canvas.toBlob((blob) => {
        if (blob) {
          const resizedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now()
          })
          resolve(resizedFile)
        } else {
          reject(new Error('图片处理失败'))
        }
      }, file.type, 0.9)
    }
    
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
