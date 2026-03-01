import { createWidget, widget, align } from '@zos/ui'
import { setPageBrightTime } from '@zos/display'
import { push } from '@zos/router'

Page({
  build() {
    setPageBrightTime({ brightTime: 60000 })

    // Background
    createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: 466,
      h: 466,
      color: 0x000000
    })

    // Title
    createWidget(widget.TEXT, {
      x: 0,
      y: 120,
      w: 466,
      h: 40,
      text: 'Todo App',
      text_size: 32,
      color: 0xffffff,
      align_h: align.CENTER_H
    })

    // Add Task Button
    createWidget(widget.BUTTON, {
      x: 133,
      y: 240,
      w: 200,
      h: 60,
      text: 'Add Task',
      click_func: () => {
        push({
          url: 'page/add'
        })
      }
    })
  }
})