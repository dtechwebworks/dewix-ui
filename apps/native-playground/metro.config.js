const path = require("path");
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const singletonPackages = ["react", "react-native"];

const config = {
  watchFolders: [workspaceRoot],
  resolver: {
    nodeModulesPaths: [
      path.resolve(projectRoot, "node_modules"),
      path.resolve(workspaceRoot, "node_modules"),
    ],
    unstable_enableSymlinks: true,
    resolveRequest: (context, moduleName, platform) => {
      if (
        singletonPackages.some(
          (pkg) => moduleName === pkg || moduleName.startsWith(`${pkg}/`)
        )
      ) {
        return context.resolveRequest(
          { ...context, originModulePath: path.join(projectRoot, "index.js") },
          moduleName,
          platform
        );
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(projectRoot), config);