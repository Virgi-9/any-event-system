<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('competitions', function (Blueprint $table): void {
            $table->dateTime('fixtures_published_at')->nullable();
            $table->dateTime('bracket_published_at')->nullable();
        });

        Schema::table('result_submissions', function (Blueprint $table): void {
            $table->string('exception_type')->nullable();
            $table->text('exception_reason')->nullable();
            $table->json('exception_payload')->nullable();
        });

        Schema::create('competition_roster_import_batches', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('competition_id')->constrained('competitions')->restrictOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('file_name');
            $table->string('file_path');
            $table->string('status')->default('uploaded');
            $table->json('headers')->nullable();
            $table->json('column_mapping')->nullable();
            $table->unsignedInteger('total_rows')->default(0);
            $table->unsignedInteger('valid_rows')->default(0);
            $table->unsignedInteger('invalid_rows')->default(0);
            $table->dateTime('committed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('competition_roster_import_rows', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('batch_id')->constrained('competition_roster_import_batches')->restrictOnDelete();
            $table->unsignedInteger('row_number');
            $table->json('raw_data');
            $table->json('parsed_data')->nullable();
            $table->foreignId('target_entry_id')->nullable()->constrained('competition_entries')->restrictOnDelete();
            $table->string('action')->nullable();
            $table->string('status')->default('staged');
            $table->json('errors')->nullable();
            $table->timestamps();

            $table->unique(['batch_id', 'row_number']);
        });

        Schema::create('competition_roster_revisions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('entry_id')->constrained('competition_entries')->restrictOnDelete();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignId('actor_participant_id')->nullable()->constrained('event_participants')->restrictOnDelete();
            $table->json('before_members');
            $table->json('after_members');
            $table->text('reason')->nullable();
            $table->string('request_key')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('competition_roster_revisions');
        Schema::dropIfExists('competition_roster_import_rows');
        Schema::dropIfExists('competition_roster_import_batches');

        Schema::table('result_submissions', function (Blueprint $table): void {
            $table->dropColumn(['exception_type', 'exception_reason', 'exception_payload']);
        });

        Schema::table('competitions', function (Blueprint $table): void {
            $table->dropColumn(['fixtures_published_at', 'bracket_published_at']);
        });
    }
};
