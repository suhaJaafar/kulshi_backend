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
            'freelancer_id' =>  $this->faker->ean8(),
            'salon_id' => $this->faker->ean8(),
            'specialist_id' => $this->faker->ean8(),
            'appointments_to' => $this->faker->ean8(),
            'address' => $this->faker->address(),
            'items' => $this->faker->text($maxNbChars = 200),
            'coupon_id' => $this->faker->ean8(),
            'coupon' => $this->faker->text($maxNbChars = 200),
            'discount' => $this->faker->randomFloat(2, -1000, 1000),
            'distance_cost' => $this->faker->randomFloat(2, -1000, 1000),
            'total' => $this->faker->randomFloat(2, -1000, 1000),
            'serviceTax' => $this->faker->randomFloat(2, -1000, 1000),
            'grand_total' => $this->faker->randomFloat(2, -1000, 1000),
            'pay_method' => $this->faker->ean8(),
            'paid' => $this->faker->text($maxNbChars = 200),
            'save_date' => $this->faker->date($format = 'Y-m-d', $max = 'now'),
            'slot' => $this->faker->text($maxNbChars = 200),
            'wallet_used' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'wallet_price' => $this->faker->randomFloat(2, -1000, 1000),
            'notes' => $this->faker->text($maxNbChars = 200),
            'extra_field' => $this->faker->text($maxNbChars = 200),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
