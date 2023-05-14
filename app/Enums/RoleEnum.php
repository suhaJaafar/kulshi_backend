<?php

namespace App\Enums;
use Illuminate\Validation\Rules\Enum;

class RoleEnum extends Enum
{
    const USER = 'USER';
    const SHOP = 'SHOP';
    const ADMIN = 'ADMIN';
}
