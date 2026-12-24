
const LunarDB = {
  key: "lunar_ai_3_database",
  data: null,

  init() {
    try {
      this.data = JSON.parse(localStorage.getItem(this.key));
    } catch {
      this.data = null;
    }

    if (!this.data || !Array.isArray(this.data.conversations)) {
      this.data = {
        conversations: [],
        currentId: null,
        theme: "dark"
      };
    }

    return this.data;
  },

  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (error) {
      console.error("Sauvegarde impossible :", error);
    }
  },

  createConversation() {
    const conversation = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      title: "Nouvelle conversation",
      messages: [],
      updated: Date.now()
    };

    this.data.conversations.unshift(conversation);
    this.data.currentId = conversation.id;
    this.save();
    return conversation;
  },

  current() {
    return this.data.conversations.find(
      c => c.id === this.data.currentId
    ) || null;
  },

  get(id) {
    return this.data.conversations.find(c => c.id === id);
  },

  addMessage(role, content) {
    let conversation = this.current();

    if (!conversation) conversation = this.createConversation();

    conversation.messages.push({
      role,
      content,
      date: Date.now()
    });

    if (conversation.messages.length === 1 && role === "user") {
      conversation.title = content.slice(0, 35) || "Conversation";
    }

    conversation.updated = Date.now();
    this.save();
  },

  select(id) {
    if (!this.get(id)) return;
    this.data.currentId = id;
    this.save();
  },

  rename(id) {
    const conversation = this.get(id);
    if (!conversation) return;

    const title = prompt("Nouveau nom :", conversation.title);

    if (title && title.trim()) {
      conversation.title = title.trim();
      this.save();
    }
  },

  delete(id) {
    this.data.conversations =
      this.data.conversations.filter(c => c.id !== id);

    if (this.data.currentId === id) {
      this.data.currentId =
        this.data.conversations[0]?.id || null;
    }

    this.save();
  },

  setTheme(theme) {
    this.data.theme = theme;
    this.save();
  },

  exportData() {
    const blob = new Blob(
      [JSON.stringify(this.data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lunar-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }
};

LunarDB.init();
