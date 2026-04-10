import { message } from 'antd'
import { saveAs } from 'file-saver'
import { toBlob } from 'html-to-image'
import { makeAutoObservable } from 'mobx'
import { openExportPDFHelp } from 'src/components/popups/exportPDFHelp'
import { router } from 'src/router'
import { showInfo } from 'src/shared/toast'
import { appStore } from 'src/stores/app'
import { templates } from 'src/templates'
import { BaseTemplate } from 'src/templates/template'
import { toEditor } from './route'

export class Store {
  template: BaseTemplate

  grayPreview = false
  paperSize = 'a4' // 默认 A4 纸张
  zoom = 100 // 默认缩放比例
  previewMode = false // 默认非预览模式
  showGrid = false // 默认不显示网格

  constructor(key: string) {
    this.template = templates.find((tmp) => tmp.key === key)!
    const state: any = router.location?.state

    this.template.importConfig(state?.config)
    this.template.importData(state?.data)

    if (!state) {
      showInfo('已自动填充初始信息')
    }

    makeAutoObservable(this, {
      template: false,
    })
  }

  // 切换纸张大小
  setPaperSize = (size: string) => {
    this.paperSize = size
  }

  // 设置缩放比例
  setZoom = (zoom: number) => {
    this.zoom = zoom
  }

  // 切换预览模式
  togglePreviewMode = () => {
    this.previewMode = !this.previewMode
  }

  // 切换网格显示
  toggleGrid = () => {
    this.showGrid = !this.showGrid
  }

  currentForm: 'data' | 'config' | 'template' = 'data'

  get availableTemplates() {
    return templates.filter((t) => t.dataForm === this.template.dataForm && t.key !== this.template.key)
  }

  exportJson = () => {
    const config = this.template.exportConfig()
    const data = this.template.exportData()

    saveAs(
      new Blob(
        [
          JSON.stringify({
            templateKey: this.template.key,
            templateName: this.template.name,
            templateConfig: {
              config,
              data,
            },
          }),
        ],
        { type: 'text/plain;charset=utf-8' }
      ),
      `resume.json`
    )
  }

  exportMenuOpen = false

  exportPdf = async () => {
    this.exportMenuOpen = false
    await openExportPDFHelp()
    appStore.callPrint()
  }

  exportPng = async () => {
    this.exportMenuOpen = false
    try {
      message.loading({
        key: 'exportPng',
        content: '正在导出为图片...',
      })
      const container = document.getElementById('template-view')!

      const options = {
        type: 'image/jpeg',
        cacheBust: true,
        canvasHeight: container.clientHeight,
        canvasWidth: container.clientWidth,
      }

      // 提前调用两次避免生成空白的页面
      await toBlob(container, options)
      await toBlob(container, options)

      const data = await toBlob(container, options)
      saveAs(data!, 'resume.jpeg')
      message.destroy('exportPng')
    } catch (err: any) {
      message.error(err.message)
    }
  }

  changeTemplate = (key: string) => {
    const targetTemplate = templates.find((it) => it.key === key)
    if (!targetTemplate) return

    if (targetTemplate.dataForm === this.template.dataForm) {
      toEditor({
        params: { key },
        data: {
          data: this.template.exportData(),
        },
      })
    } else {
      toEditor({
        params: { key },
      })
    }
  }
}
