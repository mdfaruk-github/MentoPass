<?php

namespace App\Services;

class CommissionResult
{
    public function __construct(
        public readonly string $type,   // 'percentage' | 'fixed'
        public readonly float  $value,
        public readonly string $source, // 'event' | 'organizer' | 'global'
    ) {}

    public function toArray(): array
    {
        return [
            'type'   => $this->type,
            'value'  => $this->value,
            'source' => $this->source,
        ];
    }
}
