function mainMenuFlow() {
  return {
    bodyText: "Welcome! Choose an option below to continue:",
    buttons: [
      { id: "hair", title: "Hair Problems" },
      { id: "piles", title: "Piles / Digestion" },
      { id: "catalog", title: "View Catalog" }
    ]
  };
}

module.exports = mainMenuFlow;

