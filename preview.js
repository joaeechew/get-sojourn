const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll(".rooms article")];
const tabs = [...document.querySelectorAll(".options button")];
const examples = cards.map((card, i) => ({
  name: card.querySelector("h3").textContent,
  room: card.querySelector(".room").textContent,
  price: card.querySelector(".cost").textContent,
  noise: card.querySelector(".notes").textContent,
  terms: i
    ? "Non-refundable. The full price is due at booking."
    : "Free cancellation until two days before arrival.",
}));
const fields = {
  name: "Hotel name",
  room: "Room",
  price: "Total price",
  noise: "Notes on noise",
  terms: "Cancellation terms",
};
let rooms = examples;
let topic = 0;
function paint() {
  const demo = rooms === examples;
  $("#badge").textContent = demo ? "Fictional example" : "Only in this tab";
  $("#tripName").textContent = demo ? "A weekend by the sea" : "My shortlist";
  $("#reset").hidden = demo;
  $("#caption").textContent = demo
    ? "Switch topics to compare your notes."
    : "Reload to clear your rooms.";
  tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === topic)));
  cards.forEach((card, i) => {
    const r = rooms[i];
    card.querySelector("img").hidden = !demo;
    card.querySelector("h3").textContent = r.name;
    card.querySelector(".room").textContent = r.room || "Room unspecified";
    const cost = card.querySelector(".cost");
    cost.textContent = r.price || "No price yet";
    if (demo) {
      cost.textContent = r.price.split(" ")[0] + " ";
      const small = document.createElement("small");
      small.textContent = "total";
      cost.append(small);
    }
    card.querySelector(".notes").textContent = [
      r.noise || "No notes on noise yet.",
      r.terms || "No terms entered.",
      demo
        ? i
          ? "£234 a night for two nights. Taxes included."
          : "£210 a night for two nights. Taxes included."
        : "Check the dates, taxes and number of guests before booking.",
    ][topic];
  });
}
tabs.forEach(
  (tab, i) =>
    (tab.onclick = () => {
      topic = i;
      paint();
    }),
);
const dialog = $("dialog");
const form = $("#editor");
function openEditor() {
  $(".formcols").replaceChildren();
  rooms.forEach((r, i) => {
    const group = document.createElement("fieldset"),
      title = document.createElement("legend");
    title.textContent = "Stay " + (i + 1);
    group.append(title);
    for (const [key, label] of Object.entries(fields)) {
      const el = document.createElement("label"),
        input = document.createElement("input");
      input.name = key + i;
      input.autocomplete = "off";
      input.maxLength = key === "name" ? 65 : 140;
      input.required = key === "name";
      input.pattern = ".*\\S.*";
      input.placeholder = examples[i][key];
      if (rooms !== examples) input.value = r[key];
      el.textContent = label;
      el.append(input);
      group.append(el);
    }
    $(".formcols").append(group);
  });
  dialog.showModal();
}
$("#edit").onclick = openEditor;
document.querySelectorAll("[data-demo]").forEach(
  (el) =>
    (el.onclick = (e) => {
      e.preventDefault();
      openEditor();
    }),
);
$("#cancel").onclick = () => dialog.close();
$("#reset").onclick = () => {
  rooms = examples;
  topic = 0;
  paint();
};
form.onsubmit = (e) => {
  e.preventDefault();
  rooms = [0, 1].map((i) =>
    Object.fromEntries(Object.keys(fields).map((key) => [key, form.elements[key + i].value.trim()])),
  );
  topic = rooms.some((r) => r.noise) ? 0 : rooms.some((r) => r.terms) ? 1 : 2;
  dialog.close();
  paint();
  $("#compare").scrollIntoView({ block: "center" });
};
