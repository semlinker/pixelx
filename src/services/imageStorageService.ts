// 图片存储管理服务

export interface SavedImage {
  id: string
  imageUrl: string
  originalUrl?: string
  prompt?: string
  timestamp: number
  size: number
  type: string
  name: string
  tags?: string[]
  isFavorite?: boolean
}

export interface ImageStorageStats {
  totalImages: number
  totalSize: number
  favoriteCount: number
}

class ImageStorageService {
  private readonly STORAGE_KEY = 'pixelx_saved_images'
  private readonly MAX_STORAGE_SIZE = 50 * 1024 * 1024 // 50MB 限制
  private readonly MAX_IMAGES = 100 // 最多保存100张图片

  // 获取所有已保存的图片
  async getSavedImages(): Promise<SavedImage[]> {
    try {
      const result = await chrome.storage.local.get([this.STORAGE_KEY])
      return result[this.STORAGE_KEY] || []
    } catch (error) {
      console.error('获取已保存图片失败:', error)
      return []
    }
  }

  // 保存图片到本地存储
  async saveImage(imageUrl: string, options: {
    prompt?: string
    originalUrl?: string
    name?: string
    tags?: string[]
  } = {}): Promise<SavedImage> {
    try {
      // 获取图片信息
      const imageInfo = await this.getImageInfo(imageUrl)
      
      // 检查存储限制
      await this.checkStorageLimits(imageInfo.size)

      const savedImage: SavedImage = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        imageUrl,
        originalUrl: options.originalUrl,
        prompt: options.prompt,
        timestamp: Date.now(),
        size: imageInfo.size,
        type: imageInfo.type,
        name: options.name || `image-${Date.now()}`,
        tags: options.tags || [],
        isFavorite: false
      }

      // 获取现有图片
      const existingImages = await this.getSavedImages()
      
      // 添加新图片到开头
      const updatedImages = [savedImage, ...existingImages]
      
      // 保存到存储
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedImages
      })

      console.log('图片已保存到本地存储:', savedImage.id)
      return savedImage
    } catch (error) {
      console.error('保存图片失败:', error)
      throw error
    }
  }

  // 删除图片
  async deleteImage(imageId: string): Promise<boolean> {
    try {
      const existingImages = await this.getSavedImages()
      const updatedImages = existingImages.filter(img => img.id !== imageId)
      
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedImages
      })

      console.log('图片已删除:', imageId)
      return true
    } catch (error) {
      console.error('删除图片失败:', error)
      return false
    }
  }

  // 切换收藏状态
  async toggleFavorite(imageId: string): Promise<boolean> {
    try {
      const existingImages = await this.getSavedImages()
      const updatedImages = existingImages.map(img => 
        img.id === imageId 
          ? { ...img, isFavorite: !img.isFavorite }
          : img
      )
      
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedImages
      })

      return true
    } catch (error) {
      console.error('切换收藏状态失败:', error)
      return false
    }
  }

  // 更新图片信息
  async updateImage(imageId: string, updates: Partial<Pick<SavedImage, 'name' | 'tags' | 'prompt'>>): Promise<boolean> {
    try {
      const existingImages = await this.getSavedImages()
      const updatedImages = existingImages.map(img => 
        img.id === imageId 
          ? { ...img, ...updates }
          : img
      )
      
      await chrome.storage.local.set({
        [this.STORAGE_KEY]: updatedImages
      })

      return true
    } catch (error) {
      console.error('更新图片信息失败:', error)
      return false
    }
  }

  // 获取存储统计信息
  async getStorageStats(): Promise<ImageStorageStats> {
    try {
      const images = await this.getSavedImages()
      const totalSize = images.reduce((sum, img) => sum + img.size, 0)
      const favoriteCount = images.filter(img => img.isFavorite).length

      return {
        totalImages: images.length,
        totalSize,
        favoriteCount
      }
    } catch (error) {
      console.error('获取存储统计失败:', error)
      return {
        totalImages: 0,
        totalSize: 0,
        favoriteCount: 0
      }
    }
  }

  // 清空所有图片
  async clearAllImages(): Promise<boolean> {
    try {
      await chrome.storage.local.remove([this.STORAGE_KEY])
      console.log('所有图片已清空')
      return true
    } catch (error) {
      console.error('清空图片失败:', error)
      return false
    }
  }

  // 搜索图片
  async searchImages(query: string): Promise<SavedImage[]> {
    try {
      const images = await this.getSavedImages()
      const lowercaseQuery = query.toLowerCase()
      
      return images.filter(img => 
        img.name.toLowerCase().includes(lowercaseQuery) ||
        img.prompt?.toLowerCase().includes(lowercaseQuery) ||
        img.tags?.some(tag => tag.toLowerCase().includes(lowercaseQuery))
      )
    } catch (error) {
      console.error('搜索图片失败:', error)
      return []
    }
  }

  // 获取图片信息
  private async getImageInfo(imageUrl: string): Promise<{ size: number; type: string }> {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      
      return {
        size: blob.size,
        type: blob.type
      }
    } catch (error) {
      console.error('获取图片信息失败:', error)
      return {
        size: 0,
        type: 'unknown'
      }
    }
  }

  // 检查存储限制
  private async checkStorageLimits(newImageSize: number): Promise<void> {
    const stats = await this.getStorageStats()
    
    // 检查图片数量限制
    if (stats.totalImages >= this.MAX_IMAGES) {
      throw new Error(`最多只能保存 ${this.MAX_IMAGES} 张图片，请先删除一些图片`)
    }
    
    // 检查存储大小限制
    if (stats.totalSize + newImageSize > this.MAX_STORAGE_SIZE) {
      throw new Error(`存储空间不足，当前已使用 ${Math.round(stats.totalSize / 1024 / 1024)}MB，限制为 ${Math.round(this.MAX_STORAGE_SIZE / 1024 / 1024)}MB`)
    }
  }

  // 格式化文件大小
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 格式化时间
  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) { // 1分钟内
      return '刚刚'
    } else if (diff < 3600000) { // 1小时内
      return `${Math.floor(diff / 60000)}分钟前`
    } else if (diff < 86400000) { // 1天内
      return `${Math.floor(diff / 3600000)}小时前`
    } else if (diff < 604800000) { // 1周内
      return `${Math.floor(diff / 86400000)}天前`
    } else {
      return date.toLocaleDateString()
    }
  }
}

export const imageStorageService = new ImageStorageService()
