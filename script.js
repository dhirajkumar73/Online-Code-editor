const htmlInput = document.querySelector('.html-input');
const cssInput = document.querySelector('.css-input');
const jsInput = document.querySelector('.js-input');
const saveButton = document.querySelector('#save');
const outputContainer = document.querySelector('.output-container');
const outputFrame = document.querySelector('#output');
const fullButton = document.querySelector('#full');
const clearButton = document.querySelector('#clear');
const autoRunButton = document.querySelector('#autoRun');
const themeToggleButton = document.querySelector('#themeToggle');
const resetButton = document.querySelector('#reset');
const copyButtons = document.querySelectorAll('.copy');
const toast = document.querySelector('#toast');

let autoRun = true;
let debounceTimer;
let toastTimer;
let currentTheme = 'dark';

const defaultHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Live Preview</title>
  </head>
  <body>
    <h1>Hello from the Code Editor!</h1>
    <p>Update the HTML, CSS, and JS panels, then click Save & Run.</p>
  </body>
</html>`;

const defaultCss = `body {
  font-family: Arial, sans-serif;
  background: #111;
  color: #f5f5f5;
  padding: 32px;
}

h1 {
  color: #ff6b6b;
}

button {
  padding: 12px 20px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}
`;

const defaultJs = `const message = document.createElement('p');
message.textContent = 'This live preview is powered by the editor.';
document.body.appendChild(message);
`;

function debounce(callback, delay = 420) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(callback, delay);
}

function buildPreviewDocument(html, css, js) {
  const hasFullHtml = /<\s*html[\s>]/i.test(html);
  const styleTag = `<style>${css}</style>`;
  const scriptTag = `<script>${js} <\/script>`;

  if (!hasFullHtml) {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8">${styleTag}</head><body>${html}${scriptTag}</body></html>`;
  }

  const withStyle = html.replace(/<\s*\/\s*head\s*>/i, `${styleTag}</head>`);
  return withStyle.replace(/<\s*\/\s*body\s*>/i, `${scriptTag}</body>`);
}

function updatePreview() {
  const html = htmlInput.value.trim() || defaultHtml;
  const css = cssInput.value;
  const js = jsInput.value;

  outputFrame.srcdoc = buildPreviewDocument(html, css, js);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 1400);
}

function setDefaults() {
  if (!htmlInput.value.trim()) htmlInput.value = defaultHtml;
  if (!cssInput.value.trim()) cssInput.value = defaultCss;
  if (!jsInput.value.trim()) jsInput.value = defaultJs;
}

function toggleLiveRun() {
  autoRun = !autoRun;
  autoRunButton.classList.toggle('active', autoRun);
  autoRunButton.textContent = `Live Run: ${autoRun ? 'ON' : 'OFF'}`;
  if (autoRun) updatePreview();
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.body.classList.toggle('theme-light', currentTheme === 'light');
  themeToggleButton.textContent = currentTheme === 'light' ? 'Dark Theme' : 'Light Theme';
}

function clearPreview() {
  outputFrame.srcdoc = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{margin:0;font-family:Arial,sans-serif;color:#333;background:#f2f7ff;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center}.message{max-width:300px;padding:24px;border-radius:22px;background:#ffffff;border:1px solid #d6e1ff;box-shadow:0 18px 40px rgba(15,23,42,.08)}</style></head><body><div class="message"><h2>Preview Cleared</h2><p>Add code and run again or enable Live Run.</p></div></body></html>`;
}

saveButton.addEventListener('click', updatePreview);
fullButton.addEventListener('click', () => {
  outputContainer.classList.toggle('output-full-active');
  fullButton.textContent = outputContainer.classList.contains('output-full-active') ? 'Exit Full' : 'Toggle Full';
});
autoRunButton.addEventListener('click', toggleLiveRun);
themeToggleButton.addEventListener('click', toggleTheme);
resetButton.addEventListener('click', () => {
  htmlInput.value = defaultHtml;
  cssInput.value = defaultCss;
  jsInput.value = defaultJs;
  updatePreview();
  showToast('Editor reset to defaults');
});
clearButton.addEventListener('click', () => {
  clearPreview();
  showToast('Preview cleared');
});

copyButtons.forEach(button => {
  button.addEventListener('click', () => {
    const target = button.classList.contains('copy-html')
      ? htmlInput.value
      : button.classList.contains('copy-css')
      ? cssInput.value
      : jsInput.value;

    navigator.clipboard.writeText(target)
      .then(() => showToast('Code copied'))
      .catch(() => showToast('Copy failed'));
  });
});

[htmlInput, cssInput, jsInput].forEach(input => {
  input.addEventListener('input', () => {
    if (autoRun) debounce(updatePreview, 400);
  });
});

setDefaults();
updatePreview();