<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\EventStatus;
use App\Enums\RegistrationStatus;
use App\Enums\RsvpStatus;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventModule;
use App\Models\EventParticipant;
use App\Models\Participant;
use App\Models\ParticipantAccessToken;
use App\Models\ParticipantCategory;
use App\Models\Pass;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AascParticipantsSeeder extends Seeder
{
    public function run(): void
    {
        $client = Client::firstOrCreate(
            ['slug' => 'alamtri-group'],
            [
                'name' => 'Alamtri Group',
                'contact_email' => 'admin@alamtri.local',
                'contact_phone' => '+6281122334455',
                'status' => 'active',
            ]
        );

        $event = Event::updateOrCreate(
            ['slug' => 'aasc-alamtri'],
            [
                'client_id' => $client->id,
                'name' => 'AASC 2026 - Alamtri All Stars Championship',
                'timezone' => 'Asia/Jakarta',
                'description' => 'Turnamen resmi tahunan Alamtri All Stars Championship cabang Basket Putra dan Badminton.',
                'location' => 'Alamtri Sport Center, Senayan Jakarta',
                'start_date' => '2026-10-03 08:00:00',
                'end_date' => '2026-10-17 22:00:00',
                'status' => EventStatus::Live,
                'is_template' => false,
                'branding' => [
                    'published_sections' => [
                        'landing' => true,
                        'agenda' => true,
                        'bracket' => true,
                    ],
                ],
            ]
        );

        foreach (['participants', 'checkin', 'tournaments', 'logistics', 'communications'] as $module) {
            EventModule::updateOrCreate(
                ['event_id' => $event->id, 'module_key' => $module],
                ['is_enabled' => true, 'settings' => []]
            );
        }

        CheckinPoint::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'Gate A - Main Hall Arrival'],
            ['location' => 'Main Entrance Lobby', 'is_active' => true]
        );
        CheckinPoint::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'Gate B - Basketball Arena Desk'],
            ['location' => 'Court 1 Entrance', 'is_active' => true]
        );
        CheckinPoint::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'Gate C - Badminton Center Desk'],
            ['location' => 'Badminton Hall Entrance', 'is_active' => true]
        );

        $categories = [
            'BASKET_PUTRA' => ParticipantCategory::updateOrCreate(
                ['event_id' => $event->id, 'code' => 'BASKET_PUTRA'],
                ['name' => 'BASKET PUTRA', 'color' => '#2563eb']
            ),
            'BADMINTON_GANDA_PUTRA' => ParticipantCategory::updateOrCreate(
                ['event_id' => $event->id, 'code' => 'BADMINTON_GANDA_PUTRA'],
                ['name' => 'BADMINTON GANDA PUTRA', 'color' => '#16a34a']
            ),
            'BADMINTON_GANDA_PUTRI' => ParticipantCategory::updateOrCreate(
                ['event_id' => $event->id, 'code' => 'BADMINTON_GANDA_PUTRI'],
                ['name' => 'BADMINTON GANDA PUTRI', 'color' => '#db2777']
            ),
        ];

        $basketTeams = [
            ['name' => 'TIM BASKET BLUE', 'org' => 'TIM BASKET BLUE', 'code' => 'EP-WXRJPX5P', 'rsvp' => RsvpStatus::Attending],
            ['name' => 'TIM BASKET TOSCA', 'org' => 'TIM BASKET TOSCA', 'code' => 'EP-BASKET-TOSCA', 'rsvp' => RsvpStatus::Attending],
            ['name' => 'TIM BASKET GREEN', 'org' => 'TIM BASKET GREEN', 'code' => 'EP-BMWY5ILR', 'rsvp' => RsvpStatus::Attending],
            ['name' => 'TIM BASKET ORANGE', 'org' => 'TIM BASKET ORANGE', 'code' => 'EP-BASKET-ORANGE', 'rsvp' => RsvpStatus::Pending],
        ];

        $badmintonPutra = [
            ['name' => 'FAHMI ZUL FIKRI / NUR MUHAMMAD JULIAN (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-01'],
            ['name' => 'AHMAD SIGIT A. / ARFAN ACHADIYANTO (BAS-AMC)', 'org' => 'BAS-AMC', 'code' => 'EP-BGP-03'],
            ['name' => 'ADAM NAUFAL WIDINO / MUHAMMAD IRWAN (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-05'],
            ['name' => 'ABDUL BASIT / HANIF MUHAMMD THAHA (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-06'],
            ['name' => 'DANIEL ALEXANDER / R. HAPOSAN T. (KAI-API)', 'org' => 'KAI-API', 'code' => 'EP-BGP-07'],
            ['name' => 'ADE CAHYO KURNIAWAN / B. ANJAS ASMARA (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-09'],
            ['name' => 'FACHRIZAL ARDIANSYAH / KOMARUDDIN (KAI)', 'org' => 'KAI', 'code' => 'EP-BGP-11'],
            ['name' => 'ANGGI APRILLIYANTO  / SUHENDAR (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-12'],
            ['name' => 'MUHLIS ADI DAMARSITA / RICHARDUS ADI S. (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-13'],
            ['name' => 'ALFI FUDHOLA / IMRON SETIANTO (KIPI)', 'org' => 'KIPI', 'code' => 'EP-BGP-15'],
            ['name' => 'YOYOK ADI PRASTYO / FAELASUF (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-17'],
            ['name' => 'IRON GO / PRAYOGO SETIO D. (KHN-ATRI)', 'org' => 'KHN-ATRI', 'code' => 'EP-BGP-19'],
            ['name' => 'HENDY SUNJAYA / ANTO (KAI)', 'org' => 'KAI', 'code' => 'EP-BGP-21'],
            ['name' => 'RUKUN CAHYONO / FIKKA DWI HARIYANTO (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-22'],
            ['name' => 'RASTRA DEVIANTO / HARDI (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-23'],
            ['name' => 'IKHLAS SATRIARYO / ISKANDAR Z. (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-25'],
            ['name' => 'RIZQI ARIANTO AZEEM / ZAINURI (SIS)', 'org' => 'SIS', 'code' => 'EP-BGP-27'],
            ['name' => 'EFHARIANDI EDI / TOTOK HARDJANTO (API)', 'org' => 'API', 'code' => 'EP-BGP-28'],
            ['name' => 'FATIK HANAFI / FADLI HAKIM (KAI)', 'org' => 'KAI', 'code' => 'EP-BGP-29'],
            ['name' => 'M. RICO BUDI SAPUTRA / KELASWARA CITRA (AMC)', 'org' => 'AMC', 'code' => 'EP-BGP-31'],
        ];

        $badmintonPutri = [
            ['name' => 'EKA FITRIANA / MIRA ISTIYANAH (SIS)', 'org' => 'SIS', 'code' => 'EP-VQCCYO1Z'],
            ['name' => 'ANNISA ANINDITYA W. / ARNELIS PUJIASTUTI (AMC)', 'org' => 'AMC', 'code' => 'EP-HXP2X8NS'],
            ['name' => 'DINDA SEKAR KINANTI / FADJRIN NUR R. (SIS)', 'org' => 'SIS', 'code' => 'EP-NRBPDHY3'],
            ['name' => 'SITI RIZKIKA HERSIFA / DESTY EKA RAMDANIANTI (API)', 'org' => 'API', 'code' => 'EP-BGPI-06'],
            ['name' => 'INEZ CHRISTHIEN / KARINA CAHYANINGRUM (SIS)', 'org' => 'SIS', 'code' => 'EP-Z58NZ6Q2'],
            ['name' => 'CEICILIA ASTRI HARTANTI / DEA BESTARI DEVI (API)', 'org' => 'API', 'code' => 'EP-IUOUSFM0'],
            ['name' => 'RIZKHA FADLIATUN S. / GUSWITA DEWI (SIS)', 'org' => 'SIS', 'code' => 'EP-U5GHE4HV'],
            ['name' => 'FARSYA ZAHRAYANTI / TASYA NAFIISAH (ATRI)', 'org' => 'ATRI', 'code' => 'EP-BGPI-12'],
            ['name' => 'NURLAILA / NENDEN SITI MARYAM (MSW-SIS)', 'org' => 'MSW-SIS', 'code' => 'EP-XFNXPPQY'],
            ['name' => 'RUTH JUNITA P / CLARISSA VONNY GUNAWAN (API)', 'org' => 'API', 'code' => 'EP-ZJCU5GTR'],
        ];

        $this->seedDataset($event, $client, $categories['BASKET_PUTRA'], $basketTeams);
        $this->seedDataset($event, $client, $categories['BADMINTON_GANDA_PUTRA'], $badmintonPutra);
        $this->seedDataset($event, $client, $categories['BADMINTON_GANDA_PUTRI'], $badmintonPutri);
    }

    private function seedDataset(Event $event, Client $client, ParticipantCategory $category, array $records): void
    {
        foreach ($records as $rec) {
            $slug = Str::slug($rec['name']);
            $email = "{$slug}@aasc-alamtri.local";

            $participant = Participant::updateOrCreate(
                ['email' => $email],
                [
                    'client_id' => $client->id,
                    'name' => $rec['name'],
                    'organization' => $rec['org'],
                    'phone' => '+6281'.rand(10000000, 99999999),
                ]
            );

            $eventParticipant = EventParticipant::updateOrCreate(
                ['registration_number' => $rec['code']],
                [
                    'event_id' => $event->id,
                    'participant_id' => $participant->id,
                    'category_id' => $category->id,
                    'registration_status' => RegistrationStatus::Confirmed,
                    'approval_status' => ApprovalStatus::Approved,
                    'rsvp_status' => $rec['rsvp'] ?? RsvpStatus::Attending,
                    'attendance_status' => AttendanceStatus::NotCheckedIn,
                    'contact_snapshot' => [
                        'name' => $participant->name,
                        'email' => $participant->email,
                        'phone' => $participant->phone,
                    ],
                    'registered_at' => now(),
                ]
            );

            Pass::updateOrCreate(
                ['event_participant_id' => $eventParticipant->id],
                [
                    'pass_code' => $rec['code'],
                    'token_hash' => hash('sha256', $rec['code']),
                    'is_revoked' => false,
                    'valid_from' => '2026-10-01 00:00:00',
                    'valid_until' => '2026-10-31 23:59:59',
                ]
            );

            ParticipantAccessToken::updateOrCreate(
                [
                    'event_participant_id' => $eventParticipant->id,
                    'purpose' => 'portal',
                ],
                [
                    'token_hash' => hash('sha256', $rec['code']),
                    'expires_at' => now()->addMonths(6),
                ]
            );
        }
    }
}
