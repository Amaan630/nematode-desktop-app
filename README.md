<p align="center">
  <img src="build/icon.png" width="160" alt="Nematode app icon">
</p>

<h1 align="center">Nematode</h1>

<p align="center">
  A little desktop buddy who walks over and stomps on your Claude tab.
  <br>
  <a href="https://github.com/Amaan630/nematode-desktop-app/releases/latest/download/Nematode-Mac.dmg"><b>Download for Mac</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Amaan630/nematode-desktop-app/releases/latest/download/Nematode-Windows-Setup.exe"><b>Download for Windows</b></a>
  &nbsp;·&nbsp;
  <a href="https://amaan630.github.io/nematode-desktop-app/">Website</a>
</p>

---

## What he does

- **Finds your Claude tab.** Switch to claude.ai in Chrome and he walks in from the left and stomps on that exact tab, whether your tabs run along the top or down the side.
- **Comes when called.** Choose **Summon** from the menu bar and he hangs out above your Dock, wandering around and sometimes running from your cursor. **Dismiss** sends him away.
- **Can be thrown.** Grab him and fling him around. He tumbles, bounces off the edges of your screen, picks himself up and walks back.
- **Likes you back.** Click him (a quick click, not a grab) and a heart pops out and floats away.
- **A little together time.** Right-click for Send a heart, Send I love you, or Be together. The small hand-drawn fan springs open; sent hearts are gold and messages appear in a hand-drawn speech bubble. A red rope pulls in a companion; Separate sends them home. This checkout connects automatically through WebSockets for live gestures and saves them for offline recipients.
- **Four characters.** Nematode, Croissant, Kitten or Jellycat, under **Character** in the menu bar. The menu bar icon follows your pick. Croissant waddles, and his ends jiggle when you fling him. Kitten is an orange tabby with sage-green eyes and a four-paw walk. Jellycat is a blush plush bunny who hops, with long ears that flop.
- **Five app icons.** Choose one under **App Icon**. **Soft Pink** (the default, with Croissant), Pink & Blue,
  Acid, Halftone and Purple.
- **Stays out of the way.** On Windows, he hides during fullscreen and returns afterward. He lives in the menu bar, opens at login and updates himself, returning after an update if he was summoned.

<p align="center">
  <img src="build/icon-soft.png" width="96" alt="Soft Pink icon">
  <img src="build/icon-pinkblue.png" width="96" alt="Pink & Blue icon">
  <img src="build/icon-acid.png" width="96" alt="Acid icon">
  <img src="build/icon-halftone.png" width="96" alt="Halftone icon">
  <img src="build/icon-purple.png" width="96" alt="Purple icon">
</p>

## Install

**Mac:** open `Nematode-Mac.dmg` and drag Nematode onto the Applications folder, following the arrow. The first time you open it, macOS warns that it's from an unidentified developer. Go to **System Settings → Privacy & Security** and click **Open Anyway**. Then click **Allow** so he can see where your tabs are.

**Windows:** run `Nematode-Windows-Setup.exe`. If SmartScreen appears, click **More info → Run anyway**.

Updates install themselves. Nematode checks when it opens and once a day. Full instructions are also on the [website](https://amaan630.github.io/nematode-desktop-app/#install).

## How it works

Built with [Tauri](https://tauri.app): one codebase for Mac and Windows. The characters and their movement are web code
(`src/`); the native side (`src-tauri/`) finds your tab, runs the menu and installs updates.

```
src/
  index.html            the overlay: a transparent, click-through window over your screen
  overlay.js            behavior: where he goes, walking, stomping, physics, grabbing, dust, hearts
  client.js             addressed actions
  connection.js         automatic registration, durable offline queues and receipts
  backend.js            public Cloudflare endpoint (set after deployment)
  fan.js fan.css        the springing, hand-drawn right-click action menu
  fonts/                locally bundled Lilita One and its license
  speech.js             animated speech bubbles
  delivery.js           the sender’s character bringing a received gesture
  together.js           the visiting character and hand-drawn rope
  heart.js              the heart that floats up when you click him
  characters/*.js       one file per character: drawing + how it plays each moment
  setup.html            the one-time permission window
src-tauri/src/
  main.rs               startup wiring
  presence.rs           Away / On your tab / Summoned, and the overlay window
  locate.rs             finding the active claude.ai tab (via mac.rs / win.rs)
  menu.rs               the menu-bar / tray menu
  picker.rs             a remembered-choice submenu with previews (Character, App Icon)
  characters.rs icons.rs autostart.rs grab.rs screen.rs setup.rs store.rs update.rs
  docktile/             macOS Dock tile plugin, so the Dock follows the chosen icon
scripts/                build, icon and install-window rendering
site/                   the website and its favicon code, published by .github/workflows/pages.yml
```

`overlay.js` never draws anything itself. Each frame it describes the moment (walking, stomping, flying, how squashed,
how high) and hands that to the current character, which draws it its own way.

### Adding a character

1. Create `src/characters/<id>.js`: a drawing function, plus a `CHARACTERS.<id>` entry with `name`, `width`, `height`,
   `dust`, `gait` and `draw(ctx, at, motion)`. The contract is at the top of `src/overlay.js`; `croissant.js` is a
   short example.
2. Load it in `src/index.html` and `site/index.html` (plus a button in the site's character toggle).
3. Run `npm run icons`. It finds every file in `src/characters/` and renders each one's menu preview and menu bar icon
   through its own `draw`. The site's favicon and preview card pick it up automatically too.
4. Add one row to `src-tauri/src/characters.rs`.

Characters with mutable animation state can supply `create()` to give visitors an independent adapter.

A fixed app icon works the same way: one row in `src-tauri/src/icons.rs` and one entry in `scripts/icon.html` and
`scripts/icons.sh`.

## Develop

Working on the code (person or AI)? Start with [AGENTS.md](AGENTS.md): architecture, release process, testing and
conventions in one place. [DESIGN.md](DESIGN.md) records the approved visual style and how the code draws it.


```bash
npm install
npm run dev         # run with live reload
npm run build:mac   # Nematode.app + .dmg, signed so Accessibility survives rebuilds
npm run icons       # re-render every icon and preview from src/characters/
```

To preview in a browser, serve `src/` and open `index.html?demo` (add `&char=croissant` for Croissant).
Add `&receive=heart&sender=nematode` to preview a received golden heart carried in by Nematode.
These previews use no server. In the local debug app, choose **Debug → Receive a heart / Receive I love you / Receive Be together** from the menu bar
menu to see a different character walk in, give a gold heart, and leave. This test item is not in releases.

## Release

**Accepted baseline: [v0.3.12](https://github.com/Amaan630/nematode-desktop-app/releases/tag/v0.3.12).**
Confirmed successful in real use on November 22, 2026. Preserve this release’s behavior when extending the app.

Bump the version in `package.json`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`, commit, then tag it:

```bash
git tag v0.3.17 && git push --tags
```

GitHub Actions builds the Mac and Windows versions and publishes a release with `latest.json`, which installed copies check for updates. Updates are signed with `~/.tauri/nematode.key`, which is also stored as the `TAURI_SIGNING_PRIVATE_KEY` repo secret. If that key is lost, installed copies can't update.

## Shared gestures

The deployed app registers itself automatically and sends to the first other registered user. No accounts,
codes or setup screens. Hearts and messages wait for the other person to return; Together/Separate restores
the latest shared state. [Cloudflare setup and tests](cloudflare/README.md) are developer-only, using Terraform.
The backend is deployed; this checkout includes its public endpoint. Release 0.3.8 uses live WebSocket notifications; older polling clients remain compatible.

## Fast desktop UI testing

Run `npm run desktop-dev` on your Mac. It temporarily runs a development copy on your actual desktop; saving UI files reloads it immediately. Ctrl+C or Quit restores your installed app. [Instructions and behavior](docs/desktop-development.md).

The Hat menu offers a pink beret, blue baseball cap, cream beanie, and ribbon sun hat for either character. Shared appearances include hats; visiting gestures retain the sent outfit and Together follows live outfit changes.

## Picnic Mode

The four-part fan adds Picnic Mode. The companion brings a basket and rolled blanket, unfurls it, then
both characters settle into their own seated poses and cuddle, wearing their chosen hats.
Drag either character, the blanket, or basket to lift the whole picnic. It sways while held and falls
back to the desktop when released. End picnic returns to walking
together, where Separate sends the companion home. Hearts and love use the
companion already on screen. Shared modes are saved as one extensible state object and restored after updates.
Releases can notify running apps over their existing WebSocket; signed GitHub updates remain the source.
Release 0.3.13 introduces Picnic Mode and live release notifications.

Release 0.3.14 adds the picnic arrival and per-character sitting animations while preserving the v0.3.13 artwork.

Release 0.3.15 fixes kitten paw grounding and picnic interaction: drag the whole scene with swing,
basket sway, blanket ripple, and gravity. Picnic owns its menu actions and offers End picnic.

Right-click and use **Size** above the fan to resize everything on your desktop, including visitors,
hearts, the Together rope and picnics. The middle (1×) is the original size; your choice is remembered.
The menu stays readable at its normal size.

Release 0.3.16 adds the saved Size slider and shared scene scaling.

Release 0.3.17 adds Jellycat, the bunny with floppy ears.
