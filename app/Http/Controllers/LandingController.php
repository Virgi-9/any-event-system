<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\EventStatus;
use App\Enums\MatchStatus;
use App\Models\Event;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class LandingController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(): Response
    {
        try {
            /** @var Event|null $event */
            $event = Event::query()->forLanding()
                ->where('status', EventStatus::Live)
                ->latest('id')
                ->first()
                ?? Event::query()->forLanding()
                    ->whereIn('status', [EventStatus::Ready, EventStatus::Live])
                    ->latest('id')
                    ->first();
        } catch (Throwable $e) {
            report($e);
            $event = null;
        }

        if (! $event) {
            return Inertia::render('Public/Landing', [
                'event' => null,
                'activities' => [],
                'competitions' => [],
                'featuredMatches' => [],
            ]);
        }

        return Inertia::render('Public/Landing', [
            'event' => [
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
                'location' => $event->location,
                'description' => $event->description,
                'start_date' => $event->start_date?->toIso8601String(),
                'end_date' => $event->end_date?->toIso8601String(),
            ],
            'activities' => $event->activities->map(fn ($a) => [
                'id' => $a->id,
                'title' => $a->title,
                'venue' => $a->venue,
                'speaker' => $a->speaker,
                'starts_at' => $a->starts_at?->toIso8601String(),
                'ends_at' => $a->ends_at?->toIso8601String(),
            ])->values(),
            'competitions' => $event->competitions->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'game_label' => $c->game_label,
                'model' => $c->model,
                'status' => $c->status,
            ])->values(),
            'featuredMatches' => $this->buildFeaturedMatches($event),
        ]);
    }

    /**
     * Resolve a human-readable round label from a match reference.
     */
    public static function resolveRoundLabel(string $reference): string
    {
        return match (true) {
            str_starts_with($reference, 'FNL') => 'Grand Final',
            str_starts_with($reference, 'P34') => 'Perebutan Juara 3 & 4',
            str_starts_with($reference, 'SMF-01') => 'Semifinal 1',
            str_starts_with($reference, 'SMF-02') => 'Semifinal 2',
            default => 'Match '.$reference,
        };
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function buildFeaturedMatches(Event $event): array
    {
        $featuredMatches = [];

        foreach ($event->competitions as $comp) {
            foreach ($comp->stages as $stage) {
                foreach ($stage->matches as $match) {
                    $sub = $match->resultSubmissions->first();
                    $slotA = $match->slots->firstWhere('slot_number', 1);
                    $slotB = $match->slots->firstWhere('slot_number', 2);
                    $entryA = $slotA?->entry;
                    $entryB = $slotB?->entry;
                    $lineA = $sub?->lines->firstWhere('entry_id', $entryA?->id);
                    $lineB = $sub?->lines->firstWhere('entry_id', $entryB?->id);

                    $roundLabel = self::resolveRoundLabel($match->reference);

                    $featuredMatches[] = [
                        'id' => $match->id,
                        'reference' => $match->reference,
                        'competition_name' => $comp->name,
                        'game_label' => $comp->game_label,
                        'round_label' => $roundLabel,
                        'status' => $match->status instanceof MatchStatus ? $match->status->value : (string) $match->status,
                        'note' => $match->resultConfirmations->first()?->reason,
                        'team_a' => [
                            'name' => $entryA?->display_name ?? 'TBD',
                            'score' => $lineA ? (int) $lineA->points : null,
                            'is_winner' => $lineA?->outcome === 'win',
                        ],
                        'team_b' => [
                            'name' => $entryB?->display_name ?? 'TBD',
                            'score' => $lineB ? (int) $lineB->points : null,
                            'is_winner' => $lineB?->outcome === 'win',
                        ],
                    ];
                }
            }
        }

        return $featuredMatches;
    }
}
