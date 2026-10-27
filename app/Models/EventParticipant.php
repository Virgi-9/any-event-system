<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\RegistrationStatus;
use App\Enums\RsvpStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class EventParticipant extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'registration_status' => RegistrationStatus::class,
            'approval_status' => ApprovalStatus::class,
            'rsvp_status' => RsvpStatus::class,
            'attendance_status' => AttendanceStatus::class,
            'custom_fields' => 'array',
            'contact_snapshot' => 'array',
            'registered_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(Participant::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ParticipantCategory::class, 'category_id');
    }

    public function pass(): HasOne
    {
        return $this->hasOne(Pass::class);
    }

    public function accessTokens(): HasMany
    {
        return $this->hasMany(ParticipantAccessToken::class);
    }

    public function checkins(): HasMany
    {
        return $this->hasMany(Checkin::class);
    }

    public function attendanceAudits(): HasMany
    {
        return $this->hasMany(AttendanceAudit::class);
    }

    public function roomAssignments(): HasMany
    {
        return $this->hasMany(RoomAssignment::class);
    }

    public function baggageItems(): HasMany
    {
        return $this->hasMany(BaggageItem::class);
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(ParticipantSession::class);
    }

    public function formResponses(): HasMany
    {
        return $this->hasMany(FormResponse::class);
    }

    public function activityEnrollments(): HasMany
    {
        return $this->hasMany(ActivityEnrollment::class);
    }
}
