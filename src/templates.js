const { toSnakeCase } = require('./utils');

function controllerTemplate(namespace, className, isResource) {
	if (!isResource) {
		return `<?php

namespace ${namespace};

use App\\Http\\Controllers\\Controller;
use Illuminate\\Http\\Request;

class ${className} extends Controller
{
    //
}
`;
	}
	return `<?php

namespace ${namespace};

use App\\Http\\Controllers\\Controller;
use Illuminate\\Http\\Request;

class ${className} extends Controller
{
    public function index()
    {
        //
    }

    public function create()
    {
        //
    }

    public function store(Request $request)
    {
        //
    }

    public function show(string $id)
    {
        //
    }

    public function edit(string $id)
    {
        //
    }

    public function update(Request $request, string $id)
    {
        //
    }

    public function destroy(string $id)
    {
        //
    }
}
`;
}

function modelTemplate(namespace, className) {
	return `<?php

namespace ${namespace};

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class ${className} extends Model
{
    use HasFactory;
}
`;
}

function migrationTemplate(name) {
	const table = toSnakeCase(name).replace(/^create_/, '').replace(/_table$/, '');
	return `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('${table}', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('${table}');
    }
};
`;
}

function seederTemplate(className) {
	return `<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;

class ${className} extends Seeder
{
    public function run(): void
    {
        //
    }
}
`;
}

function factoryTemplate(className, modelClassName) {
	return `<?php

namespace Database\\Factories;

use Illuminate\\Database\\Eloquent\\Factories\\Factory;

class ${className} extends Factory
{
    protected $model = \\App\\Models\\${modelClassName}::class;

    public function definition(): array
    {
        return [
            //
        ];
    }
}
`;
}

module.exports = {
	controllerTemplate,
	modelTemplate,
	migrationTemplate,
	seederTemplate,
	factoryTemplate,
};

