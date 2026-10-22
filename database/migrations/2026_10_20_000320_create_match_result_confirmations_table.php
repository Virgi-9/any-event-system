<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('match_result_confirmations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('match_id')->constrained('matches')->restrictOnDelete();
            $table->foreignId('submission_id')->unique()->constrained('result_submissions')->restrictOnDelete();
            $table->foreignId('confirmed_by')->constrained('users')->restrictOnDelete();
            $table->dateTime('confirmed_at');
            $table->dateTime('superseded_at')->nullable();
            $table->text('reason')->nullable();
            $table->timestamps();

            $table->index(['match_id', 'superseded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('match_result_confirmations');
    }
};
