<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competitions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('event_id')
                ->constrained('events')
                ->restrictOnDelete();
            $table->foreignId('preset_id')
                ->nullable()
                ->constrained('competition_presets')
                ->restrictOnDelete();
            $table->string('name');
            $table->string('game_label');
            $table->string('model');
            $table->string('entry_type');
            $table->unsignedBigInteger('configuration_version');
            $table->json('configuration_snapshot');
            $table->string('status');
            $table->string('visibility');
            $table->dateTime('roster_deadline')->nullable();
            $table->boolean('roster_edit_enabled');
            $table->boolean('captain_submission_enabled');
            $table->boolean('captain_disputes_enabled')->default(false);
            $table->timestamps();

            $table->index(['event_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competitions');
    }
};
