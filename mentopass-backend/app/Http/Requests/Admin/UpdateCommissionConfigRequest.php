<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCommissionConfigRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'commission_type'   => ['required', Rule::in(['percentage', 'fixed'])],
            'commission_value'  => ['required', 'numeric', 'min:0'],
            'allow_free_events' => ['required', 'boolean'],
        ];
    }
}
