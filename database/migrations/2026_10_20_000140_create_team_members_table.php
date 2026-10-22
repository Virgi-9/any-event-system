<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('team_members', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('team_id')
                ->constrained('teams')
                ->restrictOnDelete();
            $table->foreignId('event_participant_id')
                ->constrained('event_participants')
                ->restrictOnDelete();
            $table->string('role');
            $table->timestamps();

            $table->unique(['team_id', 'event_participant_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('team_members');
    }
};
