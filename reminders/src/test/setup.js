import '@testing-library/jest-dom/vitest';

/**
 * 为 jsdom 补齐 matchMedia，供主题 hook 使用。
 */
if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    media: '',
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  });
}
