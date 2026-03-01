import { getTasks } from '../utils/storage'

const SCREEN_WIDTH = 390
const SCREEN_HEIGHT = 450
const BG = 0x000000
const FG = 0xffffff
const MUTED = 0xaaaaaa
const BTN_BG = 0x1a1a1a

function formatTime(ts) {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function drawTaskRow(task, index) {
  const top = 70 + index * 62
  const status = task.done ? 'DONE' : `@ ${formatTime(task.reminderTime)}`

  hmUI.createWidget(hmUI.widget.TEXT, {
    x: 20,
    y: top,
    w: SCREEN_WIDTH - 40,
    h: 24,
    color: FG,
    text_size: 24,
    text_style: hmUI.text_style.WRAP,
    text: task.title
  })

  hmUI.createWidget(hmUI.widget.TEXT, {
    x: 20,
    y: top + 28,
    w: SCREEN_WIDTH - 40,
    h: 20,
    color: MUTED,
    text_size: 18,
    text: status
  })
}

Page({
  build() {
    hmUI.setStatusBarVisible(false)

    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: SCREEN_WIDTH,
      h: SCREEN_HEIGHT,
      color: BG
    })

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 20,
      w: 220,
      h: 36,
      color: FG,
      text_size: 30,
      text: 'Todo Reminder'
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: SCREEN_WIDTH - 120,
      y: 18,
      w: 100,
      h: 38,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: '+ Add',
      color: FG,
      text_size: 20,
      click_func: () => {
        hmApp.gotoPage({
          url: 'pages/add'
        })
      }
    })

    const tasks = getTasks().sort((a, b) => a.reminderTime - b.reminderTime)

    if (!tasks.length) {
      hmUI.createWidget(hmUI.widget.TEXT, {
        x: 20,
        y: 120,
        w: SCREEN_WIDTH - 40,
        h: 40,
        color: MUTED,
        text_size: 22,
        text: 'No tasks yet'
      })
      return
    }

    const visibleTasks = tasks.slice(0, 5)
    visibleTasks.forEach((task, index) => drawTaskRow(task, index))
  }
})
