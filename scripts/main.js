const MODULE_ID = "kris-ui-hider";

// Hidden from players' control list, so activating it never shows a visible
// icon as "selected" -- used as the implicit "closed" state for whichever
// tool sub-panel players are allowed to open (currently just drawings).
const PLAYER_NEUTRAL_CONTROL = "tokens";

function log(...args) {
  console.log(`Kris' UI Hider |`, ...args);
}

function activateNeutralControl() {
  canvas[PLAYER_NEUTRAL_CONTROL]?.activate();
}

/**
 * Injects a small close button into the tools sub-panel. Foundry's normal
 * way to leave a control's tool panel is clicking a different control icon --
 * with every other icon hidden for players, that exit path doesn't exist,
 * so this gives them one directly on the panel instead.
 */
function ensureCloseToolsButton() {
  const toolsPanel = document.getElementById("scene-controls-tools");
  if (!toolsPanel || toolsPanel.querySelector(".kris-ui-hider-close-tools")) return;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "kris-ui-hider-close-tools ui-control plain icon fa-solid fa-xmark";
  closeBtn.title = "Close tools";
  closeBtn.addEventListener("click", activateNeutralControl);
  toolsPanel.prepend(closeBtn);
}

/** Edit these lists whenever you want (ids match data-control / data-tab attrs) */
let playerHiddenControls = [
  "tokens", "templates", "measure", "walls", "tiles", "lighting", "sounds", "notes"
];

let playerHiddenTabs = [
  "combat", "scenes", "items", "tables", "cards", "macros", "compendium"
];

let gmHiddenControls = [
  "tokens", "templates", "measure", "walls", "tiles", "lighting", "sounds", "regions"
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
    // #scene-controls-tools reflects whichever control is internally
    // "active", independent of whether that control's own icon is hidden.
    // Only show it while "drawings" (the one control players can actually
    // select) is the active control, and give them a close button since
    // there's no other icon left for them to click away from it.
    const activeControlName = ui.controls?.control?.name;
    const toolsPanel = document.getElementById("scene-controls-tools");
    if (toolsPanel) {
      toolsPanel.classList.toggle("hidden-by-role", activeControlName !== "drawings");
      if (activeControlName === "drawings") ensureCloseToolsButton();
    }
    document.getElementById("scene-navigation")?.classList.add("hidden-by-role");
  }
}

Hooks.once("ready", () => {
  log("initializing");

  // Apply immediately (in case controls are already present)
  applyControlHiding();

  // Re-apply whenever the controls UI or the sidebar is (re)rendered --
  // these are separate Applications with independent render lifecycles.
  Hooks.on("renderSceneControls", applyControlHiding);
  Hooks.on("renderSidebar", applyControlHiding);

  // Foundry's active control carries over between scene loads regardless
  // of icon visibility. Reset players back to neutral on every scene load
  // so the drawing tools panel doesn't appear until they deliberately open
  // it -- activateNeutralControl() triggers Foundry's own re-render, which
  // applyControlHiding() then picks up via the renderSceneControls hook above.
  Hooks.on("canvasReady", () => {
    if (!game.user.isGM && ui.controls?.control?.name === "drawings") {
      activateNeutralControl();
    }
  });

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
    setPlayerHiddenTabs(list) {
      playerHiddenTabs = Array.from(new Set(list));
      applyControlHiding();
    },
    getPlayerHiddenTabs() {
      return [...playerHiddenTabs];
    },
    setGMHiddenTabs(list) {
      gmHiddenTabs = Array.from(new Set(list));
      applyControlHiding();
    },
    getGMHiddenTabs() {
      return [...gmHiddenTabs];
    },
    reapply: applyControlHiding
  };
});
