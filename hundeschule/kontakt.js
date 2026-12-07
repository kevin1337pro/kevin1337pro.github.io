(() => {
  const form = document.getElementById("note-editor");
  if (!form) return;

  const topic = document.getElementById("thema");
  const observation = document.getElementById("situation");
  const goal = document.getElementById("ziel");
  const hint = document.getElementById("situation-hint");
  const previewTopic = document.getElementById("preview-topic");
  const previewObservation = document.getElementById("preview-observation");
  const previewGoal = document.getElementById("preview-goal");
  const goalRow = document.getElementById("preview-goal-row");
  const status = document.getElementById("download-status");
  const defaultHint = hint.textContent;
  const questions = {
    Einzeltraining: "An welcher Stelle eurer letzten Runde wurde die Leine straff? Was geschah kurz davor?",
    Welpentraining: "Welches Geräusch hat dein Welpe zuletzt bemerkt? Was hat er danach getan?",
    Tierschutzhunde: "Wann hat dein Hund bei einer Begegnung Abstand gesucht oder sich dir wieder zugewandt?",
    Alltagstraining: "Denk ans Klingeln, Warten oder Losgehen. Was hast du getan und wie hat dein Hund reagiert?",
  };

  function updatePreview() {
    const question = questions[topic.value] || defaultHint;
    if (hint.textContent !== question) hint.textContent = question;
    previewTopic.textContent = topic.value;
    previewObservation.textContent = observation.value.trim();
    previewGoal.textContent = goal.value.trim();
    goalRow.hidden = !previewGoal.textContent;
  }

  const requestedTopic = new URLSearchParams(location.search).get("thema");
  if (Array.from(topic.options).some(option => option.value === requestedTopic)) {
    topic.value = requestedTopic;
  }

  function updateNote() {
    observation.setCustomValidity("");
    status.textContent = "";
    updatePreview();
  }

  form.addEventListener("input", updateNote);
  topic.addEventListener("change", updateNote);
  window.addEventListener("pageshow", updatePreview);
  window.addEventListener("beforeprint", updatePreview);

  form.addEventListener("submit", event => {
    event.preventDefault();
    updatePreview();
    if (!previewObservation.textContent) {
      observation.setCustomValidity("Beschreibe bitte kurz, was du beobachtet hast.");
      observation.reportValidity();
      return;
    }
    if (event.submitter?.id === "print-note") {
      window.print();
      return;
    }

    const lines = ["Meine Trainingsnotiz", "", "Trainingsthema", topic.value, "", "Meine Beobachtung", previewObservation.textContent];
    if (previewGoal.textContent) lines.push("", "Mein Wunsch", previewGoal.textContent);
    const text = lines.join("\n").replace(/\r?\n/g, "\r\n");
    const file = new Blob(["\uFEFF", text, "\r\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hundeschule-trainingsnotiz.txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = "Deine Textdatei ist zum Speichern bereit.";
  });

  updatePreview();
  document.getElementById("note-fallback").hidden = true;
  document.getElementById("note-layout").hidden = false;
})();
