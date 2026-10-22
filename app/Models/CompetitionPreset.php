<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CompetitionModel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property int $version
 * @property CompetitionModel $model
 * @property array<string, mixed> $configuration
 * @property int $created_by
 */
#[Fillable(['name', 'version', 'model', 'configuration', 'created_by'])]
class CompetitionPreset extends Model
{
    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<Competition, $this> */
    public function competitions(): HasMany
    {
        return $this->hasMany(Competition::class, 'preset_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'model' => CompetitionModel::class,
            'configuration' => 'array',
        ];
    }
}
