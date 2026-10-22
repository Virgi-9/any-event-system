<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competition_stages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('competition_id')->constrained('competitions')->restrictOnDelete();
            $table->string('name');
            $table->unsignedBigInteger('sequence');
            $table->string('format');
            $table->json('configuration');
            $table->string('status');
            $table->timestamps();

            $table->unique(['competition_id', 'sequence']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competition_stages');
    }
};
