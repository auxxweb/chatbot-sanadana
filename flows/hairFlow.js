function hairFlow() {
  return {
    bodyText:
      "Hair Care picks:\n- Hair Care Kit (strengthens roots)\n- Anti-Hairfall Oil (daily use)\nTap below to proceed.",
    buttons: [
      { id: "hair_order", title: "Place Order" },
      { id: "main_menu", title: "Back to Menu" }
    ]
  };
}

module.exports = hairFlow;

