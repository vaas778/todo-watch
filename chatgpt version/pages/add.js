import { addTask } from '../utils/storage'

const SCREEN_WIDTH = 390
const SCREEN_HEIGHT = 450
const BG = 0x000000
const FG = 0xffffff
const MUTED = 0xaaaaaa
const BTN_BG = 0x1a1a1a

const TITLE_OPTIONS = ['Buy Milk', 'Workout', 'Meeting', 'Medicine', 'Water Plants', 'Call Home']

function getNowRoundedToNextMinute() {
  const now = new Date()
  now.setSeconds(0)
  now.setMilliseconds(0)
  now.setMinutes(now.getMinutes() + 1)
  return now
}

function format(dt) {
  const y = dt.getFullYear()
  const m = String(dt.getMonth() + 1).padStart(2, '0')
  const d = String(dt.getDate()).padStart(2, '0')
  const hh = String(dt.getHours()).padStart(2, '0')
  const mm = String(dt.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

function scheduleReminderAlarm(task) {
  // alarmManager API differs slightly by runtime; try common variants.
  try {
    if (typeof alarmManager !== 'undefined' && alarmManager && alarmManager.addAlarm) {
      alarmManager.addAlarm({
        url: 'pages/reminder',
        param: JSON.stringify({ taskId: task.id }),
        date: task.reminderTime
      })
      return true
    }

    if (hmApp && hmApp.alarmManager && hmApp.alarmManager.addAlarm) {
      hmApp.alarmManager.addAlarm({
        url: 'pages/reminder',
        param: JSON.stringify({ taskId: task.id }),
        date: task.reminderTime
      })
      return true
    }
  } catch (e) {
    console.log('scheduleReminderAlarm error', e)
  }

  return false
}

Page({
  data: {
    titleIndex: 0,
    reminderDate: getNowRoundedToNextMinute(),
    titleTextWidget: null,
    timeTextWidget: null
  },

  updateLabels() {
    if (this.data.titleTextWidget) {
      this.data.titleTextWidget.setProperty(hmUI.prop.MORE, {
        text: `Task: ${TITLE_OPTIONS[this.data.titleIndex]}`
      })
    }

    if (this.data.timeTextWidget) {
      this.data.timeTextWidget.setProperty(hmUI.prop.MORE, {
        text: `Reminder: ${format(this.data.reminderDate)}`
      })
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

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 24,
      w: SCREEN_WIDTH - 40,
      h: 36,
      color: FG,
      text_size: 30,
      text: 'Add Task'
    })

    this.data.titleTextWidget = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 88,
      w: SCREEN_WIDTH - 40,
      h: 28,
      color: FG,
      text_size: 22,
      text: ''
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 126,
      w: SCREEN_WIDTH - 40,
      h: 44,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: 'Change Task Name',
      color: FG,
      text_size: 20,
      click_func: () => {
        this.data.titleIndex = (this.data.titleIndex + 1) % TITLE_OPTIONS.length
        this.updateLabels()
      }
    })

    this.data.timeTextWidget = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 188,
      w: SCREEN_WIDTH - 40,
      h: 28,
      color: FG,
      text_size: 22,
      text: ''
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 226,
      w: SCREEN_WIDTH - 40,
      h: 44,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: '+ 1 Hour',
      color: FG,
      text_size: 20,
      click_func: () => {
        this.data.reminderDate.setHours(this.data.reminderDate.getHours() + 1)
        this.updateLabels()
      }
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 278,
      w: SCREEN_WIDTH - 40,
      h: 44,
      radius: 8,
      normal_color: BTN_BG,
      press_color: 0x333333,
      text: '+ 10 Minutes',
      color: FG,
      text_size: 20,
      click_func: () => {
        this.data.reminderDate.setMinutes(this.data.reminderDate.getMinutes() + 10)
        this.updateLabels()
      }
    })

    hmUI.createWidget(hmUI.widget.BUTTON, {
      x: 20,
      y: 340,
      w: SCREEN_WIDTH - 40,
      h: 52,
      radius: 8,
      normal_color: 0x202020,
      press_color: 0x3a3a3a,
      text: 'Save Task',
      color: FG,
      text_size: 24,
      click_func: () => {
        const now = Date.now()
        const reminderTs = this.data.reminderDate.getTime()
        const finalReminder = reminderTs <= now ? now + 60000 : reminderTs

        const task = {
          id: `${now}`,
          title: TITLE_OPTIONS[this.data.titleIndex],
          reminderTime: finalReminder,
          done: false
        }

        addTask(task)
        scheduleReminderAlarm(task)

        hmApp.gotoPage({ url: 'pages/index' })
      }
    })

    hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20,
      y: 404,
      w: SCREEN_WIDTH - 40,
      h: 24,
      color: MUTED,
      text_size: 18,
      text: 'Tap Change Task Name to cycle titles.'
    })

    this.updateLabels()
  }
})
