import { interopComponents, remapProps } from "./api";

export function registerImageBackground(type: any) {
  remapProps(type, {
    className: "style",
    imageClassName: "imageStyle",
  });
}

/**
 * React Native 0.88 deprecated `ImageBackground` and warns as soon as the export is read.
 * To avoid the warning in apps that don't use it, only register it once it is rendered.
 */
export function maybeRegisterImageBackground(type: any) {
  if (
    typeof type === "function" &&
    (type.displayName || type.name) === "ImageBackground" &&
    // React Native's is a class. Others, like the one from expo-image, are functions
    type.prototype?.isReactComponent &&
    !interopComponents.has(type) &&
    type === require("react-native").ImageBackground
  ) {
    registerImageBackground(type);
  }
}
