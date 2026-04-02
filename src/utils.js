const fs = require('fs');
const path = require('path');
const vscode = require('vscode');

function getWorkspaceRoot() {
	return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? null;
}

function ensureDir(dirPath) {
	fs.mkdirSync(dirPath, { recursive: true });
}

function isDirectory(inputPath) {
	try {
		return fs.statSync(inputPath).isDirectory();
	} catch {
		return false;
	}
}

async function openFile(filePath) {
	const doc = await vscode.workspace.openTextDocument(filePath);
	await vscode.window.showTextDocument(doc);
}

function toStudlyCase(input) {
	return input
		.replace(/[-_\s]+/g, ' ')
		.trim()
		.split(' ')
		.filter(Boolean)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join('');
}

function toSnakeCase(input) {
	return input
		.replace(/([a-z0-9])([A-Z])/g, '$1_$2')
		.replace(/[-\s]+/g, '_')
		.replace(/__+/g, '_')
		.toLowerCase();
}

function timestampPrefix() {
	const now = new Date();
	const pad = (n) => String(n).padStart(2, '0');
	return [
		now.getFullYear(),
		pad(now.getMonth() + 1),
		pad(now.getDate()),
		`${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`,
	].join('_');
}

function namespaceFromDir(targetDir, workspaceRoot) {
	if (!workspaceRoot) return null;
	const rel = path.relative(path.resolve(workspaceRoot), path.resolve(targetDir));
	if (rel.startsWith('..')) return null;
	const segments = rel.split(path.sep).filter(Boolean);
	const appIndex = segments.findIndex((part) => part.toLowerCase() === 'app');
	if (appIndex < 0) return null;
	return ['App', ...segments.slice(appIndex + 1)].join('\\');
}

function targetDirFromUri(uri) {
	if (!uri?.fsPath) return null;
	return isDirectory(uri.fsPath) ? uri.fsPath : path.dirname(uri.fsPath);
}

async function resolveTargetDir(uri, fallbackRelativePath) {
	const fromContext = targetDirFromUri(uri);
	if (fromContext) return fromContext;
	const root = getWorkspaceRoot();
	if (!root) return null;
	const fallback = path.join(root, fallbackRelativePath);
	ensureDir(fallback);
	return fallback;
}

async function writeFileWithPrompt(filePath, content) {
	if (fs.existsSync(filePath)) {
		const action = await vscode.window.showWarningMessage(
			`File already exists: ${path.basename(filePath)}. Overwrite?`,
			{ modal: true },
			'Overwrite'
		);
		if (action !== 'Overwrite') return false;
	}
	ensureDir(path.dirname(filePath));
	fs.writeFileSync(filePath, content, 'utf8');
	return true;
}

async function requestName(prompt, placeHolder) {
	return vscode.window.showInputBox({ prompt, placeHolder });
}

module.exports = {
	getWorkspaceRoot,
	ensureDir,
	isDirectory,
	openFile,
	toStudlyCase,
	toSnakeCase,
	timestampPrefix,
	namespaceFromDir,
	targetDirFromUri,
	resolveTargetDir,
	writeFileWithPrompt,
	requestName,
};

