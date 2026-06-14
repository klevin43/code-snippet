const TAB_SIZE = 4;
let tab = '';
for(let i = 0; i < TAB_SIZE; i++) {
  tab += ' ';
}

const LANGUAGES = {
  python: "Python",
  bash: "Bash",
  plaintext: "Plain Text",
}

let codeblock = document.getElementById("codeblock");
let editor = document.getElementById("editor");
let outputCodeblock = document.getElementById("output-codeblock");
let outputEditor = document.getElementById("output-editor");

let saveButton = document.getElementById("save");
let langSelect = document.getElementById("lang-select");
let showOutputCheck = document.getElementById("show-output-check");

let snippetDiv = document.getElementById("snippet");
let allSnippetDiv = document.getElementById("all-snippet");
let outputDiv = document.getElementById("output-div");

let savePanel = document.getElementById("savepanel");

let scaleRange = document.getElementById("scalerange");
let scaleText = document.getElementById("scaletext");

let imgWidthPreview = document.getElementById("imgwidth");
let imgHeightPreview = document.getElementById("imgheight");

let fileNameInput = document.getElementById("filename");

function showElement(element, showDisplayValue = "flex") {
  element.style.display = showDisplayValue;
}

function hideElement(element) {
  element.style.display = "none";
}

function setElementVisibility(element, visible, showDisplayValue = "flex") {
  if (!visible) {
    hideElement(element);
    return;
  }
  showElement(element, showDisplayValue);
}

function updateHighlight(codeblock) {
  codeblock.removeAttribute("data-highlighted");
  hljs.highlightElement(codeblock);
}

function updateText(codeblock, editor) {
  const text = editor.value;
  codeblock.innerHTML = text;
  if(text.length == 0 || text[text.length - 1] == '\n')
    codeblock.innerHTML += ' ';
  updateHighlight(codeblock);
}

function changeLanguage(codeblock, editor, lang) {
  codeblock.classList.forEach((value, _, classList) => {
    if (!value.startsWith("language-"))
      return;
    classList.remove(value);
  });
  codeblock.classList.add(`language-${lang}`);
  updateText(codeblock, editor);
}

function saveElementImage(element, saveName, scale) {
  const rect = element.getBoundingClientRect();
  htmlToImage.toPng(element, {
    backgroundColor: 'transparent',
    canvasWidth: rect.width * scale,
    canvasHeight: rect.height * scale
  }).then(function(dataUrl) {
    const link = document.createElement('a');
    link.download = saveName + '.png';
    link.href = dataUrl;
    link.click();
  });
}

function updateScalePreviewSize(element, scale) {
  const rect = element.getBoundingClientRect();
  imgWidthPreview.innerText = "Width: " + Math.trunc(rect.width * scale);
  imgHeightPreview.innerText = "Height: " + Math.trunc(rect.height * scale);
}

function showSavePanel() {
  showElement(savePanel);
  updateScalePreviewSize(snippetDiv, Number(scaleRange.value));
  fileNameInput.focus();
  fileNameInput.select();
}

function hideSavePanel() {
  hideElement(savePanel);
}

// Updating text in the <code> element when textarea receive input
editor.addEventListener("input", event => {
  updateText(codeblock, editor);
});
outputEditor.addEventListener("input", event => {
  updateText(outputCodeblock, outputEditor);
});

const tabBehOverride = (codeblock, editor) => {
  return event => {
    if(event.key != 'Tab') {
      return;
    }
    if (event.shiftKey) {
      event.preventDefault();
      return;
    }
    let start = editor.selectionStart;
    let left = editor.value.slice(0, start);
    let right = editor.value.slice(start, editor.value.length);
    editor.value = left + tab + right;
    updateText(codeblock, editor);
    editor.setSelectionRange(start + TAB_SIZE, start + TAB_SIZE);
    event.preventDefault();
  };
}

// Removing tab default behavior from textarea
editor.addEventListener("keydown", tabBehOverride(codeblock, editor));
outputEditor.addEventListener("keydown", tabBehOverride(outputCodeblock, outputEditor));

// Modifying ctrl-s save behavior shortcut
document.addEventListener("keydown", event => {
  if (event.key == 's') {
    if (!event.ctrlKey)
      return;
    showSavePanel();
    event.preventDefault();
  }
  if (event.key == "Escape") {
    hideSavePanel();
  }
});

const save = () => saveElementImage(allSnippetDiv, fileNameInput.value, Number(scaleRange.value));

// Registering save event
saveButton.addEventListener("click", save);
fileNameInput.addEventListener("keydown", event => {
  if (event.key != "Enter")
    return;
  if (event.altKey || event.shiftKey || event.ctrlKey)
    return;
  save();
});

langSelect.addEventListener("change", _ => changeLanguage(codeblock, editor, langSelect.value));
showOutputCheck.addEventListener("change", _ => setElementVisibility(outputDiv, showOutputCheck.checked));

// Changing the scaleText.innerHTML to show the selected scale
scaleRange.addEventListener("input", event => {
  scaleText.innerHTML = 'x' + scaleRange.value;
  updateScalePreviewSize(snippetDiv, Number(scaleRange.value));
});

for (const [langId, langName] of Object.entries(LANGUAGES)) {
  const selectElement = document.createElement("option");
  selectElement.value = langId;
  selectElement.innerText = langName;
  langSelect.appendChild(selectElement);
}

changeLanguage(codeblock, editor, langSelect.value);
editor.value = 'print("Hello, World!")';
outputEditor.value = 'Hello, World!';
updateText(codeblock, editor);
updateText(outputCodeblock, outputEditor);
updateHighlight(outputCodeblock);
hideSavePanel();
hideElement(outputDiv);
