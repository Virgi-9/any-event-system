<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('standing_snapshots', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('group_id')->nullable()->constrained('stage_groups')->restrictOnDelete();
            $table->unsignedBigInteger('generation');
            $table->string('scope_key');
            $table->json('source_revisions');
            $table->dateTime('published_at')->nullable();
            $table->timestamps();

            $table->unique(['stage_id', 'scope_key', 'generation']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('standing_snapshots');
    }
};
