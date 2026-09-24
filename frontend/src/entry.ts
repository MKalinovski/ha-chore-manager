// Single bundle entry point. Both the panel and the card ship in one JS file;
// guard every define against double-registration (the module is loaded once for
// the sidebar panel and once for all dashboards).
import { ChoreManagerPanel } from "./panel";
import { ChoreManagerCard } from "./card";
import {
  PANEL_ELEMENT,
  CARD_ELEMENT,
  CARD_NAME,
  CARD_DESCRIPTION,
} from "./const";

if (!customElements.get(PANEL_ELEMENT)) {
  customElements.define(PANEL_ELEMENT, ChoreManagerPanel);
}
if (!customElements.get(CARD_ELEMENT)) {
  customElements.define(CARD_ELEMENT, ChoreManagerCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_ELEMENT)) {
  window.customCards.push({
    type: CARD_ELEMENT,
    name: CARD_NAME,
    description: CARD_DESCRIPTION,
    preview: true,
  });
}
