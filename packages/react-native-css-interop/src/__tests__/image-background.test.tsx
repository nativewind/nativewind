/** @jsxImportSource test */
import { View } from "react-native";

import { opaqueStyles, render, screen, setupAllComponents } from "test";

const testID = "react-native-css-interop";
const ReactNative = require("react-native");

let reads = 0;
const descriptor = Object.getOwnPropertyDescriptor(
  ReactNative,
  "ImageBackground",
)!;

beforeAll(() => {
  // React Native 0.88 logs a deprecation warning when this export is read
  Object.defineProperty(ReactNative, "ImageBackground", {
    ...descriptor,
    get: () => {
      reads++;
      return descriptor.get!.call(ReactNative);
    },
  });
  setupAllComponents();
});

afterAll(() => {
  Object.defineProperty(ReactNative, "ImageBackground", descriptor);
});

test("is not read by apps that don't use it", () => {
  render(<View testID={testID} className="bg-black" />);

  expect(reads).toBe(0);
});

test("is not read for another component with the same name", () => {
  function ImageBackground(props: { className?: string }) {
    return <View testID={testID} {...props} />;
  }
  render(<ImageBackground className="bg-black" />);

  expect(reads).toBe(0);
});

test("maps className and imageClassName when rendered", () => {
  const { ImageBackground } = ReactNative;
  render(
    <ImageBackground source={{}} className="bg-black" imageClassName="m-1" />,
  );

  const { props } = screen.UNSAFE_getByType(ImageBackground);
  expect(props).not.toHaveProperty("className");
  expect(props).not.toHaveProperty("imageClassName");
  expect(opaqueStyles.get(props.style)).toMatchObject({
    classNames: ["bg-black"],
  });
  expect(opaqueStyles.get(props.imageStyle)).toMatchObject({
    classNames: ["m-1"],
  });
});
