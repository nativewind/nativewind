module.exports = function () {
  return {
    plugins: [
      require("./dist/babel-plugin").default,
      [
        // Require the plugin so it resolves from this package, not from the
        // consumer's Babel root, which cannot see it under isolated installs
        // (pnpm/Bun) since it is not the app's own dependency.
        require("@babel/plugin-transform-react-jsx"),
        {
          runtime: "automatic",
          importSource: "react-native-css-interop",
        },
      ],
      // Reanimated 4 forwards to Worklets; Reanimated 3 keeps its own plugin.
      "react-native-reanimated/plugin",
    ],
  };
};
