// @ts-check
const selectorParser = require("postcss-selector-parser");
const prefixer = require("postcss-prefix-selector");

// ------------------------------------------------------------
// Adding a rule checklist :
// - [ ] type to the RULES Set
// - [ ] corresponding level to the level object
// - [ ] corresponding message to the warnMessage function
// - [ ] new case to the selectorLinter function
// ------------------------------------------------------------

/**
 * rules to enforce. Remove from Set to disable.
 *
 * - "tag" - Avoid HTML tag selectors.
 * - "universal" - Avoid universal selector.
 * - "root" - Avoid :root. For variables, use a parent element instead.
 */
const RULES = new Set(["tag", "universal", "root" /** add a new rule here */]);

/**
 * The selector used for application isolation (single-spa container).
 */
const PREFIX = "#single-spa-application\\:\\@org-name\\/project-name";

/**
 * the link to the BEM documentation.
 */
const LINK = "https://getbem.com/introduction/";

const warnMessage = (type, name) => {
    const messages = {
        tag: `"${name}" - Avoid HTML tag selectors. Consider using BEM methodology`,
        universal: `"*" - Avoid universal selector`,
        root: `" :root" - Avoid :root. For variables, use a parent element instead`,
        //...
        // add a new message here
    };
    return `\n\n${messages[type]} See: ${LINK}`;
};

const levels = {
    tag: "warn",
    universal: "warn",
    root: "warn",
    //...
    // add a level for new rule here
};

/**
 * check if a selector is pure class-based in order to skip it.
 *
 * e.g pure : .foo, .foo.bar, .foo .bar, .foo > .bar
 */
const isPureClassSelector = (selector) => {
    // replacing all whitespace with a single space (single space is operational) + trim
    const cleaned = selector.replace(/\s+/g, " ").trim();
    // pure when starts with . and only contains ., alphanumeric, -, _, whitespace, >, +, ~
    return cleaned.startsWith(".") && /^[.\w\-_\s>+~,]+$/.test(cleaned);
};

const selectorLinter = () => ({
    postcssPlugin: "postcss-selector-linter",
    prepare(result) {
        return {
            Rule(rule) {
                // skip keyframes and pure class selectors
                if (rule.parent?.name === "keyframes") return;
                if (isPureClassSelector(rule.selector)) return;

                const levelCbs = {
                    error: (node) => {
                        throw new Error(warnMessage(node.type, node.value));
                    },
                    warn: (node) => result.warn(warnMessage(node.type, node.value), { node: rule }),
                    info: (node) => console.log(warnMessage(node.type, node.value), { node: rule }),
                };

                selectorParser((selectors) => {
                    // walking the AST => visiting each node in the selector
                    selectors.walk((node) => {
                        switch (node.type) {
                            case "tag":
                                if (RULES.has("tag")) levelCbs[levels.tag](node);
                                break;
                            case "universal":
                                if (RULES.has("universal")) levelCbs[levels.universal](node);
                                break;
                            case "pseudo":
                                if (RULES.has("root") && node.value === ":root")
                                    levelCbs[levels.root]({ type: "root", value: node.value });
                                break;
                            // ...
                            // add a new case here
                        }
                    });
                }).processSync(rule.selector);
            },
        };
    },
});

selectorLinter.postcss = true;

module.exports = {
    plugins: [selectorLinter, prefixer({ prefix: PREFIX, exclude: ["body", "html", ":root"] })],
};
