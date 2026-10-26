<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('travel_records', function (Blueprint $table): void {
            $table->dateTime('actual_at')->nullable();
            $table->string('status')->default('scheduled');
            $table->index(['event_participant_id', 'type', 'scheduled_at'], 'travel_guest_type_time_idx');
        });

        Schema::table('transport_runs', function (Blueprint $table): void {
            $table->string('origin')->nullable();
            $table->string('destination')->nullable();
            $table->index(['event_id', 'departure_time'], 'transport_event_departure_idx');
        });

        Schema::table('transport_passengers', function (Blueprint $table): void {
            $table->string('status')->default('assigned');
        });

        Schema::table('room_assignments', function (Blueprint $table): void {
            $table->index(['room_id', 'check_in_date', 'check_out_date'], 'room_assignment_interval_idx');
        });

        Schema::table('baggage_items', function (Blueprint $table): void {
            $table->string('current_location')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('baggage_items', function (Blueprint $table): void {
            $table->dropColumn('current_location');
        });

        Schema::table('room_assignments', function (Blueprint $table): void {
            $table->index('room_id', 'room_assignments_room_id_foreign');
            $table->dropIndex('room_assignment_interval_idx');
        });

        Schema::table('transport_passengers', function (Blueprint $table): void {
            $table->dropColumn('status');
        });

        Schema::table('transport_runs', function (Blueprint $table): void {
            $table->index('event_id', 'transport_runs_event_id_foreign');
            $table->dropIndex('transport_event_departure_idx');
            $table->dropColumn(['origin', 'destination']);
        });

        Schema::table('travel_records', function (Blueprint $table): void {
            $table->index('event_participant_id', 'travel_records_event_participant_id_foreign');
            $table->dropIndex('travel_guest_type_time_idx');
            $table->dropColumn(['actual_at', 'status']);
        });
    }
};
