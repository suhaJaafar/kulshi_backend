<?php

namespace App\Enums;
use Illuminate\Validation\Rules\Enum;

class ProviderEnum extends Enum
{
    const GOOGLE = 'GOOGLE';
    const FACEBOOK = 'FACEBOOK';
    const PHONE = 'PHONE';
}
