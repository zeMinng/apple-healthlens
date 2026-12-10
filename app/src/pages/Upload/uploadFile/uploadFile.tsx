import React, { useState } from 'react'
import { message, Upload, Button, Flex } from 'antd'
import { InboxOutlined, InfoOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd/es/upload'
import type { RcFile } from 'antd/es/upload/interface'
const { Dragger } = Upload

import './uploadFile.scss'

interface UploadFileProps {
  onFileChange: (file: RcFile | null) => void
  onNext: () => void
}

/** 格式化文件大小 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const UploadFilePage: React.FC<UploadFileProps> = ({ onFileChange, onNext }) => {
  const [messageApi, contextHolder] = message.useMessage()
  const [fileInfo, setFileInfo] = useState<RcFile | null>(null)

  /** 上传文件 */
  const handleFileChange = (file: RcFile) => {
    setFileInfo(file)
    onFileChange(file)
    return false
  }
  const handleRemove = () => {
    setFileInfo(null)
    onFileChange(null)
  }
  const uploadProps: UploadProps = {
    name: 'file',
    maxCount: 1,
    accept: '.zip',
    showUploadList: false,
    beforeUpload: handleFileChange,
    onRemove: handleRemove,
  }

  /** 点击解析数据 */
  const handleParse = () => {
    if (!fileInfo) {
      messageApi.open({
        type: 'error',
        content: '请上传文件后再试',
      })
      return
    }
    onNext()
  }

  return (
    <div className="uploadFile">
      {contextHolder}
      <Flex vertical gap={12} align="center">
        <Dragger {...uploadProps} className="sm:mt-2 w-full">
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">
            {fileInfo ? fileInfo.name : '点击或拖拽文件到此区域（仅本地处理，不上传）'}
          </p>
          <p className="ant-upload-hint">
            {fileInfo ? `文件大小：${formatFileSize(fileInfo.size)}` : '仅支持单个.zip文件'}
          </p>
        </Dragger>
        <Button
          type="primary"
          disabled={!fileInfo}
          onClick={handleParse}
          size="large"
          className="saveData"
        >
          开始解析数据
        </Button>
        <p className="upload-tips w-full">
          <span className="info-icon"><InfoOutlined /></span>
          导出方法：iPhone → 健康app → 摘要(点击头像) → 导出所有健康数据
        </p>
      </Flex>
    </div>
  )
}

export default UploadFilePage
