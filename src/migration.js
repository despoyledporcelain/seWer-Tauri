import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'

const $ = selector => document.querySelector(selector)
let ru = navigator.language.startsWith('ru')
let ready = false
let state = 'idle'
function render() {
  const t = (a, b) => ru ? a : b
  document.documentElement.lang = t('ru', 'en')
  $('#lang').textContent = t('EN', 'RU')
  $('#min').ariaLabel = t('Свернуть', 'Minimize')
  $('#close').ariaLabel = t('Закрыть', 'Close')
  $('h1').textContent = t('seWer переехал на C++', 'seWer has moved to C++')
  $('#description').textContent = t('Версия на Tauri больше не играет музыку. Чтобы продолжить слушать, открой новый seWer.', 'Playback has ended in the Tauri version. Open the new seWer to keep listening.')
  $('#action').textContent = ready ? t('Открыть seWer', 'Open seWer') :
    state === 'sent' ? t('Скачать ещё раз', 'Download again') : t('Скачать seWer для Windows', 'Download seWer for Windows')
  $('#status').textContent = ready ? t('Новый плеер уже установлен', 'The new player is installed') : {
    idle: t('Windows x64  ·  Установщик откроется в браузере', 'Windows x64  ·  Download via browser'),
    sent: t('Открой seWer-Setup.exe в загрузках браузера. Если скачивание не началось, скопируй ссылку ниже.', 'Run seWer-Setup.exe from browser downloads. If the download didn’t start, copy the link below.'),
    error: t('Не удалось открыть приложение. Скопируй ссылку в браузер.', 'Couldn’t open the app. Copy this link into your browser.')
  }[state]
  $('input').hidden = ready || state === 'idle'
  $('input').ariaLabel = t('Ссылка на установщик', 'Installer URL')
}
async function refresh() {
  ready = await invoke('installed').catch(() => false)
  render()
}
$('#action').onclick = async () => {
  $('#action').disabled = true
  try {
    await invoke(ready ? 'launch' : 'download')
    state = 'sent'
  } catch {
    ready = false
    state = 'error'
  } finally {
    $('#action').disabled = false
    render()
  }
}
$('input').onclick = event => event.target.select()
$('#lang').onclick = () => { ru = !ru; render() }
$('#min').onclick = () => invoke('controls', { close: false })
$('#close').onclick = () => invoke('controls', { close: true })
$('header').onmousedown = event => {
  if (event.button === 0 && event.target === $('header')) getCurrentWindow().startDragging()
}
window.addEventListener('focus', refresh)
render()
refresh()
