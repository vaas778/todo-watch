import { getTasks, updateTask } from '../utils/storage'

const SCREEN_WIDTH = 390
const SCREEN_HEIGHT = 450
const BG = 0x000000
const FG = 0xffffff
const MUTED = 0xaaaaaa
const BTN_BG = 0x1a1a1a

function getTaskById(id) {
  const tasks = getTasks()
  return tasks.find((t) => t.id === id)
}

function triggerVibration() {
  // Runtime compatibility for vibration API.
  try {
    if (hmApp && hmApp.vibrate) {
      hmApp.vibrate(2)
      return
    }
  } catch (e) {
    console.log('vibrate hmApp.vibrate failed', e)
  }

  try {
    if (hmApp && hmApp.startVibrate) {
      hmApp.startVibrate({ mode: 0 })
    }
  } catch (e) {
    console.log('vibrate hmApp.startVibrate failed', e)
  }
}

function addAlarmForTask(taskId, nextTime) {
  try {
    if (typeof alarmManager !== 'undefined' && alarmManager && alarmManager.addAlarm) {
      alarmManager.addAlarm({
        url: 'pages/reminder',
        param: JSON.stringify({ taskId }),
        date: nextTime
      })
      return
    }

    if (hmApp && hmApp.alarmManager && hmApp.alarmManager.addAlarm) {
      hmApp.alarmManager.addAlarm({
        url: 'pages/reminder',
        param: JSON.stringify({ taskId }),
        date: nextTime
      })
    }
  } catch (e) {
    console.log('addAlarmForTask error', e)
  }
}

function rescheduleOneHour(task) {
  const nextTime = Date.now() + 60 * 60 * 1000
  updateTask({
    ...task,
    reminderTime: nextTime,
    done: false
  })
  addAlarmForTask(task.id, nextTime)
}

Page({
  data: {
    taskId: ''
  },

  onInit(param) {
    try {
      if (param) {
        const parsed = JSON.parse(param)
        this.data.taskId = parsed.taskId || ''
      }
    } catch (e) {
      console.log('onInit param parse error', e)
    }
  },

  build() {
    hmUI.setStatusBarVisible(false)

    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: SCREEN_WIDTH,
      h: SCREEN_HEIGHT,
      color: BG
    })

    const task = getTaskById(this.data.taskId)
    const title = task ? task.title : 'Task Reminder'

    triggerVibration()

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 72,
      w: SCREEN_WIDTH - 40,
      h: 70,
      color: FG,
      text_size: 30,
      text_style: hmUI.text_style.WRAP,
      text: title
    })

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 150,
      w: SCREEN_WIDTH - 40,
      h: 24,
      color: MUTED,
      text_size: 20,
      text: 'Reminder time reached'
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 220,
      w: SCREEN_WIDTH - 40,
      h: 52,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: 'Done',
      color: FG,
      text_size: 24,
      click_func: () => {
        if (task) {
          updateTask({ ...task, done: true })
        }
        hmApp.gotoPage({ url: 'pages/index' })
      }
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 286,
      w: SCREEN_WIDTH - 40,
      h: 52,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: 'Remind in 1 Hour',
      color: FG,
      text_size: 24,
      click_func: () => {
        if (task) {
          rescheduleOneHour(task)
        }
        hmApp.gotoPage({ url: 'pages/index' })
      }
    })
  }
})
