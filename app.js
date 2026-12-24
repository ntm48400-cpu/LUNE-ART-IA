
const $ = id => document.getElementById(id);

let currentMode = "assistant";
let attachmentText = "";
let calcExpression = "";
let quizIndex = 0;
let quizScore = 0;

const quizQuestions = [
  {q:"Quel langage structure une page web ?",a:["CSS","HTML","Python"],correct:1},
  {q:"Quel langage rend une page interactive ?",a:["JavaScript","SQL","HTML"],correct:0},
  {q:"Que signifie CSS ?",a:["Computer Style System","Cascading Style Sheets","Code System"],correct:1},
  {q:"Quel langage gère les bases de données ?",a:["SQL","CSS","HTML"],correct:0},
  {q:"Combien font 8 × 7 ?",a:["54","56","64"],correct:1}
];

// NAVIGATION
function showPage(name) {
  document.querySelectorAll(".page").forEach(page =>
    page.classList.remove("active-page")
  );

  const page = $(name + "Page");
  if (page) page.classList.add("active-page");

  document.querySelectorAll(".nav[data-page]").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
  });

  const names = {
    chat:"NEURAL CHAT",
    code:"CODE LAB",
    study:"ACADEMY",
    writer:"WRITER STUDIO",
    calculator:"CALCULATOR",
    knowledge:"KNOWLEDGE BASE"
  };

  $("pageName").textContent = names[name] || name.toUpperCase();
  $("sidebar").classList.remove("open");
}

// HISTORIQUE
function renderHistory() {
  const history = $("history");
  history.innerHTML = "";

  LunarDB.data.conversations.forEach(conversation => {
    const item = document.createElement("div");
    item.className = "history-item" +
      (conversation.id === LunarDB.data.currentId ? " selected" : "");

    const title = document.createElement("span");
    title.textContent = conversation.title;

    const rename = document.createElement("button");
    rename.textContent = "✎";
    rename.title = "Renommer";

    rename.addEventListener("click", event => {
      event.stopPropagation();
      LunarDB.rename(conversation.id);
      renderHistory();
    });

    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.title = "Supprimer";

    remove.addEventListener("click", event => {
      event.stopPropagation();

      if (confirm("Supprimer cette conversation ?")) {
        LunarDB.delete(conversation.id);
        renderHistory();
        renderMessages();
      }
    });

    item.append(title, rename, remove);

    item.addEventListener("click", () => {
      LunarDB.select(conversation.id);
      renderHistory();
      renderMessages();
      showPage("chat");
    });

    history.appendChild(item);
  });
}

// AFFICHAGE DES MESSAGES
function addMessageToDOM(role, content) {
  const message = document.createElement("div");
  message.className = "message " + role;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "U" : "L";

  const wrapper = document.createElement("div");
  wrapper.className = "message-content";
  wrapper.innerHTML = LunarEngine.format(content);

  message.append(avatar, wrapper);

  if (role === "assistant") {
    const actions = document.createElement("div");
    actions.className = "message-actions";

    const copy = document.createElement("button");
    copy.textContent = "Copier";

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(content);
        copy.textContent = "Copié !";
      } catch {
        copy.textContent = "Copie indisponible";
      }
    });

    actions.appendChild(copy);
    wrapper.appendChild(actions);
  }

  $("messages").appendChild(message);
}

function renderMessages() {
  $("messages").innerHTML = "";
  const conversation = LunarDB.current();

  if (!conversation) {
    $("suggestions").style.display = "grid";
    return;
  }

  $("suggestions").style.display =
    conversation.messages.length ? "none" : "grid";

  conversation.messages.forEach(message =>
    addMessageToDOM(message.role, message.content)
  );
}

// CHAT
function sendMessage() {
  const input = $("prompt");
  const question = input.value.trim();

  if (!question && !attachmentText) return;

  if (!LunarDB.current()) LunarDB.createConversation();

  const fileContent = attachmentText;
  const fullQuestion = question ||
    "Analyse le fichier que je viens d'importer.";

  LunarDB.addMessage("user", fullQuestion);

  const answer = LunarEngine.answer(
    fullQuestion,
    currentMode,
    fileContent
  );

  LunarDB.addMessage("assistant", answer);

  input.value = "";
  attachmentText = "";
  $("attachment").textContent = "";

  renderHistory();
  renderMessages();
  input.focus();
}

$("sendBtn").addEventListener("click", sendMessage);

$("prompt").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// NOUVELLE CONVERSATION
$("newChat").addEventListener("click", () => {
  LunarDB.createConversation();
  renderHistory();
  renderMessages();
  showPage("chat");
  $("prompt").focus();
});

// MENU
document.querySelectorAll(".nav[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

$("menuBtn").addEventListener("click", () => {
  $("sidebar").classList.add("open");
});

$("closeSidebar").addEventListener("click", () => {
  $("sidebar").classList.remove("open");
});

// MODES
document.querySelectorAll(".mode").forEach(button => {
  button.addEventListener("click", () => {
    currentMode = button.dataset.mode;

    document.querySelectorAll(".mode").forEach(mode =>
      mode.classList.remove("selected")
    );

    button.classList.add("selected");
  });
});

// SUGGESTIONS
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    $("prompt").value = button.dataset.prompt;
    $("prompt").focus();
  });
});

// THÈME
$("themeToggle").addEventListener("click", () => {
  const light = !document.body.classList.contains("light");

  document.body.classList.toggle("light", light);
  LunarDB.setTheme(light ? "light" : "dark");
});

// EXPORT
$("exportBtn").addEventListener("click", () => {
  const conversation = LunarDB.current();

  if (!conversation) {
    LunarDB.exportData();
    return;
  }

  const text = conversation.messages.map(message =>
    (message.role === "user" ? "TOI" : "LUNAR") +
    "\n" + message.content
  ).join("\n\n--------------------\n\n");

  const blob = new Blob([text], {
    type:"text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "lunar-conversation.txt";
  a.click();

  URL.revokeObjectURL(url);
});

// IMPORT DE FICHIERS
$("fileInput").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 500000) {
    alert("Fichier trop volumineux. Maximum : 500 Ko.");
    event.target.value = "";
    return;
  }

  attachmentText = await file.text();
  $("attachment").textContent = "Fichier chargé : " + file.name;
  event.target.value = "";
});

// CODE LAB
$("generateCode").addEventListener("click", () => {
  const language = $("codeLanguage").value;
  const request = $("codeRequest").value;

  $("codeOutput").textContent =
    LunarEngine.generateCode(language, request);
});

$("copyCode").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(
      $("codeOutput").textContent
    );
    $("copyCode").textContent = "Copié !";
  } catch {
    $("copyCode").textContent = "Copie indisponible";
  }

  setTimeout(() => {
    $("copyCode").textContent = "Copier le code";
  }, 1500);
});

// ACADEMY : FICHES
$("makeSheet").addEventListener("click", () => {
  const topic = $("studyTopic").value.trim();

  if (!topic) {
    $("studyOutput").textContent =
      "Entre un sujet pour créer ta fiche.";
    return;
  }

  $("studyOutput").textContent =
    LunarEngine.makeSheet(topic);
});

// ACADEMY : QUIZ
function displayQuiz() {
  const area = $("quizArea");
  area.innerHTML = "";

  if (quizIndex >= quizQuestions.length) {
    const result = document.createElement("p");
    result.textContent =
      "Quiz terminé ! Score : " +
      quizScore + " / " + quizQuestions.length;

    const restart = document.createElement("button");
    restart.className = "secondary-btn";
    restart.textContent = "Recommencer";
    restart.addEventListener("click", startQuiz);

    area.append(result, restart);
    return;
  }

  const item = quizQuestions[quizIndex];

  const title = document.createElement("p");
  title.textContent =
    "Question " + (quizIndex + 1) +
    " / " + quizQuestions.length + " : " + item.q;

  area.appendChild(title);

  item.a.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.textContent = answer;

    button.addEventListener("click", () => {
      if (index === item.correct) {
        quizScore++;
        button.textContent += " ✓ Bonne réponse";
      } else {
        button.textContent += " — Réponse incorrecte";
      }

      area.querySelectorAll(".quiz-option").forEach(b => {
        b.disabled = true;
      });

      const next = document.createElement("button");
      next.className = "primary-btn";
      next.textContent = "Question suivante →";
      next.style.marginTop = "12px";

      next.addEventListener("click", () => {
        quizIndex++;
        displayQuiz();
      });

      area.appendChild(next);
    });

    area.appendChild(button);
  });
}

function startQuiz() {
  quizIndex = 0;
  quizScore = 0;
  displayQuiz();
}

$("startQuiz").addEventListener("click", startQuiz);

// WRITER : RÉSUMÉ
$("summarize").addEventListener("click", () => {
  const text = $("writerInput").value.trim();

  if (!text) {
    $("writerOutput").textContent =
      "Écris ou colle un texte d'abord.";
    return;
  }

  const sentences = text.match(/[^.!?]+[.!?]?/g) || [text];
  const count = Math.max(1, Math.ceil(sentences.length / 3));

  $("writerOutput").textContent =
    "RÉSUMÉ AUTOMATIQUE :\n\n" +
    sentences.slice(0, count).join(" ").trim() +
    "\n\nRésumé extrait du début du texte.";
});

// WRITER : CORRECTION
$("correctText").addEventListener("click", () => {
  const text = $("writerInput").value.trim();

  if (!text) {
    $("writerOutput").textContent =
      "Écris un texte à corriger.";
    return;
  }

  let corrected = text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;!?])/g, "$1")
    .replace(/([.!?])([A-ZÀ-Ü])/g, "$1 $2")
    .trim();

  corrected =
    corrected.charAt(0).toUpperCase() +
    corrected.slice(1);

  $("writerOutput").textContent =
    "CORRECTION AUTOMATIQUE SIMPLE :\n\n" +
    corrected +
    "\n\nCette correction ne remplace pas une relecture complète.";
});

// CALCULATRICE
document.querySelectorAll("[data-calc]").forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.calc;

    if (value === "C") {
      calcExpression = "";
    } else if (value === "DEL") {
      calcExpression = calcExpression.slice(0, -1);
    } else if (value === "=") {
      try {
        if (!/^[0-9+\-*/().\s]+$/.test(calcExpression)) {
          throw new Error("Expression invalide");
        }

        const result = Function(
          '"use strict"; return (' + calcExpression + ')'
        )();

        if (!Number.isFinite(result)) {
          throw new Error("Calcul impossible");
        }

        calcExpression = String(
          Math.round(result * 100000000) / 100000000
        );
      } catch {
        calcExpression = "Erreur";
      }
    } else {
      if (calcExpression === "Erreur") calcExpression = "";

      if (calcExpression.length < 45) {
        calcExpression += value;
      }
    }

    $("calcDisplay").textContent = calcExpression || "0";
  });
});

// KNOWLEDGE BASE
function searchKnowledgePage() {
  const query = $("knowledgeSearch").value.trim();
  const results = LunarEngine.searchKnowledge(query);
  const area = $("knowledgeResults");

  area.innerHTML = "";

  if (!query) {
    area.textContent =
      "Entre un mot-clé : HTML, CSS, JavaScript, Python, SQL...";
    return;
  }

  if (!results.length) {
    area.textContent = "Aucun résultat dans la base locale.";
    return;
  }

  results.forEach(item => {
    const card = document.createElement("div");
    card.style.padding = "13px 0";
    card.style.borderBottom = "1px solid var(--border)";

    const title = document.createElement("b");
    title.textContent = item.title;
    title.style.color = "var(--red)";

    const content = document.createElement("p");
    content.textContent = item.content;

    card.append(title, content);
    area.appendChild(card);
  });
}

$("knowledgeSearch").addEventListener(
  "input",
  searchKnowledgePage
);

// DÉMARRAGE
function initLunar() {
  document.body.classList.toggle(
    "light",
    LunarDB.data.theme === "light"
  );

  if (!LunarDB.current() &&
      LunarDB.data.conversations.length === 0) {
    LunarDB.createConversation();
  }

  renderHistory();
  renderMessages();
}

initLunar();
