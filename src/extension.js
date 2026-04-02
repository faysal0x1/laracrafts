const { registerStudioView } = require('./studioView');
const { registerGeneratorCommands } = require('./commands');

/**
 * @param {import('vscode').ExtensionContext} context
 */
function activate(context) {
	registerStudioView(context);
	registerGeneratorCommands(context);
}

function deactivate() {}

module.exports = { activate, deactivate };

