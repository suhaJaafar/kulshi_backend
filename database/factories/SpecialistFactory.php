<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class SpecialistFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'salon_uid' =>$this->faker->randomDigit(),
            'cate_id' =>$this->faker->swiftBicNumber(),
            'first_name' =>$this->faker->firstName(),
            'last_name' =>$this->faker->lastName(),
            'cover' => $this->faker->imageUrl($width = 640, $height = 480),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 500),

        ];
    }
}
