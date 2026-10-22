<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('result_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('submission_id')->constrained('result_submissions')->restrictOnDelete();
            $table->foreignId('game_id')->constrained('match_games')->restrictOnDelete();
            $table->foreignId('entry_id')->constrained('competition_entries')->restrictOnDelete();
            $table->json('metrics');
            $table->decimal('points', 16, 4)->nullable();
            $table->unsignedBigInteger('placement')->nullable();
            $table->string('outcome')->nullable();
            $table->timestamps();

            $table->unique(['submission_id', 'game_id', 'entry_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('result_lines');
    }
};
