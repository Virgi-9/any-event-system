<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_slots', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('match_id')->constrained('matches')->restrictOnDelete();
            $table->unsignedBigInteger('slot_number');
            $table->foreignId('entry_id')->nullable()->constrained('competition_entries')->restrictOnDelete();
            $table->foreignId('source_match_id')->nullable()->constrained('matches')->restrictOnDelete();
            $table->foreignId('source_stage_id')->nullable()->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('source_group_id')->nullable()->constrained('stage_groups')->restrictOnDelete();
            $table->string('source_outcome')->nullable();
            $table->unsignedBigInteger('source_rank')->nullable();
            $table->boolean('is_bye');
            $table->timestamps();

            $table->unique(['match_id', 'slot_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_slots');
    }
};
