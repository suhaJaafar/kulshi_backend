<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class SettingsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'name' =>$this->faker->name(),
            'mobile' =>$this->faker->e164PhoneNumber(),
            'email' =>$this->faker->safeEmail(),
            'address' =>$this->faker->address(),
            'city' => $this->faker->city(),
            'state' =>$this->faker->state(),
            'zip' =>$this->faker->countryCode(),
            'country' => $this->faker->country(),
            'tax' => $this->faker->randomFloat(2, -1000, 1000),
            'delivery_charge' =>$this->faker->randomFloat(2, -1000, 1000),
            'currencySymbol' =>$this->faker->text($maxNbChars = 200),
            'currencySide' =>$this->faker->text($maxNbChars = 200),
            'currencyCode' =>$this->faker->text($maxNbChars = 200),
            'appDirection' =>$this->faker->text($maxNbChars = 200),
            'logo' =>$this->faker->imageUrl($width = 640, $height = 480),
            'sms_name' =>$this->faker->text($maxNbChars = 200),
            'sms_creds' =>$this->faker->imageUrl($width = 640, $height = 480),
            'have_shop' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'findType' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'reset_pwd' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'user_login' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'freelancer_login' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'user_verify_with' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'search_radius' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'country_modal' =>$this->faker->text($maxNbChars = 20),
            'default_country_code' =>$this->faker->countryCode(),
            'default_city_id' =>$this->faker->countryCode(),
            'default_delivery_zip' =>$this->faker->countryCode(),
            'social' =>$this->faker->text($maxNbChars = 30),
            'app_color' =>$this->faker->hexcolor(),
            'app_status' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'fcm_token' =>$this->faker->imageUrl($width = 640, $height = 480),
            'status' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'allowDistance' =>$this->faker->randomFloat(2, 0, 1000),
            'searchResultKind' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' =>$this->faker->text($maxNbChars = 500),

        ];
    }
}
