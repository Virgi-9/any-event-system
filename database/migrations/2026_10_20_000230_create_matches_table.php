<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('matches', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('group_id')->nullable()->constrained('stage_groups')->restrictOnDelete();
            $table->foreignId('venue_id')->nullable()->constrained('venues')->restrictOnDelete();
            $table->string('reference');
            $table->unsignedBigInteger('round_number');
            $table->dateTime('starts_at')->nullable();
            $table->dateTime('ends_at')->nullable();
            $table->string('status');
            $table->unsignedBigInteger('series_length');
            $table->unsignedBigInteger('version');
            $table->text('lobby_access')->nullable();
            $table->timestamps();

            $table->unique(['stage_id', 'reference']);
            $table->index(['venue_id', 'starts_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('matches');
    }
};
