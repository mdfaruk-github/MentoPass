<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('category')?->id;

        return [
            'name'          => ['required', 'string', 'max:100', Rule::unique('categories', 'name')->ignore($id)],
            'display_order' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
