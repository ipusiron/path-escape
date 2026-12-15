import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { read } from './load.js';

test('ヘルプの中でフォーカスを循環し、閉じたらボタンへ戻す', () => {
  const element = () => ({
    dataset: {},
    addEventListener(type, handler) { this[type] = handler; },
    focus() { document.activeElement = this; },
  });
  const open = element(), close = element(), link = element(), modal = element();
  const items = [close, link];
  const content = { querySelectorAll: () => items, contains: el => items.includes(el) };
  modal.querySelector = s => s === '.help-close' ? close : content;
  modal.classList = new Set(['hidden']);
  modal.classList.contains = modal.classList.has;
  modal.classList.remove = modal.classList.delete;
  const document = {
    ...element(), body: { style: {} },
    getElementById: id => id === 'help-btn' ? open : modal,
  };
  vm.runInNewContext(read('js/script.js') + '\ninitHelp();', { document, window: {} });
  open.click();
  assert.equal(document.activeElement, close);
  let blocked = 0;
  const tab = shiftKey => document.keydown({ key: 'Tab', shiftKey, preventDefault() { blocked++; } });
  tab(true);
  assert.equal(document.activeElement, link);
  tab(false);
  assert.equal(document.activeElement, close);
  assert.equal(blocked, 2);
  modal.click({ target: content });
  assert.equal(document.body.style.overflow, 'hidden');
  document.keydown({ key: 'Escape' });
  assert.equal(document.activeElement, open);
  assert.equal(document.body.style.overflow, '');
  tab(false);
  assert.equal(blocked, 2);
});
