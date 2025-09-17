// 监听来自背景脚本的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'setImageForEditing' && message.imageUrl) {
    console.log('收到图片编辑请求:', message.imageUrl)

    chrome.runtime.sendMessage({
      action: 'setImageForEditing',
      imageUrl: message.imageUrl
    })

    sendResponse({ success: true })
  }
})
