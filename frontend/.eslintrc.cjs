module.exports = {
    root: true,
    ignorePatterns: ["/dist/"],
    env: { browser: true, es2022: true },
    extends: ["eslint:recommended", "plugin:react-hooks/recommended"],
    plugins: ["react"],
    parserOptions: {
        sourceType: "module",
        ecmaFeatures: { jsx: true },
    },
    rules: {
        "react/jsx-uses-vars": "error",
    },
    overrides: [
        {
            files: ["*.config.js"],
            env: { node: true },
        },
    ],
};
