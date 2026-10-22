<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qualifications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('from_stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('to_stage_id')->constrained('competition_stages')->restrictOnDelete();
            $table->foreignId('from_group_id')->nullable()->constrained('stage_groups')->restrictOnDelete();
            $table->json('rule');
            $table->string('status');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qualifications');
    }
};
