<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Enhance events table
        Schema::table('events', function (Blueprint $table) {
            if (! Schema::hasColumn('events', 'timezone')) {
                $table->string('timezone')->default('Asia/Jakarta')->after('slug');
            }
            if (! Schema::hasColumn('events', 'published_at')) {
                $table->dateTime('published_at')->nullable()->after('status');
            }
            if (! Schema::hasColumn('events', 'branding')) {
                $table->json('branding')->nullable()->after('published_at');
            }
        });

        // 2. Enhance clients table
        Schema::table('clients', function (Blueprint $table) {
            if (! Schema::hasColumn('clients', 'branding')) {
                $table->json('branding')->nullable()->after('status');
            }
        });

        // 3. Enhance staff_assignments table
        Schema::table('staff_assignments', function (Blueprint $table) {
            if (! Schema::hasColumn('staff_assignments', 'scope_key')) {
                $table->string('scope_key')->default('system')->after('role_id');
            }
            if (! Schema::hasColumn('staff_assignments', 'resource_scope')) {
                $table->json('resource_scope')->nullable()->after('scope_key');
            }
            if (! Schema::hasColumn('staff_assignments', 'active')) {
                $table->boolean('active')->default(true)->after('resource_scope');
            }
        });

        // Make event_id nullable in staff_assignments for system-scope assignments
        Schema::table('staff_assignments', function (Blueprint $table) {
            $table->unsignedBigInteger('event_id')->nullable()->change();
        });

        // 4. Enhance event_participants table
        Schema::table('event_participants', function (Blueprint $table) {
            if (! Schema::hasColumn('event_participants', 'cancelled_at')) {
                $table->dateTime('cancelled_at')->nullable()->after('registered_at');
            }
            if (! Schema::hasColumn('event_participants', 'contact_snapshot')) {
                $table->json('contact_snapshot')->nullable()->after('custom_fields');
            }
        });

        // 5. Enhance participant_access_tokens table
        Schema::table('participant_access_tokens', function (Blueprint $table) {
            if (! Schema::hasColumn('participant_access_tokens', 'purpose')) {
                $table->string('purpose')->default('portal_login')->after('token_hash');
            }
            if (! Schema::hasColumn('participant_access_tokens', 'revoked_at')) {
                $table->dateTime('revoked_at')->nullable()->after('last_used_at');
            }
        });

        // 6. Enhance activities table
        Schema::table('activities', function (Blueprint $table) {
            if (! Schema::hasColumn('activities', 'kind')) {
                $table->string('kind')->default('keynote')->after('title');
            }
            if (! Schema::hasColumn('activities', 'venue_id')) {
                $table->foreignId('venue_id')->nullable()->after('venue')->constrained('venues')->nullOnDelete();
            }
            if (! Schema::hasColumn('activities', 'visibility')) {
                $table->string('visibility')->default('public')->after('capacity');
            }
            if (! Schema::hasColumn('activities', 'status')) {
                $table->string('status')->default('published')->after('visibility');
            }
            if (! Schema::hasColumn('activities', 'online_access')) {
                $table->text('online_access')->nullable()->after('status');
            }
        });

        // 7. Enhance activity_enrollments table
        Schema::table('activity_enrollments', function (Blueprint $table) {
            if (! Schema::hasColumn('activity_enrollments', 'status')) {
                $table->string('status')->default('assigned')->after('event_participant_id');
            }
        });

        // 8. Enhance checkin_points table
        Schema::table('checkin_points', function (Blueprint $table) {
            if (! Schema::hasColumn('checkin_points', 'activity_id')) {
                $table->foreignId('activity_id')->nullable()->after('event_id')->constrained('activities')->nullOnDelete();
            }
            if (! Schema::hasColumn('checkin_points', 'opens_at')) {
                $table->dateTime('opens_at')->nullable()->after('is_active');
            }
            if (! Schema::hasColumn('checkin_points', 'closes_at')) {
                $table->dateTime('closes_at')->nullable()->after('opens_at');
            }
        });

        // 9. Enhance checkins table
        Schema::table('checkins', function (Blueprint $table) {
            if (! Schema::hasColumn('checkins', 'method')) {
                $table->string('method')->default('scan')->after('scan_result');
            }
        });

        // 10. Table: participant_sessions
        if (! Schema::hasTable('participant_sessions')) {
            Schema::create('participant_sessions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('event_participant_id')->constrained('event_participants')->restrictOnDelete();
                $table->string('session_hash')->unique();
                $table->dateTime('expires_at');
                $table->dateTime('revoked_at')->nullable();
                $table->timestamps();
            });
        }

        // 11. Table: activity_speakers
        if (! Schema::hasTable('activity_speakers')) {
            Schema::create('activity_speakers', function (Blueprint $table) {
                $table->id();
                $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
                $table->foreignId('event_participant_id')->constrained('event_participants')->restrictOnDelete();
                $table->unsignedInteger('display_order')->default(1);
                $table->timestamps();

                $table->unique(['activity_id', 'event_participant_id']);
            });
        }

        // 12. Table: registration_forms
        if (! Schema::hasTable('registration_forms')) {
            Schema::create('registration_forms', function (Blueprint $table) {
                $table->id();
                $table->foreignId('event_id')->constrained('events')->restrictOnDelete();
                $table->string('name');
                $table->string('access_mode')->default('public');
                $table->json('schema');
                $table->unsignedInteger('version')->default(1);
                $table->dateTime('opens_at')->nullable();
                $table->dateTime('closes_at')->nullable();
                $table->boolean('enabled')->default(true);
                $table->timestamps();
            });
        }

        // 13. Table: form_responses
        if (! Schema::hasTable('form_responses')) {
            Schema::create('form_responses', function (Blueprint $table) {
                $table->id();
                $table->foreignId('form_id')->constrained('registration_forms')->restrictOnDelete();
                $table->foreignId('event_participant_id')->constrained('event_participants')->restrictOnDelete();
                $table->unsignedInteger('form_version')->default(1);
                $table->json('answers');
                $table->dateTime('submitted_at');
                $table->timestamps();
            });
        }

        // 14. Table: scan_attempts
        if (! Schema::hasTable('scan_attempts')) {
            Schema::create('scan_attempts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('checkin_point_id')->constrained('checkin_points')->restrictOnDelete();
                $table->foreignId('event_participant_id')->nullable()->constrained('event_participants')->nullOnDelete();
                $table->foreignId('scanned_by')->constrained('users')->restrictOnDelete();
                $table->string('request_key')->unique();
                $table->string('outcome');
                $table->dateTime('scanned_at');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('scan_attempts');
        Schema::dropIfExists('form_responses');
        Schema::dropIfExists('registration_forms');
        Schema::dropIfExists('activity_speakers');
        Schema::dropIfExists('participant_sessions');
    }
};
