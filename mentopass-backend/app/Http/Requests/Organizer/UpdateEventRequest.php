<?php

namespace App\Http\Requests\Organizer;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'         => ['required', 'string', 'max:255'],
            'category_id'   => ['required', 'integer', 'exists:categories,id'],
            'event_date'    => ['required', 'date'],
            'start_time'    => ['required', 'date_format:H:i'],
            'end_time'      => ['nullable', 'date_format:H:i'],
            'venue'         => ['required', 'string', 'max:255'],
            'address'       => ['required', 'string'],
            'description'   => ['required', 'string'],
            'banner'        => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'ticket_tiers'         => ['required', 'string'],
            'refund_policy'        => ['required', 'string'],
            'payment_mode'         => ['required', 'string', 'in:free,manual,gateway'],
            'payment_instructions' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'banner.max' => 'Banner image must not exceed 5MB.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $start = $this->input('start_time');
        $end   = $this->input('end_time');

        \Log::info('UpdateEventRequest raw input', [
            'start_time_raw' => $start,
            'end_time_raw'   => $end,
        ]);

        $this->merge([
            'start_time' => $start ? substr($start, 0, 5) : $start,
            'end_time'   => $end   ? substr($end,   0, 5) : $end,
        ]);
    }

    protected function failedValidation(\Illuminate\Contracts\Validation\Validator $validator): void
    {
        \Log::error('UpdateEventRequest validation failed', ['errors' => $validator->errors()->toArray()]);
        parent::failedValidation($validator);
    }
}
