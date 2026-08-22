const MODULE_ID = "kris-ui-hider";

function log(...args) {
  console.log(`Kris' UI Hider |`, ...args);
}

/** Edit these lists whenever you want (ids match data-control / data-tab attrs) */
let playerHiddenControls = [
  "tokens", "templates", "measure", "walls", "tiles", "drawings", "lighting", "sounds", "notes"
];

let playerHiddenTabs = [
  "combat", "scenes", "items", "tables", "cards", "macros", "compendium"
];

let gmHiddenControls = [
  "tokens", "templates", "measure", "walls", "tiles", "drawings", "lighting", "sounds", "regions"
];

let gmHiddenTabs = [
  "combat", "items", "cards", "macros"
];

function applyControlHiding() {
  // Remove previous markers so we can re-apply cleanly
  document.querySelectorAll(".hidden-by-role").forEach((el) => el.classList.remove("hidden-by-role"));

  const controlList = game.user.isGM ? gmHiddenControls : playerHiddenControls;
  for (const id of controlList) {
    document.querySelectorAll(`.control[data-control="${id}"]`).forEach((el) => {
      el.parentElement?.classList.add("hidden-by-role");
    });
  }

  const tabList = game.user.isGM ? gmHiddenTabs : playerHiddenTabs;
  for (const id of tabList) {
    document.querySelectorAll(`.ui-control[data-tab="${id}"]`).forEach((el) => {
      el.parentElement?.classList.add("hidden-by-role");
    });
  }

  // Hidden for everyone
  document.getElementById("hotbar")?.classList.add("hidden-by-role");

  // Hidden for players only
  if (!game.user.isGM) {
    document.getElementById("scene-controls-tools")?.classList.add("hidden-by-role");
    document.getElementById("scene-navigation")?.classList.add("hidden-by-role");
  }
}

Hooks.once("ready", () => {
  log("initializing");

  // Apply immediately (in case controls are already present)
  applyControlHiding();

  // Re-apply whenever the controls UI is (re)rendered
  Hooks.on("renderSceneControls", applyControlHiding);

  // Tiny API so you can tweak at runtime
  game.modules.get(MODULE_ID).api = {
    setPlayerHiddenControls(list) {
      playerHiddenControls = Array.from(new Set(list));
      applyControlHiding();
    },
    getPlayerHiddenControls() {
      return [...playerHiddenControls];
    },
    setGMHiddenControls(list) {
      gmHiddenControls = Array.from(new Set(list));
      applyControlHiding();
    },
    getGMHiddenControls() {
      return [...gmHiddenControls];
    },
    reapply: applyControlHiding
  };
});
