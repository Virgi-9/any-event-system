<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('participant_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->string('name');
            $table->string('code');
            $table->string('color')->nullable();
            $table->timestamps();

            $table->unique(['event_id', 'code']);
        });

        Schema::create('participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('clients')->onDelete('restrict');
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('organization')->nullable();
            $table->string('identification_number')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->unique(['client_id', 'email']);
        });

        Schema::create('event_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->foreignId('participant_id')->constrained('participants')->onDelete('restrict');
            $table->foreignId('category_id')->nullable()->constrained('participant_categories')->onDelete('restrict');

            // 4 separated independent statuses as mandated by PRD
            $table->string('registration_status')->default('pending');
            $table->string('approval_status')->default('pending');
            $table->string('rsvp_status')->default('pending');
            $table->string('attendance_status')->default('not_checked_in');

            $table->string('registration_number')->nullable()->unique();
            $table->json('custom_fields')->nullable();
            $table->timestamp('registered_at')->nullable();
            $table->timestamps();

            $table->unique(['event_id', 'participant_id']);
        });

        Schema::create('passes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->string('pass_code')->unique();
            $table->string('token_hash')->unique();
            $table->boolean('is_revoked')->default(false);
            $table->timestamp('revoked_at')->nullable();
            $table->string('revoked_reason')->nullable();
            $table->dateTime('valid_from')->nullable();
            $table->dateTime('valid_until')->nullable();
            $table->timestamps();
        });

        Schema::create('participant_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->string('token_hash')->unique();
            $table->dateTime('expires_at');
            $table->dateTime('last_used_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('participant_access_tokens');
        Schema::dropIfExists('passes');
        Schema::dropIfExists('event_participants');
        Schema::dropIfExists('participants');
        Schema::dropIfExists('participant_categories');
    }
};
