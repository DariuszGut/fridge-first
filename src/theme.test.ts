import { ADD_SIZE, addButtonBottom, messageBottom } from './theme';

// The same iPhone reports a different bottom inset inside a tab (with the tab bar) and outside of it.
describe('messages on the iPhone', () => {
  it.each([
    ['with a home bar', 34, 83],
    ['with a home button', 0, 49],
  ])('leave the add button uncovered on a phone %s', (_, outside, inside) => {
    const buttonTop = addButtonBottom(inside) + ADD_SIZE;
    expect(addButtonBottom(inside)).toBeGreaterThan(inside);
    expect(messageBottom(outside) - buttonTop).toBeGreaterThanOrEqual(8);
    expect(messageBottom(outside) - buttonTop).toBeLessThanOrEqual(20);
  });
});
