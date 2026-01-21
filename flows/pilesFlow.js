function pilesFlow() {
  return {
    bodyText:
      "Digestion support picks:\n- Piles Relief Pack (calming herbs)\n- Gut Ease Tonic (daily digestion)\nTap below to proceed.",
    buttons: [
      { id: "piles_order", title: "Place Order" },
      { id: "main_menu", title: "Back to Menu" }
    ]
  };
}

module.exports = pilesFlow;

