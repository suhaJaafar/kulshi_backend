<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class OtpFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'otp' =>$this->faker->password(),
            'email' =>$this->faker->safeEmail(),
            'status' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' =>$this->faker->text($maxNbChars = 500),
            
        ];
    }
}
