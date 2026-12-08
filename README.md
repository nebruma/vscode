<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

# Nebruma for VS Code, Cursor, Windsurf & VSCodium

A dark, vibrant space colour scheme for VS Code and its forks (Cursor, Windsurf, VSCodium), generated from [`@nebruma/palette`](https://github.com/nebruma/palette). Includes full workbench colours, TextMate syntax scopes, LSP semantic highlighting, bracket pair colourisation and all 16 terminal ANSI colours.

| Flavour | Appearance | Theme file |
| --- | --- | --- |
| **Nebruma Dark** | dark | [`themes/nebruma-dark-color-theme.json`](themes/nebruma-dark-color-theme.json) |
| **Nebruma Light** | light | [`themes/nebruma-light-color-theme.json`](themes/nebruma-light-color-theme.json) |

## Install

### From the marketplace

Search for **Nebruma** in the Extensions view (`Ctrl+Shift+X` / `Cmd+Shift+X`) on the VS Code Marketplace or Open VSX, install it, and select **Nebruma Dark** or **Nebruma Light** via **Preferences: Color Theme** (`Cmd+K Cmd+T`).

### From a clone

Clone this repository, symlink it into your editor's extensions directory and reload:

```sh
git clone https://github.com/nebruma/vscode ~/.local/share/nebruma/vscode

# VS Code
ln -s ~/.local/share/nebruma/vscode ~/.vscode/extensions/nebruma.nebruma

# Cursor
ln -s ~/.local/share/nebruma/vscode ~/.cursor/extensions/nebruma.nebruma
```

## Develop

```sh
npm install
npm run build   # regenerate themes/*.json from @nebruma/palette
npm test        # validate extension manifest, hex colours and style defaults
```

## Licence

MIT
