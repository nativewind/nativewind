"use client";

import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TextInput,
  TouchableHighlight,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  VirtualizedList,
} from "react-native";

import { cssInterop, remapProps } from "./api";
import { registerImageBackground } from "./image-background";

cssInterop(Image, { className: "style" });
cssInterop(Pressable, { className: "style" });
cssInterop(Switch, { className: "style" });
cssInterop(Text, { className: "style" });
cssInterop(TouchableHighlight, { className: "style" });
cssInterop(TouchableOpacity, { className: "style" });
cssInterop(TouchableWithoutFeedback, { className: "style" });
cssInterop(View, { className: "style" });
cssInterop(ActivityIndicator, {
  className: { target: "style", nativeStyleToProp: { color: true } },
});
cssInterop(StatusBar, {
  className: { target: false, nativeStyleToProp: { backgroundColor: true } },
});
cssInterop(ScrollView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});
cssInterop(TextInput, {
  className: { target: "style", nativeStyleToProp: { textAlign: true } },
});

remapProps(FlatList, {
  className: "style",
  ListFooterComponentClassName: "ListFooterComponentStyle",
  ListHeaderComponentClassName: "ListHeaderComponentStyle",
  columnWrapperClassName: "columnWrapperStyle",
  contentContainerClassName: "contentContainerStyle",
});
// On native this is done by wrapJSX, once an ImageBackground is rendered
if (Platform.OS === "web") {
  registerImageBackground(ImageBackground);
}
remapProps(KeyboardAvoidingView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});
remapProps(VirtualizedList, {
  className: "style",
  ListFooterComponentClassName: "ListFooterComponentStyle",
  ListHeaderComponentClassName: "ListHeaderComponentStyle",
  contentContainerClassName: "contentContainerStyle",
});

try {
  const SafeAreaView = require("react-native-safe-area-context").SafeAreaView;
  cssInterop(SafeAreaView, {
    className: "style",
  });
} catch {}
