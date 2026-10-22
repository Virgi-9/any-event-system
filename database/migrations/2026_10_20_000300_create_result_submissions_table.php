<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('result_submissions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('match_id')->constrained('matches')->restrictOnDelete();
            $table->unsignedBigInteger('revision');
            $table->foreignId('submitted_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignId('submitted_by_participant_id')->nullable()->constrained('event_participants')->restrictOnDelete();
            $table->string('status');
            $table->unsignedBigInteger('configuration_version');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->dateTime('reviewed_at')->nullable();
            $table->text('reason')->nullable();
            $table->timestamps();

            $table->unique(['match_id', 'revision']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('result_submissions');
    }
};
