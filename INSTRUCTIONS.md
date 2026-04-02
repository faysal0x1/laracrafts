# LaraCraft (VS Code Extension) – Instructions

## Run & test locally (Extension Development Host)

1. Install dependencies:

```bash
npm install
```

2. Start debugging:
- Press `F5` in VS Code (from this extension project).
- A new **Extension Development Host** window opens.

3. Test the Explorer context menu commands:
- In the Dev Host window, open a Laravel project folder.
- Right-click a folder in the Explorer:
  - **LaraCraft: Add Laravel Controller**
  - **LaraCraft: Add Resource Controller (CRUD)**
  - **LaraCraft: Add Laravel Model**

4. Test Command Palette commands:
- Open Command Palette (`Ctrl+Shift+P`)
- Run any `LaraCraft:` command:
  - Add Migration / Seeder / Factory (these generate into `database/...` under the workspace root)

## Snippet

- Open a Markdown file
- Type `lardoc` then press Tab

Snippet source: `snippets/laravel.json`

## What gets generated (defaults)

- **Controllers**: if no folder is selected, generated into `app/Http/Controllers`
- **Resource controllers**: same as controllers, with full CRUD methods
- **Models**: if no folder is selected, generated into `app/Models`
- **Migrations**: generated into `database/migrations` with a timestamped filename
- **Seeders**: generated into `database/seeders`
- **Factories**: generated into `database/factories`

## Package into a VSIX

1. Install `vsce` once:

```bash
npm i -g @vscode/vsce
```

2. Package:

```bash
vsce package
```

This produces a `.vsix` in the project root.

## Install the VSIX

- In VS Code: Command Palette → **Extensions: Install from VSIX...**
- Select the generated `.vsix`

## Files to know

- `extension.js`: command implementations
- `package.json`: commands, menus, activation events, snippets, icon
- `snippets/laravel.json`: `lardoc` snippet

