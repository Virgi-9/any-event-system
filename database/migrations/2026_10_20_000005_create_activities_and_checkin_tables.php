<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('speaker')->nullable();
            $table->string('venue')->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->unsignedInteger('capacity')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->onDelete('restrict');
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->timestamp('enrolled_at');
            $table->timestamp('attended_at')->nullable();
            $table->timestamps();

            $table->unique(['activity_id', 'event_participant_id']);
        });

        Schema::create('checkin_points', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->string('name');
            $table->string('location')->nullable();
            $table->string('device_identifier')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->foreignId('checkin_point_id')->constrained('checkin_points')->onDelete('restrict');
            $table->foreignId('pass_id')->constrained('passes')->onDelete('restrict');
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->foreignId('scanned_by')->constrained('users')->onDelete('restrict');
            $table->string('scan_result');
            $table->string('notes')->nullable();
            $table->timestamp('scanned_at');
            $table->timestamps();

            $table->index(['event_id', 'scan_result']);
            $table->index(['pass_id', 'scanned_at']);
        });

        Schema::create('attendance_audits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->foreignId('performed_by')->constrained('users')->onDelete('restrict');
            $table->string('previous_status');
            $table->string('new_status');
            $table->string('reason');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_audits');
        Schema::dropIfExists('checkins');
        Schema::dropIfExists('checkin_points');
        Schema::dropIfExists('activity_enrollments');
        Schema::dropIfExists('activities');
    }
};
