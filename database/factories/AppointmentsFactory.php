<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class AppointmentsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' => $this->faker->ean8(),
            'title' => $this->faker->name(),
            'address' => $this->faker->address(),
            'house' => $this->faker->word(),
            'landmark' => $this->faker->secondaryAddress(),
            'pincode' => $this->faker->postcode(),
            'lat' => $this->faker->latitude($min = -90, $max = 90),
            'lng' => $this->faker->longitude($min = -180, $max = 180),
        ];
    }
}
