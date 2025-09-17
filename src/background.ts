// 背景脚本：处理消息传递和扩展逻辑
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'openImageInPixelX') {
    handleOpenImageInPixelX(message.imageUrl)
  }
})

// 注册右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'edit-image',
    title: 'Edit with PixelX',
    contexts: ['image']
  }, () => {
    if (chrome.runtime.lastError) {
      console.error('创建右键菜单失败:', chrome.runtime.lastError)
    } else {
      console.log('右键菜单创建成功')
    }
  })
})

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  
  if (info.menuItemId === 'edit-image' && info.srcUrl && tab?.id) {
    console.log('处理 PixelX 图片编辑请求:', info.srcUrl)
    
    try {
      await chrome.sidePanel.open({ windowId: tab.windowId })
      
      // 只使用存储方式，避免重复发送
      chrome.storage.local.set({
        pendingImageUrl: info.srcUrl,
        timestamp: Date.now()
      })
      
    } catch (error) {
      console.error('打开 PixelX 失败:', error)
    }
  }
})

async function handleOpenImageInPixelX(imageUrl: string) {
  try {
    await chrome.sidePanel.open({ windowId: (await chrome.windows.getCurrent()).id })
    
    setTimeout(() => {
      chrome.runtime.sendMessage({
        action: 'setImageForEditing',
        imageUrl: imageUrl
      })
    }, 500)
  } catch (error) {
    console.error('打开 PixelX 失败:', error)
  }
}

