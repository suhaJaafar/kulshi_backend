<?php

namespace App\Http\Controllers\v1;


use App\Models\ReferralCodes;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Validator;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use App\Models\Role;
use App\Models\Account;
use Illuminate\Support\Facades\Auth;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Support\Facades\Log;


class GoogleAuthController extends Controller
{

    public function create_user_provider(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required',
            'first_name' => 'required',
            'last_name' => 'required',
            'provider_id' => 'required',
            'provider_name' => 'required',



        ]);
        if ($validator->fails()) {
            $response = [
                'success' => false,
                'message' => 'Validation Error.', $validator->errors(),
                'status' => 500
            ];
            return response()->json($response, 500);
        }
        $emailValidation = User::where('email', $request->email)->first();
        if (is_null($emailValidation) || !$emailValidation) {

            $matchThese = ['provider_id' => $request->provider_id];
            $data = Account::where($matchThese)->first();




            if (is_null($data) || !$data) {
                $user = User::create([
                    'email' => $request->email,
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'status' => 1,
                    'cover' => 'NA',
                    'gender' => 1,
                ]);

                // Create the account
                $account = Account::create([
                    'user_id' => $user->id,
                    'type' => $request->type,
                    'provider_id' => $request->provider_id,
                    'provider_name' => $request->provider_name,
                ]);

                // Retrieve the role by name
                $role = Role::where('name', $request->type)->first();

                // Assign the role to the account
                $account->role()->associate($role)->save();

                // Assign default role(s) to the new user
                $defaultRole = Role::where('name', $request->type)->first();
                Log::debug('Default Role:', [$defaultRole]); // Log the default role with a message

                $user->accounts()->save($account);
                $user->roles()->attach($defaultRole);






                $token = JWTAuth::fromUser($user);
                function clean($string)
                {
                    $string = str_replace(' ', '-', $string); // Replaces all spaces with hyphens.

                    return preg_replace('/[^A-Za-z0-9\-]/', '', $string); // Removes special chars.
                }

                function generateRandomString($length = 10)
                {
                    $characters = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
                    $charactersLength = strlen($characters);
                    $randomString = '';
                    for ($i = 0; $i < $length; $i++) {
                        $randomString .= $characters[rand(0, $charactersLength - 1)];
                    }
                    return $randomString;
                }

                $code = generateRandomString(13);
                $code = strtoupper($code);
                ReferralCodes::create(['uid' => $user->id, 'code' => $code]);
                return response()->json(['user' => $user, 'token' => $token, 'status' => 200], 200);

            }

            $response = [
                'success' => false,
                'message' => 'Mobile is already registered.',
                'status' => 500
            ];
            return response()->json($response, 500);
        }
        $response = [
            'success' => false,
            'message' => 'Email is already taken',
            'status' => 500
        ];
        return response()->json($response, 500);
    }
}
