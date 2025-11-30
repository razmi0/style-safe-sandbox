// @ts-check
const selectorParser = require("postcss-selector-parser");
const prefixer = require("postcss-prefix-selector");

/**
 * the selector used for global css isolation (single-spa container).
 */
const PREFIX = "#single-spa-application\\:\\@org-name\\/project-name";

/**
 * level of severity for the selector linter.
 * do not apply on css modules. they will always throw.
 * - error : block the build/file.
 * - warn : continue the build.
 *
 * @type {"warn" | "error"}
 */
const LEVEL = "warn";

/**
 * forbidden selectors.
 *
 * add new tags here to filter them.
 */
const FORBIDDEN = new Set(["html", "body", "*"]);

const isClassSelector = (selector) => selector.trim().startsWith(".");
const isIdSelector = (selector) => selector.trim().startsWith("#");

const selectorLinter = () => ({
    postcssPlugin: "postcss-selector-linter",
    // 1. called once per file scss css file
    prepare(result) {
        return {
            // 2. called for each rule in file
            Rule(rule) {
                if (isClassSelector(rule.selector)) return;
                if (isIdSelector(rule.selector)) return;

                const logLevels = {
                    warn: (...args) => {
                        result.warn(...args);
                    },
                    error: (...args) => {
                        throw rule.error(...args);
                    },
                };

                const log = logLevels[LEVEL];

                // 3. parse the rule selector (e.g : html > .card)
                selectorParser((selectors) => {
                    // 4. walk the selector tree ( class, combinator, tag, etc )
                    selectors.walk((node) => {
                        let forbidden = null;

                        if (node.type === "universal") {
                            forbidden = "*";
                        } else if (node.type === "tag" && FORBIDDEN.has(node.value)) {
                            forbidden = node.value;
                        }

                        if (forbidden) {
                            log(`Selector "${forbidden}" is forbidden (breaks microfrontend isolation)`, {
                                plugin: "postcss-selector-linter",
                                node: rule,
                            });
                        }
                    });
                }).processSync(rule.selector);
            },
        };
    },
});

selectorLinter.postcss = true;

module.exports = {
    plugins: [selectorLinter, prefixer({ prefix: PREFIX })],
};
