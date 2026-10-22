<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disputes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('match_id')->constrained('matches')->restrictOnDelete();
            $table->foreignId('submission_id')->nullable()->constrained('result_submissions')->restrictOnDelete();
            $table->foreignId('raised_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignId('raised_by_participant_id')->nullable()->constrained('event_participants')->restrictOnDelete();
            $table->text('description');
            $table->string('status');
            $table->text('resolution')->nullable();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->dateTime('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disputes');
    }
};
