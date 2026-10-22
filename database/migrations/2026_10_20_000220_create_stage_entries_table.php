<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stage_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('group_id')->nullable()->constrained('stage_groups')->restrictOnDelete();
            $table->foreignId('entry_id')->constrained('competition_entries')->restrictOnDelete();
            $table->unsignedBigInteger('seed')->nullable();
            $table->timestamps();

            $table->unique(['stage_id', 'entry_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stage_entries');
    }
};
