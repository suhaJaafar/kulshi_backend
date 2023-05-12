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
use Carbon\Carbon;

class GoogleAuthController extends Controller
{
    public function create_google_account(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required',
            'first_name' => 'required',
            'last_name' => 'required',
            '*' => [
                'type' => 'required',
                'provider_id' => 'required',
                'provider_name' => 'required',
            ],
        ]);
        if ($validator->fails()) {
            $response = [
                'success' => false,
                'message' => 'Validation Error.',
                'errors' => $validator->errors(),
                'status' => 500
            ];
            return response()->json($response, 500);
        }

        $emailValidation = User::where('email', $request->email)->first();

        if (is_null($emailValidation) || !$emailValidation) {
            $user = User::create([
                'email' => $request->email,
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'status' => 1,
                'cover' => 'NA',
                'gender' => 1,
            ]);



            $accounts = $user->accounts; // Retrieve the user's accounts

            // $accounts = [];
        if (!is_null($accounts) && count($accounts) > 1) {

            foreach ($request->accounts as $accountData) {
            $account = Account::create([
                'user_id' => $user->id,
                'type' => $accountData['type'],
                'provider_id' => $accountData['provider_id'],
                'provider_name' => $accountData['provider_name'],
            ]);

            $role = Role::where('name', $accountData['type'])->first();
            $account->role()->associate($role)->save();

            $accounts[] = $account;
            }

            $defaultRole = Role::whereIn('name', array_column($request->accounts, 'type'))->get();
            Log::debug('Default Roles:', $defaultRole->toArray());

            $user->accounts()->saveMany($accounts);
            $user->roles()->attach($defaultRole);
        } else {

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

    }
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

            // Set the expiration time for the token
            $expiration = Carbon::now()->addHours(8)->timestamp;

            $responseData = [
                'user' => $user,
                'accounts' => $user->accounts,
                'token' => $token,
                'token_expires_at' => $expiration,
                'status' => 200
            ];

            return response()->json($responseData, 200);

        }
    }}
