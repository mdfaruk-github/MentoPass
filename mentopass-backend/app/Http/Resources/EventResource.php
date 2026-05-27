<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'title'            => $this->title,
            'slug'             => $this->slug,
            'event_type'       => $this->event_type,
            'description'      => $this->description,
            'banner_url'       => $this->banner_path
                                    ? asset('storage/' . $this->banner_path)
                                    : null,
            'venue'            => $this->venue,
            'address'          => $this->address,
            'event_date'       => $this->event_date->toDateString(),
            'start_time'       => $this->start_time,
            'end_time'         => $this->end_time,
            'refund_policy'        => $this->refund_policy,
            'payment_mode'         => $this->payment_mode,
            'payment_instructions' => $this->payment_instructions,
            'status'               => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'category'         => $this->whenLoaded('category', fn () => [
                'id'   => $this->category?->id,
                'name' => $this->category?->name,
                'slug' => $this->category?->slug,
            ]),
            'organizer'        => $this->whenLoaded('organizer', fn () => [
                'id'                => $this->organizer->id,
                'name'              => $this->organizer->name,
                'organization_name' => $this->organizer->organization_name,
                'logo_url'          => $this->organizer->logo_path
                                        ? asset('storage/' . $this->organizer->logo_path)
                                        : null,
            ]),
            'ticket_tiers'     => TicketTierResource::collection($this->whenLoaded('ticketTiers')),
            'speakers'         => SpeakerResource::collection($this->whenLoaded('speakers')),
            'sponsors'         => SponsorResource::collection($this->whenLoaded('sponsors')),
            'volunteers'           => VolunteerResource::collection($this->whenLoaded('volunteers')),
            'organizer_members'    => OrganizerMemberResource::collection($this->whenLoaded('organizerMembers')),
            'created_at'       => $this->created_at->toDateTimeString(),
        ];
    }
}
