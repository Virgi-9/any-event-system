<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competition_entries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('competition_id')
                ->constrained('competitions')
                ->restrictOnDelete();
            $table->foreignId('team_id')
                ->nullable()
                ->constrained('teams')
                ->restrictOnDelete();
            $table->string('reference');
            $table->string('display_name');
            $table->unsignedBigInteger('seed')->nullable();
            $table->string('status');
            $table->dateTime('locked_at')->nullable();
            $table->timestamps();

            $table->unique(['competition_id', 'reference']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competition_entries');
    }
};
