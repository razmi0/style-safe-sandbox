// @ts-check
const path = require("path");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

const prefix = "application1-";

module.exports = (env, argv) => {
    const isDev = argv.mode !== "production";
    const cssModulesLoader = {
        loader: "css-loader",
        options: {
            modules: {
                localIdentName: `${prefix}[name]__[local]`,
                exportLocalsConvention: "camelCase",
                namedExport: false,
                mode: "pure",
            },
        },
    };

    return {
        devtool: isDev ? "eval-source-map" : false,
        devServer: {
            static: "./",
            open: true,
        },
        entry: "./src/index.js",
        output: {
            filename: "bundle.js",
            path: path.resolve(__dirname, "dist"),
            publicPath: "/dist/",
            clean: true,
        },
        optimization: {
            minimize: !isDev,
            minimizer: ["...", new CssMinimizerPlugin()],
        },
        plugins: [],
        module: {
            rules: [
                {
                    oneOf: [
                        // CSS Modules pipelines
                        {
                            test: /\.module\.scss$/,
                            use: ["style-loader", cssModulesLoader, "sass-loader"],
                        },
                        {
                            test: /\.module\.css$/,
                            use: ["style-loader", cssModulesLoader],
                        },
                        // Global styles pipelines
                        {
                            test: /\.scss$/,
                            use: ["style-loader", "css-loader", "postcss-loader", "sass-loader"],
                        },
                        {
                            test: /\.css$/,
                            use: ["style-loader", "css-loader", "postcss-loader"],
                        },
                    ],
                },
            ],
        },
    };
};
