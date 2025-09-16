import React, { useState, useRef, useEffect } from 'react'
import { ArrowRightIcon } from './icons'
import FilerobotImageEditor, { TABS, TOOLS } from 'react-filerobot-image-editor'

interface AdvancedEditorProps {
  onBack: () => void
}

const AdvancedEditor: React.FC<AdvancedEditorProps> = ({ onBack }) => {
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editorRef, setEditorRef] = useState<any>(null)

  const handleSave = (editedImageObject: any) => {
    console.log('保存编辑后的图片:', editedImageObject)
    // 这里可以处理保存逻辑
  }

  const handleClose = () => {
    setIsEditorOpen(false)
  }

  const openEditor = () => {
    setIsEditorOpen(true)
  }

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="flex items-center space-x-3 p-4 bg-white border-b border-gray-200">
        <button
          onClick={onBack}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowRightIcon className="w-5 h-5 text-gray-600 rotate-180" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">高级编辑模式</h1>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        {!isEditorOpen ? (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">高级图片编辑器</h2>
            <p className="text-gray-600 max-w-md">
              使用专业的图片编辑工具进行精确的调整和修改。支持图层、滤镜、文字添加等高级功能。
            </p>
            <button
              onClick={openEditor}
              className="btn-primary"
            >
              打开编辑器
            </button>
          </div>
        ) : (
          <div className="w-full h-full">
            <FilerobotImageEditor
              source="https://scaleflex.cloudimg.io/v7/demo/stephen-walker-unsplash.jpg"
              onSave={handleSave}
              onClose={handleClose}
              annotationsCommon={{
                fill: '#ff0000'
              }}
              Text={{ text: 'Filerobot...' }}
              Rotate={{ angle: 90, componentType: 'slider' }}
              Crop={{
                presetsItems: [
                  { key: 'custom', label: 'Custom' },
                  { key: 'square', label: 'Square' }
                ],
                presetsFolders: [
                  {
                    title: 'Widescreen',
                    items: [
                      { width: 16, height: 9, ratioKey: '16:9' }
                    ]
                  }
                ]
              }}
              tabsIds={[TABS.ADJUST, TABS.ANNOTATE, TABS.WATERMARK, TABS.FINETUNE, TABS.FILTERS, TABS.FRAME]}
              defaultTabId={TABS.ADJUST}
              defaultToolId={TOOLS.TEXT}
              getCurrentImgDataFunctionRef={setEditorRef}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default AdvancedEditor
