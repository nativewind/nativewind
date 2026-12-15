import { screen } from "@testing-library/react-native";
import { View } from "react-native-css/components";

import { render } from "../test-utils";

afterEach(() => {
  jest.restoreAllMocks();
});

describe("render cache busting", () => {
  test.each([
    ["a later millisecond", false],
    ["the same millisecond", true],
  ] as const)(
    "a second render in %s compiles its own classes",
    async (_label, sameMillisecond) => {
      if (sameMillisecond) {
        jest.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
      }

      await render(<View testID="first" className="left-0" />);
      if (!sameMillisecond) {
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      await render(<View testID="second" className="left-1" />);

      expect(screen.getByTestId("second").props.style).toStrictEqual({
        left: 3.5,
      });
    },
  );
});
