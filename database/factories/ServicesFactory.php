<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ServicesFactory extends Factory
{
    protected $sampleImages = [
        'https://res.cloudinary.com/kulshi/image/upload/v1683637050/icons/icon28_oehurq.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637050/icons/icon27_m6yrwa.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637050/icons/icon26_srfz1q.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637049/icons/icon25_thzdme.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637049/icons/icon24_bklcsv.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637049/icons/icon23_dj4pju.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637049/icons/icon22_cayoe0.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637049/icons/icon21_bianfu.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637048/icons/icon20_u8rdzq.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637048/icons/icon19_m6wo4g.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637047/icons/icon18_wtfssx.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637047/icons/icon17_eqi2vm.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637047/icons/icon16_xvzn13.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637047/icons/icon15_skzflk.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637047/icons/icon14_f6ylpd.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637046/icons/icon13_ikxvcb.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637046/icons/icon11_qc3bgl.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637046/icons/icon12_kuuthc.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637046/icons/icon10_q643wc.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637045/icons/icon9_qxp0ji.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637045/icons/icon8_focq6t.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637045/icons/icon7_ab72yc.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637045/icons/icon6_l5ztn1.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637044/icons/icon5_zjdqj0.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637044/icons/icon4_xml5f9.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637044/icons/icon3_fec8ts.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637044/icons/icon2_dh4vup.png',
        'https://res.cloudinary.com/kulshi/image/upload/v1683637044/icons/icon1_kpisxs.png'
    ];
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' => $this->faker->randomDigit(),
            'cate_id' => $this->faker->randomDigit(),
            'name' => $this->faker->jobTitle(),
            'cover' => url($this->faker->randomElement($this->sampleImages)),
            'duration' => $this->faker->randomFloat(2, 1000, 200000),
            'price' => $this->faker->randomFloat(2, 1000, 200000),
            'off' => $this->faker->randomDigit(),
            'discount' => $this->faker->randomFloat(2, 0.0, 0.99),
            'descriptions' => $this->faker->text($maxNbChars = 500),
            'images' => url('https://picsum.photos/id/' . rand(1, 1000) . '/640/480'),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
        ];
    }
}
