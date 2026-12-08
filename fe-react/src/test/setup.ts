import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { logger } from '../lib/logger'
import { server } from './server'

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
  // testy nemají zaplevelovat výstup logy aplikace
  logger.setSink(() => undefined)
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.useRealTimers()
  document.cookie = 'JWT=; Max-Age=0; path=/'
})
afterAll(() => server.close())

// jsdom neimplementuje scrollTo (volá ho router při navigaci)
window.scrollTo = () => undefined

// jsdom neimplementuje nativní <dialog> (showModal/close), které používá varianta plain
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
}
