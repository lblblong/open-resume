import { Checkbox, Select, Slider, Spin } from 'antd'
import clsx from 'clsx'
import { useObserver } from 'mobx-react-lite'
import { Suspense } from 'react'
import { useStore } from 'src/shared/storeProvider'
import { Store } from '../store'
import styles from './index.module.scss'

export const Main = () => {
  const store = useStore<Store>()

  const paperSizeOptions = [
    { value: 'a4', label: 'A4' },
    { value: 'letter', label: 'Letter' },
    { value: 'a3', label: 'A3' },
    { value: 'a5', label: 'A5' },
  ]

  return useObserver(() => (
    <div className={styles.index}>
      <div className={styles.toolbar}>
        <Checkbox checked={store.grayPreview} onChange={(e) => (store.grayPreview = e.target.checked)}>
          黑白预览
        </Checkbox>
        <Checkbox checked={store.showGrid} onChange={store.toggleGrid} style={{ marginLeft: 16 }}>
          显示网格
        </Checkbox>
        <Select
          style={{ width: 100, marginLeft: 16 }}
          value={store.paperSize}
          onChange={store.setPaperSize}
          options={paperSizeOptions}
        />
        <div style={{ marginLeft: 16, display: 'flex', alignItems: 'center' }}>
          <span style={{ marginRight: 8 }}>缩放: {store.zoom}%</span>
          <Slider
            style={{ width: 150 }}
            min={50}
            max={200}
            value={store.zoom}
            onChange={store.setZoom}
          />
        </div>
        <button 
          style={{ marginLeft: 16, padding: '6px 16px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          onClick={store.togglePreviewMode}
        >
          {store.previewMode ? '退出预览' : '全屏预览'}
        </button>
      </div>

      <div 
        className={clsx(styles.content, store.grayPreview && styles.gray, store.showGrid && styles.grid)}
        style={{
          transform: `scale(${store.zoom / 100})`,
          transformOrigin: 'top center',
          width: store.paperSize === 'a4' ? '210mm' : 
                 store.paperSize === 'letter' ? '216mm' :
                 store.paperSize === 'a3' ? '297mm' : '148mm',
          height: store.paperSize === 'a4' ? '297mm' : 
                  store.paperSize === 'letter' ? '279mm' :
                  store.paperSize === 'a3' ? '420mm' : '210mm',
        }}
      >
        <div id="template-view">
          <Suspense fallback={<Spin />}>
            <store.template.view></store.template.view>
          </Suspense>
        </div>
      </div>
    </div>
  ))
}
