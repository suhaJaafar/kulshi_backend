<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ProductOrdersFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' =>$this->faker->randomDigit(),
            'freelancer_id' =>$this->faker->randomDigit(),
            'salon_id' =>$this->faker->randomDigit(),
            'date_time' =>$this->faker->dateTime(),
            'paid_method' => $this->faker->word(),
            'order_to' =>$this->faker->word(),
            'orders' =>$this->faker->text($maxNbChars = 500),
            'notes' => $this->faker->text($maxNbChars = 500),
            'address' => $this->faker->address(),
            'total' =>$this->faker->randomFloat(2, -1000, 1000),
            'tax' =>$this->faker->randomFloat(2, -1000, 1000),
            'grand_total' => $this->faker->randomFloat(2, -1000, 1000),
            'discount' =>$this->faker->randomFloat(2, -1000, 1000),
            'driver_id' => $this->faker->text($maxNbChars = 250),
            'delivery_charge' => $this->faker->randomFloat(2, -1000, 1000),
            'wallet_used' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'wallet_price' => $this->faker->randomFloat(2, -1000, 1000),
            'coupon_code' => $this->faker->swiftBicNumber(),
            'extra' => $this->faker->word(),
            'pay_key' => $this->faker->swiftBicNumber(),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'payStatus' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 500),
        ];
    }
}
