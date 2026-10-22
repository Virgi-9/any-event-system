<?php

declare(strict_types=1);

namespace App\Enums;

enum CompetitionStageFormat: string
{
    case SingleElimination = 'single_elimination';
    case RoundRobin = 'round_robin';
    case MultiTeamLobby = 'multi_team_lobby';
    case RankedPerformance = 'ranked_performance';
}
