const form = document.getElementById("coverLetterForm");
const generateBtn = document.getElementById("generateBtn");
const generateBtnText = document.getElementById("generateBtnText");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const formMessage = document.getElementById("formMessage");
const copyMessage = document.getElementById("copyMessage");
const jobDescription = document.getElementById("jobDescription");
const characterCount = document.getElementById("characterCount");
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const letterContent = document.getElementById("letterContent");

const fields = ["name", "role", "company", "skills", "jobDescription"];

jobDescription.addEventListener("input", () => {
  characterCount.textContent = `${jobDescription.value.length} / 2500`;
});

function setView(view) {
  emptyState.classList.toggle("hidden", view !== "empty");
  loadingState.classList.toggle("hidden", view !== "loading");
  letterContent.classList.toggle("hidden", view !== "letter");
}

function getFormData() {
  return {
    name: document.getElementById("name").value.trim(),
    role: document.getElementById("role").value.trim(),
    company: document.getElementById("company").value.trim(),
    skills: document.getElementById("skills").value.trim(),
    jobDescription: jobDescription.value.trim()
  };
}

function validate(data) {
  let isValid = true;
  fields.forEach((fieldName) => {
    const input = document.getElementById(fieldName);
    const empty = !data[fieldName];
    input.classList.toggle("input-error", empty);
    if (empty) isValid = false;
  });
  return isValid;
}

fields.forEach((fieldName) => {
  document.getElementById(fieldName).addEventListener("input", (event) => {
    event.target.classList.remove("input-error");
    formMessage.textContent = "";
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  copyMessage.textContent = "";

  const data = getFormData();

  if (!validate(data)) {
    formMessage.textContent = "Please complete all fields before generating your cover letter.";
    return;
  }

  generateBtn.disabled = true;
  generateBtnText.textContent = "Generating...";
  copyBtn.disabled = true;
  setView("loading");

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to generate the cover letter.");
    }

    letterContent.textContent = result.coverLetter;
    setView("letter");
    copyBtn.disabled = false;
    letterContent.focus();
  } catch (error) {
    setView("empty");
    formMessage.textContent = error.message;
  } finally {
    generateBtn.disabled = false;
    generateBtnText.textContent = "Generate Cover Letter";
  }
});

copyBtn.addEventListener("click", async () => {
  const text = letterContent.textContent.trim();
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    copyMessage.textContent = "Cover letter copied to clipboard.";
    copyBtn.innerHTML = "<span>✓</span> Copied";

    setTimeout(() => {
      copyMessage.textContent = "";
      copyBtn.innerHTML = "<span>⧉</span> Copy";
    }, 2200);
  } catch {
    copyMessage.textContent = "Copy failed. Select the letter and copy it manually.";
  }
});

clearBtn.addEventListener("click", () => {
  form.reset();
  fields.forEach((fieldName) => {
    document.getElementById(fieldName).classList.remove("input-error");
  });
  characterCount.textContent = "0 / 2500";
  formMessage.textContent = "";
  copyMessage.textContent = "";
  letterContent.textContent = "";
  copyBtn.disabled = true;
  copyBtn.innerHTML = "<span>⧉</span> Copy";
  setView("empty");
  document.getElementById("name").focus();
});
