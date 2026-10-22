<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stage_groups', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->string('name');
            $table->timestamps();

            $table->unique(['stage_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stage_groups');
    }
};
