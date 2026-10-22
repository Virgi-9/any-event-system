<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_games', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('match_id')->constrained('matches')->restrictOnDelete();
            $table->unsignedBigInteger('sequence');
            $table->string('label')->nullable();
            $table->string('status');
            $table->timestamps();

            $table->unique(['match_id', 'sequence']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_games');
    }
};
