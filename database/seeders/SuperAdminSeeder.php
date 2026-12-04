<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $admins = [
            [
                'email' => 'superadmin@lovetalkpodcast.in',
                'name' => 'Kota RJ Pawan (Super Admin)',
                'password' => 'SuperAdmin@2026!',
            ],
            [
                'email' => 'girishkumarlodhi7@gmail.com',
                'name' => 'Girishkumar Lodhi',
                'password' => 'SuperAdmin@2026!',
            ],
        ];

        foreach ($admins as $adminData) {
            $user = User::where('email', $adminData['email'])->first();

            if ($user) {
                $user->update([
                    'name' => $adminData['name'],
                    'password' => Hash::make($adminData['password']),
                    'role' => UserRole::SUPER_ADMIN,
                    'status' => UserStatus::ACTIVE,
                ]);
                $this->command->info("Updated Super Admin: {$adminData['email']}");
            } else {
                User::create([
                    'email' => $adminData['email'],
                    'name' => $adminData['name'],
                    'password' => Hash::make($adminData['password']),
                    'role' => UserRole::SUPER_ADMIN,
                    'status' => UserStatus::ACTIVE,
                    'avatar_url' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=' . urlencode($adminData['email']),
                ]);
                $this->command->info("Created Super Admin: {$adminData['email']}");
            }
        }
    }
}
