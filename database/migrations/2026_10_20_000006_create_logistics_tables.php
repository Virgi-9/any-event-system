<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('travel_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->string('type'); // arrival, departure
            $table->string('mode'); // flight, train, bus, self
            $table->string('carrier_identifier')->nullable(); // e.g. GA-102
            $table->dateTime('scheduled_at');
            $table->string('location')->nullable(); // e.g. Terminal 3 CGK
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('transport_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->string('vehicle_name');
            $table->string('driver_name')->nullable();
            $table->string('driver_phone')->nullable();
            $table->unsignedInteger('capacity');
            $table->string('route_name');
            $table->dateTime('departure_time');
            $table->dateTime('arrival_time')->nullable();
            $table->string('status')->default('scheduled');
            $table->timestamps();
        });

        Schema::create('transport_passengers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transport_run_id')->constrained('transport_runs')->onDelete('restrict');
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->string('pickup_location')->nullable();
            $table->boolean('is_boarded')->default(false);
            $table->timestamp('boarded_at')->nullable();
            $table->timestamps();

            $table->unique(['transport_run_id', 'event_participant_id'], 'tp_run_participant_unique');
        });

        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->onDelete('restrict');
            $table->string('hotel_name');
            $table->string('room_number');
            $table->string('room_type')->default('standard');
            $table->unsignedInteger('capacity')->default(2);
            $table->timestamps();

            $table->unique(['event_id', 'hotel_name', 'room_number']);
        });

        Schema::create('room_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->onDelete('restrict');
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->date('check_in_date');
            $table->date('check_out_date');
            $table->string('status')->default('confirmed');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('baggage_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_participant_id')->constrained('event_participants')->onDelete('restrict');
            $table->string('tag_code')->unique();
            $table->string('description')->nullable();
            $table->string('status')->default('received');
            $table->timestamps();
        });

        Schema::create('baggage_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('baggage_item_id')->constrained('baggage_items')->onDelete('restrict');
            $table->foreignId('logged_by')->constrained('users')->onDelete('restrict');
            $table->string('status');
            $table->string('location');
            $table->string('notes')->nullable();
            $table->timestamp('recorded_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('baggage_movements');
        Schema::dropIfExists('baggage_items');
        Schema::dropIfExists('room_assignments');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('transport_passengers');
        Schema::dropIfExists('transport_runs');
        Schema::dropIfExists('travel_records');
    }
};
