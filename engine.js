
const LunarEngine = {
  knowledge: [
    {
      keywords: ["html"],
      title: "HTML",
      content: "HTML est le langage qui structure une page web. Il utilise des balises comme h1, p, img, a, div et button."
    },
    {
      keywords: ["css"],
      title: "CSS",
      content: "CSS permet de personnaliser une page : couleurs, tailles, marges, animations, dispositions et responsive design."
    },
    {
      keywords: ["javascript", "js"],
      title: "JavaScript",
      content: "JavaScript rend un site interactif. Il permet de modifier la page, gérer les événements, calculer et communiquer avec des services."
    },
    {
      keywords: ["python"],
      title: "Python",
      content: "Python est un langage polyvalent utilisé pour apprendre la programmation, automatiser des tâches et analyser des données."
    },
    {
      keywords: ["sql", "sqlite", "database", "base de données"],
      title: "SQL",
      content: "SQL sert à gérer les bases de données. Les commandes principales sont SELECT, INSERT, UPDATE et DELETE."
    },
    {
      keywords: ["variable", "variables"],
      title: "Les variables",
      content: "Une variable stocke une information. En JavaScript : let age = 13; const nom = 'Lunar';"
    },
    {
      keywords: ["boucle", "for", "while"],
      title: "Les boucles",
      content: "Une boucle répète une instruction. Exemple JavaScript : for(let i=0; i<5; i++){ console.log(i); }"
    },
    {
      keywords: ["fonction", "function"],
      title: "Les fonctions",
      content: "Une fonction regroupe des instructions réutilisables. Exemple : function saluer(){ return 'Bonjour'; }"
    },
    {
      keywords: ["révolution française", "1789"],
      title: "La Révolution française",
      content: "La Révolution française commence en 1789. Elle remet en cause la monarchie absolue et les privilèges. La Déclaration des droits de l'homme et du citoyen est adoptée en août 1789."
    },
    {
      keywords: ["fraction", "fractions"],
      title: "Les fractions",
      content: "Une fraction représente une division. Dans 3/4, 3 est le numérateur et 4 le dénominateur. Pour additionner deux fractions, on les met au même dénominateur."
    },
    {
      keywords: ["moyenne"],
      title: "La moyenne",
      content: "Pour calculer une moyenne simple, additionne toutes les valeurs puis divise le résultat par le nombre de valeurs."
    },
    {
      keywords: ["seconde guerre mondiale", "deuxième guerre mondiale"],
      title: "La Seconde Guerre mondiale",
      content: "La Seconde Guerre mondiale se déroule de 1939 à 1945. Elle oppose principalement les Alliés aux puissances de l'Axe."
    }
  ],

  escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));
  },

  format(text) {
    let safe = this.escapeHTML(text);

    safe = safe.replace(/```([\s\S]*?)```/g,
      "<pre><code>$1</code></pre>");

    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");
    safe = safe.replace(/\n/g, "<br>");

    return safe;
  },

  searchKnowledge(query) {
    const q = query.toLowerCase();

    return this.knowledge.filter(item =>
      item.keywords.some(keyword => q.includes(keyword))
    );
  },

  answer(question, mode = "assistant", attachment = "") {
    const q = question.toLowerCase().trim();

    if (!q && attachment) {
      return "J'ai reçu ton fichier. Voici son contenu :\n\n" +
        attachment.slice(0, 2500);
    }

    if (/^(bonjour|salut|hello|yo|wesh|coucou)\b/.test(q)) {
      return "Bonjour ! Je suis LUNAR, ton assistant local. Que souhaites-tu explorer aujourd'hui ?";
    }

    if (q.includes("qui es-tu") || q.includes("présente toi")) {
      return "Je suis LUNAR AI 3.0, un assistant local intégré à cette application. Je propose des outils de programmation, de révision, de rédaction et de recherche dans une petite base de connaissances.";
    }

    if (q.includes("date") && q.includes("heure")) {
      return "Date et heure de ton appareil : " +
        new Date().toLocaleString("fr-FR");
    }

    if (q.includes("date")) {
      return "Nous sommes le " +
        new Date().toLocaleDateString("fr-FR") + ".";
    }

    if (q.includes("merci")) {
      return "Avec plaisir ! Tu peux continuer à explorer les outils de LUNAR.";
    }

    if (q.includes("résume") || q.includes("résumer")) {
      const text = attachment || question.split(":").slice(1).join(":");

      if (text.trim().length > 30) {
        const sentences = text.match(/[^.!?]+[.!?]?/g) || [text];

        return "Résumé automatique :\n\n" +
          sentences.slice(0, 3).join(" ").trim() +
          "\n\nCe résumé est extrait du début du texte.";
      }

      return "Colle le texte à résumer après ta demande ou importe un fichier texte.";
    }

    const results = this.searchKnowledge(q);

    if (results.length) {
      return results.map(item =>
        "**" + item.title + "**\n" + item.content
      ).join("\n\n");
    }

    if (mode === "code" || q.includes("code") || q.includes("programme")) {
      return "Je peux t'aider à programmer. Ouvre Code Lab, choisis ton langage et décris ce que tu souhaites créer.\n\nPour apprendre, commence par HTML, CSS et JavaScript.";
    }

    if (mode === "study") {
      return "Pour réviser, indique une matière et un chapitre précis. Le module Academy peut aussi générer une fiche à partir de sa base de connaissances.";
    }

    if (mode === "writer") {
      return "Je peux t'aider à organiser un texte. Colle-le dans Writer Studio pour obtenir un résumé ou une correction simple.";
    }

    return "Je n'ai pas encore de connaissance intégrée sur cette question.\n\nTu peux essayer :\n• HTML, CSS ou JavaScript\n• Python ou SQL\n• Les variables et les fonctions\n• La Révolution française\n• Les fractions\n\nPour obtenir des réponses libres et approfondies, il faudra connecter un véritable modèle d'IA.";
  },

  generateCode(language, request) {
    const lang = language.toLowerCase();

    if (!request.trim()) return "// Décris d'abord ton projet.";

    if (lang === "html") {
      return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mon projet</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Mon projet</h1>
    <p>${this.escapeHTML(request)}</p>
    <button id="action">Clique ici</button>
  </main>
  <script src="app.js"><\/script>
</body>
</html>`;
    }

    if (lang === "css") {
      return `* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #101015;
  color: white;
  font-family: Arial, sans-serif;
}

main {
  padding: 30px;
  border: 1px solid #333;
  border-radius: 16px;
  background: #191920;
}

button {
  background: #ff354b;
  color: white;
  border: 0;
  border-radius: 8px;
  padding: 12px 18px;
  cursor: pointer;
}`;
    }

    if (lang === "javascript") {
      return `// Projet : ${request}

const bouton = document.querySelector("#action");

if (bouton) {
  bouton.addEventListener("click", () => {
    alert("Bonjour depuis JavaScript !");
  });
}

function lancerProjet() {
  console.log("Projet lancé !");
}

lancerProjet();`;
    }

    if (lang === "python") {
      return `# Projet : ${request}

def lancer_projet():
    print("Bienvenue dans mon programme !")

def demander_nom():
    nom = input("Quel est ton nom ? ")
    print(f"Bonjour {nom} !")

lancer_projet()
demander_nom()`;
    }

    if (lang === "sql") {
      return `-- Projet : ${request}

CREATE TABLE utilisateurs (
  id INTEGER PRIMARY KEY,
  nom TEXT NOT NULL,
  date_creation TEXT
);

INSERT INTO utilisateurs (nom, date_creation)
VALUES ('Utilisateur', CURRENT_TIMESTAMP);

SELECT * FROM utilisateurs;`;
    }

    return "// Langage non reconnu.";
  },

  makeSheet(topic) {
    const results = this.searchKnowledge(topic);

    if (results.length) {
      return "FICHE DE RÉVISION : " + results[0].title +
        "\n\nÀ RETENIR\n" + results[0].content +
        "\n\nMÉTHODE\n1. Relis la définition.\n2. Note les mots importants.\n3. Essaie de l'expliquer sans regarder.";
    }

    return "FICHE DE RÉVISION : " + topic +
      "\n\nDéfinition : ajoute ici la définition essentielle du chapitre.\n\nPoints importants :\n• Première notion à retenir\n• Deuxième notion à retenir\n• Exemple à connaître\n\nÀ SAVOIR FAIRE :\n• Expliquer le sujet avec tes mots.\n• Donner un exemple.\n• Répondre à une question sur le chapitre.\n\nLe moteur local ne possède pas encore de cours intégré sur ce sujet.";
  }
};
