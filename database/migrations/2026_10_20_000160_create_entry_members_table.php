<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entry_members', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('entry_id')
                ->constrained('competition_entries')
                ->restrictOnDelete();
            $table->foreignId('event_participant_id')
                ->constrained('event_participants')
                ->restrictOnDelete();
            $table->string('role');
            $table->json('game_identity')->nullable();
            $table->timestamps();

            $table->unique(['entry_id', 'event_participant_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entry_members');
    }
};
