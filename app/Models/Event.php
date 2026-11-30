<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\EventStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => EventStatus::class,
            'start_date' => 'datetime',
            'end_date' => 'datetime',
            'is_template' => 'boolean',
            'published_at' => 'datetime',
            'branding' => 'array',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function modules(): HasMany
    {
        return $this->hasMany(EventModule::class);
    }

    public function categories(): HasMany
    {
        return $this->hasMany(ParticipantCategory::class);
    }

    public function eventParticipants(): HasMany
    {
        return $this->hasMany(EventParticipant::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }

    public function competitions(): HasMany
    {
        return $this->hasMany(Competition::class);
    }

    public function checkinPoints(): HasMany
    {
        return $this->hasMany(CheckinPoint::class);
    }

    public function checkins(): HasMany
    {
        return $this->hasMany(Checkin::class);
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }

    public function transportRuns(): HasMany
    {
        return $this->hasMany(TransportRun::class);
    }

    public function registrationForms(): HasMany
    {
        return $this->hasMany(RegistrationForm::class);
    }

    /**
     * @param  Builder<Event>  $query
     * @return Builder<Event>
     */
    public function scopeForLanding(Builder $query): Builder
    {
        return $query->with([
            'activities' => fn ($q) => $q->orderBy('starts_at'),
            'competitions' => fn ($q) => $q->whereIn('status', ['ready', 'live', 'completed']),
            'competitions.stages.matches' => fn ($q) => $q->with([
                'slots.entry',
                'resultSubmissions.lines',
                'resultConfirmations',
            ])->orderByDesc('round_number')->orderBy('reference'),
        ]);
    }
}
