<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ConversionsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'sender_id' => $this->faker->randomDigit(),
            'room_id' =>$this->faker->randomDigit(),
            'message' =>$this->faker->text($maxNbChars = 100),
            'message_type' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'reported' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_fields' => $this->faker->text($maxNbChars = 100),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
