import React, { useState, useEffect } from 'react'
import { 
  getSavedImages, 
  deleteSavedImage, 
  toggleImageFavorite, 
  updateImageInfo, 
  getStorageStats,
  clearAllSavedImages,
  searchSavedImages
} from '../utils/imageUtils'
import type { SavedImage } from '../services/imageStorageService'
import { useToast } from './ui/use-toast'
import { Toaster } from './ui/toaster'
import { useConfirm } from './ui/use-confirm'
import { ConfirmDialog } from './ui/confirm-dialog'
import { 
  HeartIcon, 
  TrashIcon, 
  DownloadIcon, 
  ClipboardCopyIcon, 
  EyeIcon, 
  XIcon,
  PencilIcon
} from './icons'
import { downloadImage, copyImageToClipboard } from '../utils/imageUtils'

interface SavedImagesPageProps {
  onBack: () => void
}

const SavedImagesPage: React.FC<SavedImagesPageProps> = ({ onBack }) => {
  const [savedImages, setSavedImages] = useState<SavedImage[]>([])
  const [filteredImages, setFilteredImages] = useState<SavedImage[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'favorites'>('all')
  const [stats, setStats] = useState({ totalImages: 0, totalSize: 0, favoriteCount: 0 })
  const [editingImage, setEditingImage] = useState<SavedImage | null>(null)
  const [editName, setEditName] = useState('')
  const [editTags, setEditTags] = useState('')
  const { toast } = useToast()
  const confirm = useConfirm()

  // 加载已保存的图片
  const loadSavedImages = async () => {
    try {
      const images = await getSavedImages()
      setSavedImages(images)
      setFilteredImages(images)
      
      const statsData = await getStorageStats()
      setStats(statsData)
    } catch (error) {
      console.error('加载已保存图片失败:', error)
      toast({
        title: "加载失败",
        description: "无法加载已保存的图片",
        variant: "destructive"
      })
    }
  }

  useEffect(() => {
    loadSavedImages()
  }, [])

  // 搜索和过滤
  useEffect(() => {
    let filtered = savedImages

    // 按收藏状态过滤
    if (filter === 'favorites') {
      filtered = filtered.filter(img => img.isFavorite)
    }

    // 按搜索关键词过滤
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(img => 
        img.name.toLowerCase().includes(query) ||
        img.prompt?.toLowerCase().includes(query) ||
        img.tags?.some(tag => tag.toLowerCase().includes(query))
      )
    }

    setFilteredImages(filtered)
  }, [savedImages, searchQuery, filter])

  // 删除图片
  const handleDeleteImage = async (imageId: string) => {
    const confirmed = await confirm.confirm({
      title: '删除图片',
      description: '确定要删除这张图片吗？此操作无法撤销。',
      confirmText: '删除',
      cancelText: '取消',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        const success = await deleteSavedImage(imageId)
        if (success) {
          setSavedImages(prev => prev.filter(img => img.id !== imageId))
          toast({
            title: "删除成功",
            description: "图片已删除",
            variant: "success"
          })
        }
      } catch (error) {
        console.error('删除图片失败:', error)
        toast({
          title: "删除失败",
          description: "请重试",
          variant: "destructive"
        })
      }
    }
  }

  // 切换收藏状态
  const handleToggleFavorite = async (imageId: string) => {
    try {
      const success = await toggleImageFavorite(imageId)
      if (success) {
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

  // 开始编辑图片信息
  const handleStartEdit = (image: SavedImage) => {
    setEditingImage(image)
    setEditName(image.name)
    setEditTags(image.tags?.join(', ') || '')
  }

  // 保存编辑
  const handleSaveEdit = async () => {
    if (!editingImage) return

    try {
      const tags = editTags.split(',').map(tag => tag.trim()).filter(tag => tag)
      const success = await updateImageInfo(editingImage.id, {
        name: editName,
        tags: tags
      })

      if (success) {
        setSavedImages(prev => prev.map(img => 
          img.id === editingImage.id 
            ? { ...img, name: editName, tags: tags }
            : img
        ))
        
        setEditingImage(null)
        toast({
          title: "更新成功",
          description: "图片信息已更新",
          variant: "success"
        })
      }
    } catch (error) {
      console.error('更新图片信息失败:', error)
      toast({
        title: "更新失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 清空所有图片
  const handleClearAll = async () => {
    const confirmed = await confirm.confirm({
      title: '清空所有图片',
      description: '确定要删除所有已保存的图片吗？此操作无法撤销。',
      confirmText: '清空',
      cancelText: '取消',
      variant: 'destructive'
    })

    if (confirmed) {
      try {
        const success = await clearAllSavedImages()
        if (success) {
          setSavedImages([])
          setFilteredImages([])
          setStats({ totalImages: 0, totalSize: 0, favoriteCount: 0 })
          toast({
            title: "清空成功",
            description: "所有图片已删除",
            variant: "success"
          })
        }
      } catch (error) {
        console.error('清空图片失败:', error)
        toast({
          title: "清空失败",
          description: "请重试",
          variant: "destructive"
        })
      }
    }
  }

  // 下载图片
  const handleDownload = async (imageUrl: string, name: string) => {
    try {
      await downloadImage(imageUrl, `${name}.png`)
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

  // 复制图片
  const handleCopy = async (imageUrl: string) => {
    try {
      await copyImageToClipboard(imageUrl)
      toast({
        title: "复制成功",
        description: "图片已复制到剪贴板",
        variant: "success"
      })
    } catch (error) {
      console.error('复制失败:', error)
      toast({
        title: "复制失败",
        description: "请重试",
        variant: "destructive"
      })
    }
  }

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp)
    return date.toLocaleString()
  }

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold">已保存的图片</h2>
        </div>
        <div className="text-sm text-muted-foreground">
          {stats.totalImages} 张图片 · {formatFileSize(stats.totalSize)} · {stats.favoriteCount} 个收藏
        </div>
      </div>

      {/* 搜索和过滤 */}
      <div className="p-4 space-y-4">
        <div className="flex space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="搜索图片..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'all' | 'favorites')}
            className="px-4 py-2 rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="all">全部</option>
            <option value="favorites">收藏</option>
          </select>
        </div>

        {savedImages.length > 0 && (
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              显示 {filteredImages.length} / {savedImages.length} 张图片
            </div>
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              清空所有
            </button>
          </div>
        )}
      </div>

      {/* 图片网格 */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <HeartIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              {savedImages.length === 0 ? '还没有保存的图片' : '没有找到匹配的图片'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {savedImages.length === 0 
                ? '生成图片后可以保存到本地存储' 
                : '尝试调整搜索条件'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredImages.map((image) => (
              <div key={image.id} className="group relative bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-shadow">
                <div className="aspect-square relative">
                  <img
                    src={image.imageUrl}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                      <button
                        onClick={() => handleDownload(image.imageUrl, image.name)}
                        className="p-2 bg-white/90 hover:bg-white text-gray-700 rounded-lg transition-colors"
                        title="下载"
                      >
                        <DownloadIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCopy(image.imageUrl)}
                        className="p-2 bg-white/90 hover:bg-white text-gray-700 rounded-lg transition-colors"
                        title="复制"
                      >
                        <ClipboardCopyIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleFavorite(image.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          image.isFavorite 
                            ? 'bg-red-500 text-white hover:bg-red-600' 
                            : 'bg-white/90 hover:bg-white text-gray-700'
                        }`}
                        title={image.isFavorite ? "取消收藏" : "添加收藏"}
                      >
                        <HeartIcon className="w-4 h-4" filled={image.isFavorite} />
                      </button>
                      <button
                        onClick={() => handleDeleteImage(image.id)}
                        className="p-2 bg-white/90 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        title="删除"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-sm truncate flex-1">{image.name}</h3>
                    <button
                      onClick={() => handleStartEdit(image)}
                      className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                      title="编辑"
                    >
                      <PencilIcon className="w-3 h-3" />
                    </button>
                  </div>
                  {image.prompt && (
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{image.prompt}</p>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{formatFileSize(image.size)}</span>
                    <span>{formatTime(image.timestamp)}</span>
                  </div>
                  {image.tags && image.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {image.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 编辑对话框 */}
      {editingImage && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">编辑图片信息</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">名称</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">标签 (用逗号分隔)</label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="例如: 风景, 艺术, AI生成"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingImage(null)}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      <Toaster />
      <ConfirmDialog
        open={confirm.isOpen}
        onOpenChange={confirm.setIsOpen}
        title={confirm.options.title}
        description={confirm.options.description}
        onConfirm={confirm.handleConfirm}
        onCancel={confirm.handleCancel}
        confirmText={confirm.options.confirmText}
        cancelText={confirm.options.cancelText}
        variant={confirm.options.variant}
      />
    </div>
  )
}

export default SavedImagesPage
