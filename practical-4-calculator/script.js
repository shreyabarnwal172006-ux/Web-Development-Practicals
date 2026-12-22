'use strict';

const firstInput = document.getElementById('first');
const secondInput = document.getElementById('second');
const errorText = document.getElementById('error');
const result = document.getElementById('result');
const historyList = document.getElementById('history');

// Each operation has a symbol and a function
const operations = {
  add: { symbol: '+', run: (a, b) => a + b },
  subtract: { symbol: '−', run: (a, b) => a - b },
  multiply: { symbol: '×', run: (a, b) => a * b },
  divide: { symbol: '÷', run: (a, b) => a / b }
};

// Removes floating-point noise, e.g. 0.1 + 0.2 shows 0.3
const format = (n) => String(Number(n.toPrecision(12)));

function showError(message, input) {
  errorText.textContent = message;
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }
  result.textContent = 'Result: —';
}

function clearErrors() {
  errorText.textContent = '';
  firstInput.removeAttribute('aria-invalid');
  secondInput.removeAttribute('aria-invalid');
}

// Returns a number, or null after showing an error
function readNumber(input, label) {
  const text = input.value.trim();
  if (text === '') {
    showError(`Please enter the ${label} number.`, input);
    return null;
  }
  const value = Number(text);
  if (!Number.isFinite(value)) {
    showError(`The ${label} value is not a valid number.`, input);
    return null;
  }
  return value;
}

function addToHistory(entry) {
  historyList.querySelector('.empty')?.remove();
  const item = document.createElement('li');
  item.textContent = entry;
  historyList.prepend(item);
  if (historyList.children.length > 10) historyList.lastElementChild.remove();
}

function calculate(name) {
  clearErrors();
  const a = readNumber(firstInput, 'first');
  if (a === null) return;
  const b = readNumber(secondInput, 'second');
  if (b === null) return;

  if (name === 'divide' && b === 0) {
    showError('Cannot divide by zero.', secondInput);
    return;
  }

  const { symbol, run } = operations[name];
  const answer = run(a, b);
  if (!Number.isFinite(answer)) {
    showError('The result is too large to display.');
    return;
  }

  result.textContent = `Result: ${format(answer)}`;
  // Restart the animation
  result.classList.remove('updated');
  void result.offsetWidth;
  result.classList.add('updated');
  addToHistory(`${format(a)} ${symbol} ${format(b)} = ${format(answer)}`);
}

document.querySelectorAll('[data-op]').forEach((button) => {
  button.addEventListener('click', () => calculate(button.dataset.op));
});

// Clear resets the inputs, result and history
document.getElementById('clear').addEventListener('click', () => {
  document.getElementById('calc-form').reset();
  clearErrors();
  result.textContent = 'Result: —';
  historyList.innerHTML = '<li class="empty">No calculations yet.</li>';
  firstInput.focus();
});

// Enter key must not reload the page
document.getElementById('calc-form').addEventListener('submit', (event) => event.preventDefault());
