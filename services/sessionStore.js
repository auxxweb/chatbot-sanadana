const sessions = new Map();

const defaultSession = () => ({
  stage: "IDLE",
  selectedProduct: null,
  address: null,
  phone: null,
  lastInteraction: null
});

function getSession(userId) {
  if (!sessions.has(userId)) {
    sessions.set(userId, defaultSession());
  }
  return sessions.get(userId);
}

function updateSession(userId, payload = {}) {
  const current = getSession(userId);
  sessions.set(userId, {
    ...current,
    ...payload,
    lastInteraction: Date.now()
  });
}

function resetSession(userId) {
  sessions.set(userId, defaultSession());
}

module.exports = {
  getSession,
  updateSession,
  resetSession
};

