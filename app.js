const fileInput = document.getElementById("fileInput");
const downloadButton = document.getElementById("downloadButton");
const statusMessage = document.getElementById("statusMessage");
const editorRoot = document.getElementById("editorRoot");

let currentData = null;
let currentFileName = "edited.json";

fileInput.addEventListener("change", handleFileSelection);
downloadButton.addEventListener("click", downloadJson);

function handleFileSelection(event) {
  const [file] = event.target.files || [];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      currentData = parsed;
      currentFileName = buildDownloadName(file.name);
      renderEditor();
      downloadButton.disabled = false;
      setStatus(`Loaded ${file.name}`);
    } catch (error) {
      currentData = null;
      downloadButton.disabled = true;
      editorRoot.replaceChildren();
      setStatus("Invalid JSON file. Please upload a valid .json file.");
      console.error(error);
    }
  };

  reader.readAsText(file, "utf-8");
}

function renderEditor() {
  editorRoot.replaceChildren();

  const rootTitle = Array.isArray(currentData) ? "Root Array" : "Root Object";
  editorRoot.appendChild(createNode(currentData, [], rootTitle));
}

function createNode(value, path, label) {
  if (isObject(value) || Array.isArray(value)) {
    return createGroup(value, path, label);
  }

  return createFieldRow(label, value, path);
}

function createGroup(value, path, label) {
  const card = document.createElement("section");
  card.className = "group-card";

  const header = document.createElement("div");
  header.className = "group-header";

  const title = document.createElement("p");
  title.className = "group-title";
  title.textContent = label;

  header.appendChild(title);

  const body = document.createElement("div");
  body.className = "group-body";

  if (Array.isArray(value) && value.length === 0) {
    body.appendChild(createNote("Empty array"));
  }

  if (isObject(value) && Object.keys(value).length === 0) {
    body.appendChild(createNote("Empty object"));
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const nextLabel = `Item ${index + 1}`;
      body.appendChild(createNode(item, [...path, index], nextLabel));
    });
  } else {
    Object.entries(value).forEach(([key, nestedValue]) => {
      body.appendChild(createNode(nestedValue, [...path, key], key));
    });
  }

  card.append(header, body);
  return card;
}

function createFieldRow(label, value, path) {
  const row = document.createElement("div");
  row.className = "field-row";

  const key = document.createElement("div");
  key.className = "field-key";
  key.textContent = label;

  const control = createInputControl(value, path);

  row.append(key, control);
  return row;
}

function createInputControl(value, path) {
  if (typeof value === "boolean") {
    const select = document.createElement("select");
    select.className = "field-control";

    [true, false].forEach((optionValue) => {
      const option = document.createElement("option");
      option.value = String(optionValue);
      option.textContent = String(optionValue);
      option.selected = optionValue === value;
      select.appendChild(option);
    });

    select.addEventListener("change", () => updateValue(path, select.value === "true"));
    return select;
  }

  if (typeof value === "number") {
    const input = document.createElement("input");
    input.className = "field-control";
    input.type = "number";
    input.value = String(value);
    input.addEventListener("input", () => {
      const nextValue = input.value === "" ? 0 : Number(input.value);
      updateValue(path, nextValue);
    });
    return input;
  }

  if (value === null) {
    const input = document.createElement("input");
    input.className = "field-control";
    input.type = "text";
    input.value = "";
    input.placeholder = "null";
    input.addEventListener("input", () => updateValue(path, input.value));
    return input;
  }

  if (typeof value === "string" && (value.includes("\n") || /<[a-z][\s\S]*?>/i.test(value))) {
    const textarea = document.createElement("textarea");
    textarea.className = "field-control";
    textarea.value = value;
    textarea.addEventListener("input", () => updateValue(path, textarea.value));
    return textarea;
  }

  const input = document.createElement("input");
  input.className = "field-control";
  input.type = "text";
  input.value = value == null ? "" : String(value);
  input.addEventListener("input", () => updateValue(path, input.value));
  return input;
}

function createNote(text) {
  const note = document.createElement("p");
  note.className = "field-note";
  note.textContent = text;
  return note;
}

function updateValue(path, value) {
  if (!Array.isArray(path) || path.length === 0) {
    currentData = value;
    return;
  }

  let target = currentData;

  for (let index = 0; index < path.length - 1; index += 1) {
    target = target[path[index]];
  }

  target[path[path.length - 1]] = value;
}

function downloadJson() {
  if (currentData == null) {
    return;
  }

  const blob = new Blob([JSON.stringify(currentData, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = currentFileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus(`Downloaded ${currentFileName}`);
}

function buildDownloadName(fileName) {
  const dotIndex = fileName.lastIndexOf(".");

  if (dotIndex === -1) {
    return `${fileName}-edited.json`;
  }

  return `${fileName.slice(0, dotIndex)}-edited.json`;
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function setStatus(message) {
  statusMessage.textContent = message;
}