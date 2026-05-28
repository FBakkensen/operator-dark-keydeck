(function () {
  window.KeydeckFixtureData = {
    fixtureModel: {
      schemaVersion: 1,
      sources: [
        {
          source: "GlazeWM",
          groups: [
            {
              group: "Focus",
              shortcuts: [
                { keys: ["Alt+H"], label: "Focus Left" },
                { keys: ["Alt+L"], label: "Focus Right" }
              ]
            },
            {
              group: "Window Management",
              shortcuts: [
                { keys: ["Alt+Shift+H", "Alt+Shift+Left"], label: "Move Window Left" }
              ]
            },
            {
              group: "Workspaces",
              shortcuts: [
                { keys: ["Alt+1"], label: "Focus Workspace 1" }
              ]
            }
          ]
        },
        {
          source: "Windows",
          groups: [
            {
              group: "System",
              shortcuts: [
                { keys: ["Win+A"], label: "Open Quick Settings" }
              ]
            }
          ]
        },
        {
          source: "PowerToys",
          groups: [
            {
              group: "Launcher",
              shortcuts: [
                { keys: ["Alt+Space"], label: "Open PowerToys Run" }
              ]
            },
            {
              group: "Window Management",
              shortcuts: [
                { keys: ["Win+Ctrl+T"], label: "Toggle Always On Top" }
              ]
            },
            {
              group: "Help",
              shortcuts: [
                { keys: ["Win+Shift+/"], label: "Open Shortcut Guide" }
              ]
            }
          ]
        }
      ]
    }
  };
}());
