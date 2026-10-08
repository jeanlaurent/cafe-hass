> [!WARNING]
> The project is still in beta. While it is designed to be non-destructive, please make sure to backup your automations before editing them with C.A.F.E.!

> [!TIP]
> Looking for a Role Based Access Control system for HA? [ha-rbac](https://github.com/fezvrasta/ha-rbac) is now available!

# ☕ C.A.F.E.

### **C**omplex **A**utomation **F**low **E**ditor

**The "Third Way" for Home Assistant: Visual Logic with 0% Overhead.**

[![HACS Badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Stars](https://img.shields.io/github/stars/FezVrasta/cafe-hass?style=flat&color=gold)](https://github.com/FezVrasta/cafe-hass)

**C.A.F.E.** is a visual flow editor that brings Node-RED-style power to Home Assistant **without the external engine**. It transpiles your visual diagrams into 100% compliant, native Home Assistant logic stored directly in the core system.

---

## 📺 Featured In

> "THIS Home Assistant Automation Integration Is Absolutely INCREDIBLE!"
> — **Byte of Geek** [![Watch the review](https://img.shields.io/badge/YouTube-Watch%20Review-red?logo=youtube)](https://www.youtube.com/watch?v=9PVBo0CtHz0)

> "10 Home Assistant add-ons to make it WAY Better!"
> — **Smart Home Solver** [![Watch the review](https://img.shields.io/badge/YouTube-Watch%20Review-red?logo=youtube)](https://youtu.be/l_gizeju8D4?t=127)

---

## 🧐 Why C.A.F.E.?

For years, Home Assistant users had to choose: the **stability** of native YAML or the **clarity** of Node-RED flows. **C.A.F.E. eliminates the trade-off.**

- **Native YAML:** No side files, no external databases, and no proprietary formats. Everything is stored in HASS.
- **Zero Overhead:** No secondary engine or extra Docker containers. Once saved, the logic runs in the HA Core with zero extra resource consumption.
- **Optimized YAML Generation:** C.A.F.E. produces standard, linear sequences for simple flows and automatically utilizes a robust **State-Machine** pattern for complex logic like loops.
- **Trace-Integrated:** Debug your visual flows using the official Home Assistant **Trace View**. C.A.F.E. maps execution paths back to your canvas.

![side by side image of CAFE editor and Home Assistant trace view](./docs/images/side-by-side.png)

---

## 🔒 No Vendor Lock-In: Your Automations, Your Way

- **Stop Using C.A.F.E. Anytime:** If you uninstall C.A.F.E., your automations keep working exactly as before. The logic is standard YAML; you only lose the visual layout metadata.
- **Built-in Editor Compatible:** You can switch between C.A.F.E. and the native HASS automation editor seamlessly. They edit the same source of truth.
- **Zero Side-Files:** There is no `cafe_data.json`. Visual metadata (node positions, etc.) is stored as a harmless object inside the automation's `variables` block.

---

## 🛠 Engineering Quality & Architecture

C.A.F.E. is architected with strict engineering principles to ensure your home remains reliable:

- **Intelligent Transpiler:** The engine analyzes your flow and chooses the optimal target structure. It generates clean, human-readable YAML for standard sequences, and utilizes a **Native State Machine** (repeat/choose dispatcher) only when needed to unlock complex non-linear "jumps" and loops.
- **Zod Validation:** Every node, edge, and schema is validated via **Zod**. This ensures that malformed UI data never reaches your Home Assistant API.
- **Heuristic Auto-Layout:** Our engine can "read" existing, manual YAML and instantly reconstruct a visual map, making it the perfect tool for auditing and cleaning up "spaghetti" automations.

---

## ✨ Power Features

- **Script Responses:** Full support for `call_service` responses. Call a script, capture its output, and use it in subsequent nodes via native Jinja templates.
- **Set Variables Node:** Create and update flow-scoped variables dynamically within your automation logic.
- **Entity Intelligence:** Full autocomplete and state-awareness via the native HASS WebSocket API.
- **Visual Import:** Load any native automation and see it mapped instantly to nodes.

---

## 🚀 Getting Started

### Installation via HACS (Recommended)

1. **Install HACS**: Ensure [HACS](https://hacs.xyz/) is installed.
2. **Add Custom Repository**:
   - Go to **HACS** → **Integrations**
   - Click the **⋮** menu → **Custom repositories**
   - Add: `https://github.com/FezVrasta/cafe-hass` as an **Integration**.
3. **Install & Restart**: Find **C.A.F.E.** in HACS, download it, and restart Home Assistant.
4. **Enable**: Go to **Settings** → **Devices & Services** → **Add Integration** → Search for **C.A.F.E.**

---

## 💬 Frequently Asked Questions

### How do I use script responses and variables?

When you call a script and set a `response_variable` (e.g., `weather_data`), those values become available to all subsequent nodes in the flow. You can access them using standard Home Assistant Jinja syntax in any text field:
`The temperature is {{ weather_data.temp }} degrees.`

### Does C.A.F.E. slow down my Home Assistant instance?

**No.** Unlike Node-RED, C.A.F.E. is not an execution engine; it is a specialized compiler. Once you hit "Save," the resulting logic is pure, native Home Assistant code. It consumes zero CPU or RAM in the background because the logic runs directly within the HA Core automation engine.

### Can I still use the built-in Home Assistant automation editor?

**Yes.** C.A.F.E. and the native editor are two different "lenses" for the same data. You can open a C.A.F.E. automation in the native editor to make a quick change, and C.A.F.E. will pick up those changes (and attempt to preserve your layout) the next time you open it.

### What happens if I uninstall C.A.F.E.?

Your house keeps running. Because C.A.F.E. stores everything as native YAML, your automations are independent of the editor. You will lose the visual layout (the positions of the boxes), but the logic itself remains 100% intact and editable via YAML.

### Why does my YAML look different sometimes?

C.A.F.E. uses an **Optimized Compilation** strategy.

- For **Linear flows**, it generates standard YAML sequences.
- For **Complex flows** (with loops or jumps), it generates a **Native State Machine**.
  Both are 100% compliant with Home Assistant; C.A.F.E. simply chooses the best structure for the job.

### Is this safe to use for "mission-critical" automations?

While C.A.F.E. is in Beta, we recommend keeping backups. However, because it targets the native HA engine, it is inherently more stable than external engines. If the editor has a bug, it might mess up your YAML, but it can't "crash" your automation engine or cause a background memory leak.

### What's the C.A.F.E. alternative to Node-Red's "Function" node?

You can use Jinja2 templates directly in any text field within C.A.F.E. For more complex logic, the "Set Variables" node allows you to create and manipulate flow-scoped variables dynamically. This combination provides similar flexibility to Node-RED's "Function" node while staying within the native Home Assistant framework.

## ⚖️ License

MIT License. Created by [Federico Zivolo](https://github.com/FezVrasta).

---

## 💻 Running Locally (without Docker)

For local development or ad-hoc testing you can run C.A.F.E. directly on your machine.

### Prerequisites

- **Node.js 20 LTS** or newer
- **Yarn 4** — enabled automatically via [Corepack](https://nodejs.org/api/corepack.html):

  ```bash
  corepack enable
  ```

### Install & start

```bash
# Clone the repository
git clone https://github.com/jeanlaurent/cafe-hass.git
cd cafe-hass

# Install all workspace dependencies
yarn install

# Start the Vite dev server (hot-reload)
yarn dev
```

The app is available at **http://localhost:5174/cafe-hass/**.

### Connect to Home Assistant

On first load the Settings dialog appears automatically. Enter your Home Assistant URL and a [long-lived access token](#generating-a-long-lived-access-token), click **Save**, and the app connects.

To skip the dialog and auto-connect on every reload, create a local `config.json` that the app bootstraps at startup:

```bash
# This file is already covered by .gitignore — never commit it
mkdir -p packages/frontend/public/cafe-hass
cat > packages/frontend/public/cafe-hass/config.json << 'EOF'
{
  "haUrl": "http://homeassistant.local:8123",
  "haToken": "<your-long-lived-token>"
}
EOF
```

The app fetches this file at startup and writes the credentials into `localStorage` automatically.

### CORS — required HA configuration

The browser blocks cross-origin connections. Add your dev origin to `configuration.yaml` and restart Home Assistant:

```yaml
http:
  cors_allowed_origins:
    - http://localhost:5174   # Vite dev server
```

### Build a production bundle (local serve)

```bash
yarn build   # compiles all packages; frontend lands in packages/frontend/dist/

# Serve with any static file server, e.g.:
npx serve packages/frontend/dist -p 8080
# → open http://localhost:8080/cafe-hass/
```

---

## 🐳 Standalone Deployment (Docker)

C.A.F.E. can run as a standalone web app outside of Home Assistant, connecting via a long-lived access token. This is useful for kiosk setups, reverse-proxy deployments, or just running the editor on a dedicated server.

### Quick start

```bash
# Build the image
docker build -t cafe-hass .

# Run — auto-connects to HA on startup
docker run -d \
  -e HA_URL=http://homeassistant.local:8123 \
  -e HA_TOKEN=<your-long-lived-token> \
  -p 8080:80 \
  cafe-hass
```

Then open **http://localhost:8080/cafe-hass/** in your browser.

Omit the env vars to start without pre-configuration; the in-app Settings dialog will appear so you can enter the URL and token manually (and that config persists across browser sessions).

### docker-compose

A ready-made compose file is included:

```bash
export HA_URL=http://homeassistant.local:8123
export HA_TOKEN=<your-long-lived-token>
docker compose up -d
```

Or copy `docker-compose.yml`, edit the `environment` block, and run `docker compose up -d`.

### Generating a long-lived access token

1. Open **Home Assistant → Profile** (your avatar in the bottom-left).
2. Scroll to **Long-Lived Access Tokens** → **Create Token**.
3. Give it a name (e.g. `cafe-hass`) and copy the token immediately.

See the [HA authentication docs](https://www.home-assistant.io/docs/authentication/#your-account-profile) for full details.

### CORS — required HA configuration

The browser enforces CORS. Add the app's origin to HA's allowed list in `configuration.yaml`:

```yaml
http:
  cors_allowed_origins:
    - http://localhost:8080          # local Docker
    - https://cafe.example.com       # your reverse-proxy hostname
```

Restart Home Assistant after editing `configuration.yaml`.

### TLS / mixed-content note

If you serve C.A.F.E. over **HTTPS** but your Home Assistant runs on **HTTP**, the browser will block the WebSocket connection as mixed content. Use one of:

- Serve both over HTTPS (recommended — put HA behind a reverse proxy with a TLS cert).
- Serve C.A.F.E. over HTTP on the same network as HA.

### ⚠️ Security: config.json token exposure

The entrypoint script writes `HA_TOKEN` to `/cafe-hass/config.json` and nginx serves it as an unauthenticated static file. **Any client that can reach port 80** — including `curl`, scripts, and bots, which are not subject to CORS — can read the raw HA token:

```bash
curl http://your-server:8080/cafe-hass/config.json
```

Mitigation options:

- **Restrict network access** — only expose the container on a trusted local network or VPN, not the public internet.
- **Use a reverse proxy with authentication** — put nginx, Caddy, or Traefik in front and require HTTP Basic Auth or a session cookie before serving the app.
- **Remove token after bootstrap** — if your setup supports it, you can delete `config.json` from the running container after the browser has loaded it; users will need the settings dialog if they reload.

### How env-var bootstrap works

At container startup the entrypoint script writes `/cafe-hass/config.json` from `HA_URL` and `HA_TOKEN`. The app fetches this file before mounting and auto-populates `localStorage` — no dialog required. When you open the in-app Settings dialog and save, that change takes effect immediately and persists until the container restarts (at which point the env vars re-apply).
