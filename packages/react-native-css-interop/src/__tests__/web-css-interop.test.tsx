/**
 * @jest-environment jsdom
 */

import { render } from "@testing-library/react-native";

import { cssInterop } from "../runtime/web/api";

test("does not mutate a style array on web", () => {
  const Base = jest.fn((_props: Record<string, unknown>) => null);
  const Component = cssInterop(Base, { className: "style" });

  const style = [{ padding: 1 }];
  const { rerender } = render(<Component className="text-red" style={style} />);
  rerender(<Component className="text-blue" style={style} />);

  expect(style).toStrictEqual([{ padding: 1 }]);
  expect(Base.mock.lastCall?.[0].style).toStrictEqual([
    { padding: 1 },
    { $$css: true, "text-blue": "text-blue" },
  ]);
});
