import { useState, useEffect } from 'react'
import { downloadImage, copyImageToClipboard, uploadImage, convertFileToDataUrl, saveImageToStorage, getSavedImages, deleteSavedImage, toggleImageFavorite } from '../utils/imageUtils'
import { useToast } from '../components/ui/use-toast'
import type { SavedImage } from '../services/imageStorageService'

export const useImageOperations = () => {
  const [savedImages, setSavedImages] = useState<SavedImage[]>([])
  const [savedImageIds, setSavedImageIds] = useState<Set<string>>(new Set())
  const [hoveredImageId, setHoveredImageId] = useState<string | null>(null)
  const [showImageViewer, setShowImageViewer] = useState(false)
  const [viewerImageUrl, setViewerImageUrl] = useState('')
  const { toast } = useToast()

  // 加载已保存的图片
  const loadSavedImages = async () => {
    try {
      const images = await getSavedImages()
      setSavedImages(images)
      setSavedImageIds(new Set(images.map(img => img.id)))
    } catch (error) {
      console.error('加载已保存图片失败:', error)
    }
  }

  // 下载图片
  const downloadImageFile = async (imageUrl: string, filename?: string) => {
    try {
      await downloadImage(imageUrl, filename || `image-${Date.now()}.png`)
      toast({
        title: "下载成功",
        description: "图片已下载到本地",
        variant: "success"
      })
    } catch (error) {
      console.error('下载失败:', error)
      toast({
        title: "下载失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 复制图片到剪贴板
  const copyImage = async (imageUrl: string) => {
    try {
      console.log('开始复制图片:', imageUrl)
      console.log('浏览器支持情况:', {
        clipboard: !!navigator.clipboard,
        clipboardItem: !!window.ClipboardItem,
        permissions: !!navigator.permissions
      })
      
      await copyImageToClipboard(imageUrl)
      toast({
        title: "复制成功",
        description: "图片已复制到剪贴板",
        variant: "success"
      })
    } catch (error) {
      console.error('复制失败:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      toast({
        title: "复制失败",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }

  // 上传图片
  const uploadImageFile = async () => {
    try {
      const file = await uploadImage()
      const dataUrl = await convertFileToDataUrl(file)
      return dataUrl
    } catch (error) {
      console.error('上传失败:', error)
      toast({
        title: "上传失败",
        description: "请重试",
        variant: "destructive"
      })
      throw error
    }
  }

  // 查看大图
  const viewImage = (imageUrl: string) => {
    setViewerImageUrl(imageUrl)
    setShowImageViewer(true)
  }

  // 关闭图片查看器
  const closeImageViewer = () => {
    setShowImageViewer(false)
    setViewerImageUrl('')
  }

  // 保存图片到本地存储
  const saveImage = async (imageUrl: string, prompt: string = '', name?: string) => {
    try {
      const savedImage = await saveImageToStorage(imageUrl, {
        prompt: prompt,
        name: name || `image-${Date.now()}`,
        tags: ['ai-generated']
      })
      
      // 更新已保存图片列表
      setSavedImages(prev => [savedImage, ...prev])
      setSavedImageIds(prev => new Set([...prev, savedImage.id]))
      
      toast({
        title: "保存成功",
        description: "图片已保存到本地存储",
        variant: "success"
      })

      return savedImage
    } catch (error) {
      console.error('保存失败:', error)
      const errorMessage = error instanceof Error ? error.message : '保存失败，请重试'
      toast({
        title: "保存失败",
        description: errorMessage,
        variant: "destructive"
      })
      throw error
    }
  }

  // 删除保存的图片
  const removeSavedImage = async (imageId: string) => {
    try {
      await deleteSavedImage(imageId)
      setSavedImages(prev => prev.filter(img => img.id !== imageId))
      setSavedImageIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(imageId)
        return newSet
      })
      toast({
        title: "删除成功",
        description: "图片已从本地存储中删除",
        variant: "success"
      })
    } catch (error) {
      console.error('删除失败:', error)
      toast({
        title: "删除失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 切换图片收藏状态
  const toggleFavorite = async (imageId: string) => {
    try {
      const success = await toggleImageFavorite(imageId)
      if (success) {
        // 更新本地状态
        setSavedImages(prev => prev.map(img => 
          img.id === imageId 
            ? { ...img, isFavorite: !img.isFavorite }
            : img
        ))
        
        const image = savedImages.find(img => img.id === imageId)
        toast({
          title: image?.isFavorite ? "已取消收藏" : "已添加收藏",
          description: image?.isFavorite ? "图片已从收藏中移除" : "图片已添加到收藏",
          variant: "success"
        })
      }
    } catch (error) {
      console.error('切换收藏状态失败:', error)
      toast({
        title: "操作失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 初始化时加载已保存的图片
  useEffect(() => {
    loadSavedImages()
  }, [])

  return {
    savedImages,
    savedImageIds,
    hoveredImageId,
    setHoveredImageId,
    showImageViewer,
    viewerImageUrl,
    downloadImageFile,
    copyImage,
    uploadImageFile,
    viewImage,
    closeImageViewer,
    saveImage,
    removeSavedImage,
    toggleFavorite,
    loadSavedImages
  }
}
