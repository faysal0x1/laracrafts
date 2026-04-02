const path = require('path');
const vscode = require('vscode');
const {
	getWorkspaceRoot,
	resolveTargetDir,
	openFile,
	toStudlyCase,
	toSnakeCase,
	timestampPrefix,
	namespaceFromDir,
	writeFileWithPrompt,
	requestName,
} = require('./utils');
const {
	controllerTemplate,
	modelTemplate,
	migrationTemplate,
	seederTemplate,
	factoryTemplate,
} = require('./templates');

const COMMANDS = {
	ADD_CONTROLLER: 'laracraft.addController',
	ADD_RESOURCE_CONTROLLER: 'laracraft.addResourceController',
	ADD_MODEL: 'laracraft.addModel',
	ADD_MIGRATION: 'laracraft.addMigration',
	ADD_SEEDER: 'laracraft.addSeeder',
	ADD_FACTORY: 'laracraft.addFactory',
};

const FALLBACK_DIRS = {
	CONTROLLERS: path.join('app', 'Http', 'Controllers'),
	MODELS: path.join('app', 'Models'),
	MIGRATIONS: path.join('database', 'migrations'),
	SEEDERS: path.join('database', 'seeders'),
	FACTORIES: path.join('database', 'factories'),
};

/**
 * @param {vscode.ExtensionContext} context
 */
function registerGeneratorCommands(context) {
	context.subscriptions.push(
		vscode.commands.registerCommand(COMMANDS.ADD_CONTROLLER, async (uri) => {
			const raw = await requestName('Controller name (e.g. User)', 'User');
			if (!raw) return;

			const baseName = toStudlyCase(raw);
			const className = baseName.endsWith('Controller') ? baseName : `${baseName}Controller`;
			const targetDir = await resolveTargetDir(uri, FALLBACK_DIRS.CONTROLLERS);
			if (!targetDir) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const namespace = namespaceFromDir(targetDir, getWorkspaceRoot()) ?? 'App\\Http\\Controllers';
			const filePath = path.join(targetDir, `${className}.php`);
			if (!(await writeFileWithPrompt(filePath, controllerTemplate(namespace, className, false)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${className} created.`);
		}),

		vscode.commands.registerCommand(COMMANDS.ADD_RESOURCE_CONTROLLER, async (uri) => {
			const raw = await requestName('Resource controller name (e.g. Post)', 'Post');
			if (!raw) return;

			const baseName = toStudlyCase(raw);
			const className = baseName.endsWith('Controller') ? baseName : `${baseName}Controller`;
			const targetDir = await resolveTargetDir(uri, FALLBACK_DIRS.CONTROLLERS);
			if (!targetDir) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const namespace = namespaceFromDir(targetDir, getWorkspaceRoot()) ?? 'App\\Http\\Controllers';
			const filePath = path.join(targetDir, `${className}.php`);
			if (!(await writeFileWithPrompt(filePath, controllerTemplate(namespace, className, true)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${className} resource controller created.`);
		}),

		vscode.commands.registerCommand(COMMANDS.ADD_MODEL, async (uri) => {
			const raw = await requestName('Model name (e.g. User)', 'User');
			if (!raw) return;

			const className = toStudlyCase(raw);
			const targetDir = await resolveTargetDir(uri, FALLBACK_DIRS.MODELS);
			if (!targetDir) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const namespace = namespaceFromDir(targetDir, getWorkspaceRoot()) ?? 'App\\Models';
			const filePath = path.join(targetDir, `${className}.php`);
			if (!(await writeFileWithPrompt(filePath, modelTemplate(namespace, className)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${className} model created.`);
		}),

		vscode.commands.registerCommand(COMMANDS.ADD_MIGRATION, async () => {
			const raw = await requestName('Migration name (e.g. create_posts_table)', 'create_posts_table');
			if (!raw) return;

			const root = getWorkspaceRoot();
			if (!root) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const filePath = path.join(root, FALLBACK_DIRS.MIGRATIONS, `${timestampPrefix()}_${toSnakeCase(raw)}.php`);
			if (!(await writeFileWithPrompt(filePath, migrationTemplate(raw)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${path.basename(filePath)} migration created.`);
		}),

		vscode.commands.registerCommand(COMMANDS.ADD_SEEDER, async () => {
			const raw = await requestName('Seeder name (e.g. UserSeeder)', 'UserSeeder');
			if (!raw) return;

			const root = getWorkspaceRoot();
			if (!root) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const base = toStudlyCase(raw);
			const className = base.endsWith('Seeder') ? base : `${base}Seeder`;
			const filePath = path.join(root, FALLBACK_DIRS.SEEDERS, `${className}.php`);
			if (!(await writeFileWithPrompt(filePath, seederTemplate(className)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${className} created.`);
		}),

		vscode.commands.registerCommand(COMMANDS.ADD_FACTORY, async () => {
			const raw = await requestName('Factory name (e.g. UserFactory)', 'UserFactory');
			if (!raw) return;

			const root = getWorkspaceRoot();
			if (!root) return vscode.window.showErrorMessage('Open a workspace folder first.');

			const base = toStudlyCase(raw);
			const className = base.endsWith('Factory') ? base : `${base}Factory`;
			const modelClassName = className.replace(/Factory$/, '');
			const filePath = path.join(root, FALLBACK_DIRS.FACTORIES, `${className}.php`);
			if (!(await writeFileWithPrompt(filePath, factoryTemplate(className, modelClassName)))) return;

			await openFile(filePath);
			vscode.window.showInformationMessage(`${className} created.`);
		})
	);
}

module.exports = {
	COMMANDS,
	FALLBACK_DIRS,
	registerGeneratorCommands,
};

