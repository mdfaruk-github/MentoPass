<?php

namespace App\Http\Requests\Organizer;

use Illuminate\Foundation\Http\FormRequest;

class StoreEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Basic Info
            'title'       => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'event_date'  => ['required', 'date', 'after_or_equal:today'],
            'start_time'  => ['required', 'date_format:H:i'],
            'end_time'    => ['nullable', 'date_format:H:i'],
            'venue'       => ['required', 'string', 'max:255'],
            'address'     => ['required', 'string'],

            // Description
            'description' => ['required', 'string'],

            // Banner
            'banner'      => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],

            // Ticket Tiers
            'ticket_tiers'                      => ['required', 'string'],  // JSON string

            // Refund Policy
            'refund_policy' => ['required', 'string'],

            // Payment
            'payment_mode'         => ['required', 'string', 'in:free,manual,gateway'],
            'payment_instructions' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'event_date.after_or_equal' => 'The event date must be today or a future date.',
            'banner.max'                => 'Banner image must not exceed 5MB.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $start = $this->input('start_time');
        $end   = $this->input('end_time');
        $this->merge([
            'start_time' => $start ? substr($start, 0, 5) : $start,
            'end_time'   => $end   ? substr($end,   0, 5) : $end,
        ]);
    }

    protected function failedValidation(\Illuminate\Contracts\Validation\Validator $validator): void
    {
        \Log::info('StoreEventRequest failedValidation', ['errors' => $validator->errors()->toArray()]);
        parent::failedValidation($validator);
    }
}
