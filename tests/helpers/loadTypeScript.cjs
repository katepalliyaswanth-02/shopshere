const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");

const projectRoot = path.resolve(
  __dirname,
  "../.."
);

const sourceRoot = path.join(
  projectRoot,
  "src"
);

const moduleCache = new Map();

function resolveSourceFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];

  for (const candidate of candidates) {
    if (
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      return fs.realpathSync(candidate);
    }
  }

  throw new Error(
    `Unable to resolve source module: ${basePath}`
  );
}

function loadTypeScript(filePath) {
  const filename = resolveSourceFile(
    path.isAbsolute(filePath)
      ? filePath
      : path.join(projectRoot, filePath)
  );

  if (moduleCache.has(filename)) {
    return moduleCache.get(filename).exports;
  }

  const source = fs.readFileSync(
    filename,
    "utf8"
  );

  const result = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });

  const moduleObject = {
    exports: {},
  };

  moduleCache.set(
    filename,
    moduleObject
  );

  const nativeRequire = createRequire(filename);

  function localRequire(specifier) {
    if (specifier.startsWith("@/")) {
      return loadTypeScript(
        path.join(
          sourceRoot,
          specifier.slice(2)
        )
      );
    }

    if (specifier.startsWith(".")) {
      return loadTypeScript(
        path.resolve(
          path.dirname(filename),
          specifier
        )
      );
    }

    return nativeRequire(specifier);
  }

  try {
    const execute = new Function(
      "require",
      "module",
      "exports",
      "__filename",
      "__dirname",
      result.outputText
    );

    execute(
      localRequire,
      moduleObject,
      moduleObject.exports,
      filename,
      path.dirname(filename)
    );

    return moduleObject.exports;
  }
  catch (error) {
    moduleCache.delete(filename);
    throw error;
  }
}

module.exports = {
  loadTypeScript,
};
