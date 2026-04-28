const display = document.getElementById("display");
const expression = document.getElementById("expression");
const keys = document.querySelector(".keys");

let currentInput = "0";
let firstOperand = null;
let pendingOperator = null;
let shouldResetInput = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const absValue = Math.abs(value);
  if (absValue !== 0 && (absValue >= 1e12 || absValue < 1e-7)) {
    return value.toExponential(6).replace(/\.?0+e/, "e");
  }

  return parseFloat(value.toFixed(10)).toString();
}

function getDisplayValue() {
  return Number(currentInput);
}

function updateScreen() {
  display.textContent = currentInput;
  expression.textContent =
    firstOperand !== null && pendingOperator
      ? `${formatNumber(firstOperand)} ${pendingOperator}`
      : "";
}

function inputNumber(num) {
  if (shouldResetInput) {
    currentInput = num;
    shouldResetInput = false;
    updateScreen();
    return;
  }

  currentInput = currentInput === "0" ? num : currentInput + num;
  updateScreen();
}

function inputDecimal() {
  if (shouldResetInput) {
    currentInput = "0.";
    shouldResetInput = false;
    updateScreen();
    return;
  }

  if (!currentInput.includes(".")) {
    currentInput += ".";
    updateScreen();
  }
}

function clearAll() {
  currentInput = "0";
  firstOperand = null;
  pendingOperator = null;
  shouldResetInput = false;
  updateScreen();
}

function deleteLast() {
  if (shouldResetInput) {
    currentInput = "0";
    shouldResetInput = false;
    updateScreen();
    return;
  }

  if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateScreen();
}

function calculate(a, b, operator) {
  switch (operator) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

function handleOperator(nextOperator) {
  const inputValue = getDisplayValue();

  if (firstOperand === null) {
    firstOperand = inputValue;
  } else if (pendingOperator && !shouldResetInput) {
    const result = calculate(firstOperand, inputValue, pendingOperator);
    currentInput = formatNumber(result);
    if (currentInput === "Error") {
      clearAll();
      display.textContent = "Error";
      return;
    }
    firstOperand = Number(currentInput);
  }

  pendingOperator = nextOperator;
  shouldResetInput = true;
  updateScreen();
}

function evaluate() {
  if (pendingOperator === null || firstOperand === null) {
    return;
  }

  const secondOperand = getDisplayValue();
  const result = calculate(firstOperand, secondOperand, pendingOperator);
  currentInput = formatNumber(result);

  if (currentInput === "Error") {
    clearAll();
    display.textContent = "Error";
    return;
  }

  firstOperand = null;
  pendingOperator = null;
  shouldResetInput = true;
  expression.textContent = "";
  updateScreen();
}

function pressFeedback(button) {
  if (!button) {
    return;
  }
  button.classList.add("is-pressed");
  setTimeout(() => button.classList.remove("is-pressed"), 110);
}

function triggerAction(action, value) {
  switch (action) {
    case "number":
      inputNumber(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      handleOperator(value);
      break;
    case "equals":
      evaluate();
      break;
    case "clear":
      clearAll();
      break;
    case "delete":
      deleteLast();
      break;
    default:
      break;
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  triggerAction(button.dataset.action, button.dataset.value);
  pressFeedback(button);
});

document.addEventListener("keydown", (event) => {
  const { key } = event;
  const mapped = keyToAction(key);

  if (/\d/.test(key)) {
    triggerAction("number", key);
  } else if (key === ".") {
    triggerAction("decimal");
  } else if (["+", "-", "*", "/"].includes(key)) {
    triggerAction("operator", key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    triggerAction("equals");
  } else if (key === "Backspace") {
    triggerAction("delete");
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    triggerAction("clear");
  } else {
    return;
  }

  const selector = mapped.value
    ? `button[data-action="${mapped.action}"][data-value="${mapped.value}"]`
    : `button[data-action="${mapped.action}"]`;
  const matchingButton = document.querySelector(selector);
  if (matchingButton) {
    pressFeedback(matchingButton);
  }
});

function keyToAction(key) {
  if (/\d/.test(key)) {
    return { action: "number", value: key };
  }
  if (key === ".") {
    return { action: "decimal", value: "." };
  }
  if (["+", "-", "*", "/"].includes(key)) {
    return { action: "operator", value: key };
  }
  if (key === "Enter" || key === "=") {
    return { action: "equals" };
  }
  if (key === "Backspace") {
    return { action: "delete" };
  }
  return { action: "clear" };
}

updateScreen();
