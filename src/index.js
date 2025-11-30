import "./styles.scss";
import "./styles.css";

// CSS Modules imports
import cardStyles from "./Card.module.scss";
import buttonStyles from "./Button.module.scss";

console.log("Card classes:", cardStyles);
console.log("Button classes:", buttonStyles);

// Apply module classes to elements
document.querySelectorAll("[data-module='card']").forEach((el) => {
    el.classList.add(cardStyles.card);
});

document.querySelectorAll("[data-module='card-title']").forEach((el) => {
    el.classList.add(cardStyles.card__title);
});

document.querySelectorAll("[data-module='button-primary']").forEach((el) => {
    el.classList.add(buttonStyles.button, buttonStyles["button--primary"]);
});

document.querySelectorAll("[data-module='button-secondary']").forEach((el) => {
    el.classList.add(buttonStyles.button, buttonStyles["button--secondary"]);
});

console.log("App loaded");
