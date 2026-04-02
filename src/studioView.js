const vscode = require('vscode');
const { COMMANDS } = require('./commands');

class LaraCraftViewProvider {
	/**
	 * @param {vscode.ExtensionContext} context
	 */
	constructor(context) {
		this.context = context;
	}

	/**
	 * @param {vscode.WebviewView} webviewView
	 */
	resolveWebviewView(webviewView) {
		const webview = webviewView.webview;
		webview.options = { enableScripts: true };
		webview.html = this.getHtml(webview);

		webview.onDidReceiveMessage(async (message) => {
			if (message?.type !== 'run' || !message.command) return;
			try {
				await vscode.commands.executeCommand(message.command);
			} catch (error) {
				const msg = error instanceof Error ? error.message : 'Unknown error';
				vscode.window.showErrorMessage(`LaraCraft action failed: ${msg}`);
			}
		});
	}

	/**
	 * @param {vscode.Webview} webview
	 */
	getHtml(webview) {
		const nonce = String(Date.now());
		const cmds = COMMANDS;
		return `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8" />
	<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>LaraCraft</title>
	<style>
		:root {
			--bg: var(--vscode-editor-background);
			--fg: var(--vscode-foreground);
			--muted: var(--vscode-descriptionForeground);
			--border: var(--vscode-panel-border);
			--btn: var(--vscode-button-background);
			--btn-fg: var(--vscode-button-foreground);
			--btn-hover: var(--vscode-button-hoverBackground);
			--tab: var(--vscode-tab-inactiveBackground);
			--tab-active: var(--vscode-tab-activeBackground);
		}
		body {
			background: var(--bg);
			color: var(--fg);
			font-family: var(--vscode-font-family);
			padding: 10px;
			margin: 0;
		}
		.header { margin-bottom: 12px; }
		.title { font-weight: 700; font-size: 14px; }
		.sub { color: var(--muted); font-size: 12px; margin-top: 4px; }
		.tabs {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			border: 1px solid var(--border);
			border-radius: 8px;
			overflow: hidden;
			margin-bottom: 10px;
		}
		.tab {
			background: var(--tab);
			border: none;
			color: var(--fg);
			padding: 8px 6px;
			cursor: pointer;
			font-size: 12px;
		}
		.tab.active { background: var(--tab-active); font-weight: 600; }
		.panel { display: none; border: 1px solid var(--border); border-radius: 8px; padding: 10px; }
		.panel.active { display: block; }
		.grid { display: grid; gap: 8px; }
		.action-btn {
			width: 100%;
			border: none;
			border-radius: 6px;
			padding: 8px;
			background: var(--btn);
			color: var(--btn-fg);
			cursor: pointer;
			text-align: left;
		}
		.action-btn:hover { background: var(--btn-hover); }
		.muted { color: var(--muted); font-size: 12px; line-height: 1.5; }
		.list { margin: 0; padding-left: 16px; }
		.list li { margin-bottom: 6px; }
	</style>
</head>
<body>
	<div class="header">
		<div class="title">LaraCraft Studio</div>
		<div class="sub">Advanced Laravel generator panel</div>
	</div>

	<div class="tabs">
		<button class="tab active" data-tab="generate">Generate</button>
		<button class="tab" data-tab="docs">Docs</button>
		<button class="tab" data-tab="roadmap">Roadmap</button>
	</div>

	<section class="panel active" id="panel-generate">
		<div class="grid">
			<button class="action-btn" data-command="${cmds.ADD_CONTROLLER}">+ Add Controller</button>
			<button class="action-btn" data-command="${cmds.ADD_RESOURCE_CONTROLLER}">+ Add Resource Controller (CRUD)</button>
			<button class="action-btn" data-command="${cmds.ADD_MODEL}">+ Add Model</button>
			<button class="action-btn" data-command="${cmds.ADD_MIGRATION}">+ Add Migration</button>
			<button class="action-btn" data-command="${cmds.ADD_SEEDER}">+ Add Seeder</button>
			<button class="action-btn" data-command="${cmds.ADD_FACTORY}">+ Add Factory</button>
		</div>
	</section>

	<section class="panel" id="panel-docs">
		<p class="muted">Laravel reference (opens in your browser):</p>
		<ul class="list muted">
			<li><a href="https://laravel.com/docs" target="_blank" rel="noreferrer">Laravel Official Documentation</a></li>
			<li><a href="https://laravel.com/api" target="_blank" rel="noreferrer">Laravel API Reference</a></li>
			<li><a href="https://laracasts.com" target="_blank" rel="noreferrer">Laracasts Tutorials</a></li>
		</ul>
	</section>

	<section class="panel" id="panel-roadmap">
		<ul class="list muted">
			<li>Phase 1: File generators</li>
			<li>Phase 2: Explorer and command palette integration</li>
			<li>Phase 3: Snippets and docs templates</li>
			<li>Phase 4: Artisan command execution</li>
			<li>Phase 5+: Route/Blade explorers and LSP features</li>
		</ul>
	</section>

	<script nonce="${nonce}">
		const vscodeApi = acquireVsCodeApi();
		const tabs = document.querySelectorAll('.tab');
		const panels = {
			generate: document.getElementById('panel-generate'),
			docs: document.getElementById('panel-docs'),
			roadmap: document.getElementById('panel-roadmap')
		};

		tabs.forEach((tab) => {
			tab.addEventListener('click', () => {
				const active = tab.getAttribute('data-tab');
				tabs.forEach((t) => t.classList.remove('active'));
				tab.classList.add('active');
				Object.keys(panels).forEach((key) => panels[key].classList.toggle('active', key === active));
			});
		});

		document.querySelectorAll('[data-command]').forEach((btn) => {
			btn.addEventListener('click', () => {
				vscodeApi.postMessage({
					type: 'run',
					command: btn.getAttribute('data-command')
				});
			});
		});
	</script>
</body>
</html>`;
	}
}

/**
 * @param {vscode.ExtensionContext} context
 */
function registerStudioView(context) {
	const provider = new LaraCraftViewProvider(context);
	context.subscriptions.push(vscode.window.registerWebviewViewProvider('laracraft.actions', provider));
}

module.exports = {
	registerStudioView,
};

