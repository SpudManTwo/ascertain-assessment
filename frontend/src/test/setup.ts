import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)

// jsdom has no layout; give scroll containers a size so the virtualizer renders rows.
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 640 })
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 800 })
HTMLElement.prototype.getBoundingClientRect = () =>
  ({ width: 800, height: 640, top: 0, left: 0, right: 800, bottom: 640, x: 0, y: 0 }) as DOMRect

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
