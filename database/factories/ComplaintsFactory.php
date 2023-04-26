<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ComplaintsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' => $this->faker->randomDigit(),
            'order_id' => $this->faker->randomDigit(),
            'appointment_id' => $this->faker->randomDigit(),
            'complaints_on' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'issue_with' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'driver_id' =>$this->faker->randomDigit(),
            'freelancer_id' =>$this->faker->randomDigit(),
            'product_id' =>$this->faker->randomDigit(),
            'reason_id' =>$this->faker->randomDigit(),
            'title' =>$this->faker->text($maxNbChars = 100),
            'short_message' =>$this->faker->text($maxNbChars = 100),
            'images' =>$this->faker->imageUrl($width = 640, $height = 480),
            'extra_field' =>$this->faker->text($maxNbChars = 100),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
